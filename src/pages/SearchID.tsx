import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Search, MapPin, Calendar, CreditCard, Loader2, Shield, Camera, UserCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SelfieCapture from "@/components/SelfieCapture";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { sanitizeError } from "@/lib/errorHandler";

// Validation schema for search
const searchSchema = z.object({
  name: z.string().trim().max(100).optional().or(z.literal("")),
  id_number: z.string()
    .trim()
    .regex(/^[A-Za-z0-9-]*$/, "ID number must contain only letters, numbers, or dashes")
    .max(50)
    .optional()
    .or(z.literal("")),
  id_type: z.string().optional().or(z.literal("")),
  location: z.string().trim().max(200).optional().or(z.literal("")),
}).refine(
  (data) => data.name || data.id_number || data.id_type || data.location,
  { message: "Please enter at least one search criteria" }
);

type SearchData = z.infer<typeof searchSchema>;

interface SearchResult {
  id: string;
  id_type: string;
  name_on_id_masked: string | null;
  id_number_masked: string | null;
  location_found: string;
  date_found: string;
}

interface FaceMatchResult {
  match_level?: string;
  match_confidence?: number;
  reasoning?: string;
}

const ID_TYPES = [
  "National ID",
  "Driver's License",
  "Passport",
  "Student ID",
  "Work ID",
  "Other",
];

const SearchID = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [verificationAnswer, setVerificationAnswer] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  // Selfie capture state
  const [selfieBase64, setSelfieBase64] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<FaceMatchResult | null>(null);

  const form = useForm<SearchData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      name: "",
      id_number: "",
      id_type: "",
      location: "",
    },
  });

  const onSearch = async (data: SearchData) => {
    setIsSearching(true);
    setHasSearched(true);

    try {
      const { data: searchResults, error } = await supabase.rpc('search_found_ids', {
        search_name: data.name || null,
        search_id_number: data.id_number || null,
        search_id_type: data.id_type || null,
        search_location: data.location || null,
      });

      if (error) throw error;

      setResults(searchResults || []);

      if (!searchResults || searchResults.length === 0) {
        toast.info("No matching IDs found. Try different search criteria.");
      }
    } catch (error: unknown) {
      const errorMessage = sanitizeError(error);
      if (errorMessage.includes("At least one search parameter")) {
        toast.error("Please enter at least one search criteria");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleRequestDetails = (result: SearchResult) => {
    setSelectedResult(result);
    setVerificationAnswer("");
    setSelfieBase64(null);
    setMatchResult(null);
    setIsRequestDialogOpen(true);
  };

  const handleSelfieCaptured = (base64: string) => {
    setSelfieBase64(base64);
  };

  const handleMatchFace = async () => {
    if (!selectedResult || !selfieBase64) return;

    setIsMatching(true);

    try {
      const { data, error } = await supabase.functions.invoke("match-face", {
        body: {
          selfieBase64,
          foundIdId: selectedResult.id,
        },
      });

      if (error) throw error;

      setMatchResult(data?.result || data);
      toast.success(`Face match completed: ${data?.result?.match_level || "unknown"} confidence`);
    } catch (error: unknown) {
      toast.error(sanitizeError(error));
    } finally {
      setIsMatching(false);
    }
  };

  const submitVerificationRequest = async () => {
    if (!selectedResult || !verificationAnswer.trim()) {
      toast.error("Please provide verification information");
      return;
    }

    setIsSubmittingRequest(true);

    try {
      // Include face match result in the verification answer
      let verificationText = verificationAnswer.trim();
      if (matchResult) {
        verificationText += `\n\n[Face Match] Confidence: ${matchResult.match_confidence}% (${matchResult.match_level})\nReasoning: ${matchResult.reasoning}`;
      }

      const { data, error } = await supabase.rpc('request_id_details', {
        found_id: selectedResult.id,
        verification_answer: verificationText,
      });

      if (error) throw error;

      // Send email notification to the reporter (fire and forget)
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.access_token) {
        fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-verification-request`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionData.session.access_token}`,
          },
          body: JSON.stringify({ found_id: selectedResult.id }),
        }).catch((err) => console.error('Email notification error:', err));
      }

      toast.success("Verification request submitted! The finder will review your request.");
      setIsRequestDialogOpen(false);
      setSelectedResult(null);
      setVerificationAnswer("");
      setSelfieBase64(null);
      setMatchResult(null);
    } catch (error: unknown) {
      toast.error(sanitizeError(error));
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const getMatchLevelColor = (level: string | null | undefined) => {
    switch (level) {
      case "high": return "bg-green-100 text-green-700 border-green-200";
      case "medium": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "low": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pb-16 pt-28 sm:pt-32">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Find a reported ID</p>
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Let’s look for your <span className="text-primary">ID.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
              Search with any detail you remember. You can use one field or combine a few to narrow the results.
            </p>
          </div>

          {/* Privacy Notice */}
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/[0.045] p-4 sm:p-5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="text-sm leading-6">
              <p className="font-semibold text-foreground">Your search stays privacy-conscious</p>
              <p className="mt-0.5 text-muted-foreground">
                Results show masked details. The finder reviews any request before full details are shared.
              </p>
            </div>
          </div>

          {/* Search Form */}
          <div className="mb-8 rounded-3xl border border-border/80 bg-card p-5 shadow-card sm:p-7">
            <div className="mb-6 border-b border-border/70 pb-5">
              <h2 className="text-lg font-semibold text-foreground">Search reported IDs</h2>
              <p className="mt-1 text-sm text-muted-foreground">Enter a name, number, ID type, or where it was found.</p>
            </div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSearch)} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name on ID</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="id_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ID Number (partial or full)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 12345 or last 4 digits" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="id_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type of ID</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select ID type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Any type</SelectItem>
                            {ID_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          Location Found
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Nairobi CBD" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  variant="hero"
                  className="w-full sm:w-auto"
                  disabled={isSearching}
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Search Results */}
          {hasSearched && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">
                {results.length > 0
                  ? `Found ${results.length} matching ID${results.length !== 1 ? 's' : ''}`
                  : 'No Results Found'}
              </h2>

              {results.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    <p>No IDs match your search criteria.</p>
                    <p className="mt-2">Try different search terms or check back later.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {results.map((result) => (
                    <Card key={result.id} className="overflow-hidden rounded-2xl border-border/80 shadow-sm transition-shadow hover:shadow-soft">
                      <CardHeader className="pb-2">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-lg">
                              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <CreditCard className="h-4 w-4" aria-hidden="true" />
                              </span>
                              {result.id_type}
                            </CardTitle>
                            <CardDescription className="mt-2">
                              Found on {new Date(result.date_found).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <Button
                            variant="outline"
                            size="default"
                            onClick={() => handleRequestDetails(result)}
                            className="w-full sm:w-auto"
                          >
                            Request Details
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-3">
                        <div className="grid gap-4 rounded-xl bg-muted/45 p-4 text-sm sm:grid-cols-2">
                          {result.name_on_id_masked && (
                            <div>
                              <span className="text-muted-foreground">Name: </span>
                              <span className="font-medium">{result.name_on_id_masked}</span>
                            </div>
                          )}
                          {result.id_number_masked && (
                            <div>
                              <span className="text-muted-foreground">ID #: </span>
                              <span className="font-medium">{result.id_number_masked}</span>
                            </div>
                          )}
                          <div className="sm:col-span-2">
                            <span className="text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> Location:
                            </span>
                            <span className="font-medium ml-1">{result.location_found}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />

      {/* Verification Request Dialog */}
      <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" />
              Verify Your Identity
            </DialogTitle>
            <DialogDescription>
              Take a selfie for AI face matching and provide your credentials to verify ownership of the ID.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            {/* Step 1: Selfie Capture */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">1</span>
                <span>Take a Selfie for Face Matching</span>
              </h4>
              <p className="text-xs text-muted-foreground">
                Our AI will compare your selfie with the photo on the found ID.
              </p>
              <SelfieCapture
                onSelfieCaptured={handleSelfieCaptured}
                isProcessing={isMatching}
              />
              {selfieBase64 && !isMatching && (
                <Button
                  type="button"
                  variant="hero"
                  onClick={handleMatchFace}
                  className="w-full mt-4"
                >
                  <Loader2 className="w-4 h-4 mr-2" />
                  Run Face Match
                </Button>
              )}
              {matchResult && (
                <div className={`p-4 rounded-lg border mt-4 ${getMatchLevelColor(matchResult.match_level)}`}>
                  <h5 className="font-medium text-sm mb-1">Face Match Result</h5>
                  <p className="text-xs text-muted-foreground mb-2">
                    Confidence: <span className="font-semibold">{matchResult.match_confidence}%</span> | Level: <span className="font-semibold capitalize">{matchResult.match_level}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{matchResult.reasoning}</p>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">2</span>
                  Provide Your Credentials
                </h4>
                <p className="text-xs text-muted-foreground">
                  Enter your full name, complete ID number, date of birth, or other identifying information
                  that proves you are the owner of this ID.
                </p>
                <Input
                  placeholder="Enter your full name and ID number..."
                  value={verificationAnswer}
                  onChange={(e) => setVerificationAnswer(e.target.value)}
                />
              </div>

              <div className="bg-muted/50 p-3 rounded-lg text-sm">
                <p className="font-medium">What happens next?</p>
                <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                  <li>The finder will review your request and credentials</li>
                  <li>If approved, you'll get access to full details for pickup</li>
                  <li>You can coordinate directly with the finder for ID return</li>
                </ul>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsRequestDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="hero"
                  onClick={submitVerificationRequest}
                  disabled={isSubmittingRequest || !verificationAnswer.trim()}
                >
                  {isSubmittingRequest ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Request"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SearchID;
