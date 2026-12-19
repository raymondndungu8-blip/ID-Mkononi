import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { MapPin, Calendar, FileText, Phone, Mail, Loader2, Upload, Image } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IDPhotoUpload from "@/components/IDPhotoUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { sanitizeError } from "@/lib/errorHandler";
import { getImageExtension } from "@/lib/imageValidator";

const formSchema = z.object({
  id_type: z.string().min(1, "Please select an ID type"),
  name_on_id: z.string().trim().regex(/^[a-zA-Z\s\-.']*$/, "Name contains invalid characters").max(100).optional().or(z.literal("")),
  id_number: z.string().trim().regex(/^[A-Za-z0-9\-*]*$/, "ID number must contain only letters, numbers, or dashes").max(50).optional().or(z.literal("")),
  location_found: z.string().trim().min(1, "Location is required").max(200),
  date_found: z.string().min(1, "Date is required"),
  description: z.string().trim().max(500).optional(),
  contact_phone: z.string().trim().regex(/^(\+?[0-9\s\-()]{7,20})?$/, "Invalid phone number format").max(20).optional().or(z.literal("")),
  contact_email: z.string().trim().email("Invalid email address").max(255).optional().or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

const ID_TYPES = ["National ID", "Driver's License", "Passport", "Student ID", "Work ID", "Other"];

const ReportFoundID = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Front photo state
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [frontScanning, setFrontScanning] = useState(false);

  // Back photo state
  const [backFile, setBackFile] = useState<File | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);
  const [backScanning, setBackScanning] = useState(false);

  // AI extraction state
  const [extractedData, setExtractedData] = useState<Record<string, unknown> | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id_type: "",
      name_on_id: "",
      id_number: "",
      location_found: "",
      date_found: new Date().toISOString().split("T")[0],
      description: "",
      contact_phone: "",
      contact_email: "",
    },
  });

  // Auto-fill form fields from AI extracted data
  useEffect(() => {
    if (!extractedData) return;
    form.setValue("id_type", extractedData.id_type || form.getValues("id_type"));
    form.setValue("name_on_id", extractedData.full_name || form.getValues("name_on_id"));
    form.setValue("id_number", extractedData.id_number || form.getValues("id_number"));
  }, [extractedData, form]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFrontPhotoSelected = async (file: File, preview: string) => {
    setFrontFile(file);
    setFrontPreview(preview);
    setFrontScanning(true);

    try {
      const base64 = await fileToBase64(file);
      // Strip data URL prefix for the edge function
      const cleanBase64 = base64.replace(/^data:image\/[^;]+;base64,/, "");

      const { data, error } = await supabase.functions.invoke("scan-id", {
        body: {
          imageBase64: cleanBase64,
          side: "front",
        },
      });

      if (error) throw error;

      setExtractedData((prev) => ({ ...prev, ...(data.data || {}) }));
      toast.success("Front ID photo scanned successfully");
    } catch (error: unknown) {
      console.error("Front scan error:", error);
      toast.error("AI scanning failed for front photo. You can still enter details manually.");
    } finally {
      setFrontScanning(false);
    }

    onPhotoSelected(file, preview);
  };

  const handleBackPhotoSelected = async (file: File, preview: string) => {
    setBackFile(file);
    setBackPreview(preview);
    setBackScanning(true);

    try {
      const base64 = await fileToBase64(file);
      const cleanBase64 = base64.replace(/^data:image\/[^;]+;base64,/, "");

      const { data, error } = await supabase.functions.invoke("scan-id", {
        body: {
          imageBase64: cleanBase64,
          side: "back",
        },
      });

      if (error) throw error;

      setExtractedData((prev) => ({ ...prev, ...(data.data || {}) }));
      toast.success("Back ID photo scanned successfully");
    } catch (error: unknown) {
      console.error("Back scan error:", error);
      toast.error("AI scanning failed for back photo. You can still enter details manually.");
    } finally {
      setBackScanning(false);
    }

    onPhotoSelected(file, preview);
  };

  const onPhotoSelected = (file: File, preview: string) => {
    // This is called by IDPhotoUpload after our async handlers set state
    // The actual state is set in handleFrontPhotoSelected/handleBackPhotoSelected
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    try {
      let frontPath = null;
      let backPath = null;

      // Upload front photo
      if (frontFile) {
        const fileExt = getImageExtension(frontFile.type);
        const fileName = `reports/${Date.now()}-front.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from("id-photos").upload(fileName, frontFile);
        if (uploadError) throw uploadError;
        frontPath = fileName;
      }

      // Upload back photo
      if (backFile) {
        const fileExt = getImageExtension(backFile.type);
        const fileName = `reports/${Date.now()}-back.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from("id-photos").upload(fileName, backFile);
        if (uploadError) throw uploadError;
        backPath = fileName;
      }

      const insertData: Record<string, unknown> = {
        reporter_id: user?.id || null,
        id_type: data.id_type,
        name_on_id: data.name_on_id || null,
        id_number: data.id_number || null,
        location_found: data.location_found,
        date_found: data.date_found,
        description: data.description || null,
        photo_url: frontPath,
        photo_front_url: frontPath,
        photo_back_url: backPath,
        contact_phone: data.contact_phone || null,
        contact_email: data.contact_email || null,
        ai_extracted_data: extractedData || null,
        ai_processing_status: extractedData ? "completed" : "pending",
      };
      const { error } = await supabase.from("found_ids").insert(insertData);

      if (error) throw error;

      toast.success("Found ID reported successfully! Thank you for helping.");
      navigate("/");
    } catch (error: unknown) {
      console.error("Submit error details:", error);
      const message = error instanceof Error ? error.message :
        typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : sanitizeError(error);
      toast.error(message || "Failed to submit report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Report a Found ID
            </h1>
            <p className="text-muted-foreground">
              Help reunite someone with their lost ID by providing details below
            </p>
          </div>

          <div className="glass-card p-6 md:p-8 rounded-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Photo Uploads - Front & Back */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Image className="w-4 h-4 text-primary" />
                    ID Photos (Front & Back)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Upload clear photos of both sides of the ID. Our AI will scan them to extract details automatically.
                  </p>
                  <div className="grid gap-4 md:grid-cols-2">
                    <IDPhotoUpload
                      side="front"
                      photoPreview={frontPreview}
                      isScanning={frontScanning}
                      scanComplete={!!frontPreview}
                      onPhotoSelected={handleFrontPhotoSelected}
                      onPhotoRemoved={() => {
                        setFrontFile(null);
                        setFrontPreview(null);
                        setExtractedData(null);
                      }}
                    />
                    <IDPhotoUpload
                      side="back"
                      photoPreview={backPreview}
                      isScanning={backScanning}
                      scanComplete={!!backPreview}
                      onPhotoSelected={handleBackPhotoSelected}
                      onPhotoRemoved={() => {
                        setBackFile(null);
                        setBackPreview(null);
                        setExtractedData(null);
                      }}
                    />
                  </div>
                </div>

                {extractedData && (
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      AI-Extracted Information
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      The following details were extracted from your ID photos. Review and edit if needed.
                    </p>
                  </div>
                )}

                {/* ID Type */}
                <FormField
                  control={form.control}
                  name="id_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type of ID *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select ID type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ID_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Name on ID */}
                <FormField
                  control={form.control}
                  name="name_on_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name on ID (if visible)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* ID Number */}
                <FormField
                  control={form.control}
                  name="id_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID Number (partial or full)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12345***" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Location Found */}
                <FormField
                  control={form.control}
                  name="location_found"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Location Found *
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., CBD, Nairobi near Kencom" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date Found */}
                <FormField
                  control={form.control}
                  name="date_found"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date Found *
                      </FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Additional Details
                      </FormLabel>
                      <FormControl>
                        <Textarea placeholder="Any other details that might help identify the owner..." rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Contact Info */}
                <div className="border-t border-border pt-6">
                  <h3 className="font-semibold mb-4">Your Contact Information</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    The ID owner will use this to contact you if verified.
                  </p>
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="contact_phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            Phone Number
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="+254..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contact_email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            Email
                          </FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="you@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button type="submit" variant="hero" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Report"
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ReportFoundID;
