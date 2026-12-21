import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Eye,
  MapPin,
  Calendar,
  MessageSquare,
  Trash2,
  Edit,
  MoreHorizontal
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sanitizeError } from "@/lib/errorHandler";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import { EmptyStates } from "@/components/ui/empty-states";
import { VerificationRequestSkeleton, ReportCardSkeleton, DashboardStatsSkeleton } from "@/components/ui/loading-states";
import { cn } from "@/lib/utils";

interface FaceMatchResult {
  match_level?: string;
  match_confidence?: number;
  reasoning?: string;
}

interface FoundID {
  id: string;
  id_type: string;
  name_on_id: string | null;
  id_number: string | null;
  location_found: string;
  date_found: string;
  status: string;
  created_at: string;
  face_match_confidence: number | null;
  face_match_result: FaceMatchResult | null;
}

interface VerificationRequest {
  id: string;
  found_id_ref: string;
  requester_id: string;
  verification_answer: string | null;
  status: string | null;
  created_at: string | null;
  expires_at: string | null;
  reporter_response: string | null;
  found_id?: FoundID;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    case "approved":
      return <Badge className="bg-green-500/20 text-green-600 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>;
    case "rejected":
      return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
    case "claimed":
      return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">Claimed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [myReports, setMyReports] = useState<FoundID[]>([]);
  const [pendingRequests, setPendingRequests] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [responseMessage, setResponseMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [dialogAction, setDialogAction] = useState<"approve" | "reject" | null>(null);
  const [activeTab, setActiveTab] = useState("requests");

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const { data: reports, error: reportsError } = await supabase
        .from("found_ids")
        .select("*")
        .eq("reporter_id", user.id)
        .order("created_at", { ascending: false });

      if (reportsError) throw reportsError;
      setMyReports(reports || []);

      const { data: requests, error: requestsError } = await supabase
        .from("verification_requests")
        .select("*")
        .eq("status", "pending")
        .in("found_id_ref", reports?.map(r => r.id) || []);

      if (requestsError) throw requestsError;

      const enrichedRequests = (requests || []).map(req => {
        const foundId = reports?.find(r => r.id === req.found_id_ref);
        return { ...req, found_id: foundId };
      }).filter(req => req.found_id);

      setPendingRequests(enrichedRequests);
    } catch (error) {
      toast.error(sanitizeError(error));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenDialog = (request: VerificationRequest, action: "approve" | "reject") => {
    setSelectedRequest(request);
    setDialogAction(action);
    setResponseMessage("");
  };

  const handleCloseDialog = () => {
    setSelectedRequest(null);
    setDialogAction(null);
    setResponseMessage("");
  };

  const handleProcessRequest = async () => {
    if (!selectedRequest || !dialogAction) return;

    setIsProcessing(true);
    try {
      const newStatus = dialogAction === "approve" ? "approved" : "rejected";
      
      const { error } = await supabase
        .from("verification_requests")
        .update({
          status: newStatus,
          reporter_response: responseMessage || null,
        })
        .eq("id", selectedRequest.id);

      if (error) throw error;

      toast.success(
        dialogAction === "approve"
          ? "Request approved! The requester can now view the ID details."
          : "Request rejected."
      );

      handleCloseDialog();
      fetchData();
    } catch (error) {
      toast.error(sanitizeError(error));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!confirm("Are you sure you want to delete this report? This action cannot be undone.")) return;
    
    try {
      const { error } = await supabase
        .from("found_ids")
        .delete()
        .eq("id", reportId);
      
      if (error) throw error;
      toast.success("Report deleted");
      fetchData();
    } catch (error) {
      toast.error(sanitizeError(error));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <DashboardStatsSkeleton />
        <div className="grid gap-4 md:grid-cols-2">
          <ReportCardSkeleton />
          <ReportCardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your found ID reports and verification requests</p>
        </div>
        <Button variant="hero" onClick={() => navigate("/report-found")}>
          <span className="w-4 h-4 mr-2">+</span>
          Report Found ID
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Reports</p>
              <p className="text-2xl font-bold text-foreground mt-1">{myReports.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Requests</p>
              <p className="text-2xl font-bold text-foreground mt-1">{pendingRequests.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Approved</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {myReports.filter(r => r.status === "approved").length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Claimed</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {myReports.filter(r => r.status === "claimed").length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="requests" className="gap-2">
            <MessageSquare className="w-4 h-4" />
            Verification Requests
            {pendingRequests.length > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {pendingRequests.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="reports" className="gap-2">
            <FileText className="w-4 h-4" />
            My Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              <VerificationRequestSkeleton />
              <VerificationRequestSkeleton />
            </div>
          ) : pendingRequests.length === 0 ? (
            <EmptyState
              title="No verification requests"
              description="You don't have any pending verification requests to review at the moment."
              icon={<MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/50" />}
            />
          ) : (
            <div className="grid gap-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="rounded-xl border bg-card overflow-hidden">
                  <div className="pb-3 border-b p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">Verification Request</h3>
                        <p className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <span>For: {request.found_id?.id_type}</span>
                          {request.found_id?.name_on_id && (
                            <span>• {request.found_id.name_on_id}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <h4 className="font-medium text-sm text-muted-foreground">Found ID Details</h4>
                      <div className="grid gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>{request.found_id?.location_found}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>Found on {new Date(request.found_id?.date_found || "").toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    {request.verification_answer && (
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                        <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          Requester's Verification Answer
                        </h4>
                        <p className="text-sm">{request.verification_answer}</p>
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="default"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleOpenDialog(request, "approve")}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => handleOpenDialog(request, "reject")}
                      >
                      <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                </div>
              </div>
                ))}

              </div>
            )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          {myReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 rounded-2xl border bg-card">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-semibold text-lg mb-2">No reports yet</h3>
              <p className="text-muted-foreground mb-4">
                You haven't reported any found IDs yet. Be the first to help someone reunite with their lost ID.
              </p>
              <Button variant="hero" onClick={() => navigate("/report-found")}>
                Report a Found ID
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myReports.map((report) => (
                <div key={report.id} className="rounded-xl border bg-card overflow-hidden">
                  <div className="pb-3 border-b p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{report.id_type}</h3>
                        <p className="text-sm text-muted-foreground">{report.name_on_id || "Name not visible"}</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Button variant="ghost" className="w-full justify-start" onClick={() => { /* edit */ }}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit Report
                            </Button>
                          </DropdownMenuItem>
                          <Separator />
                          <DropdownMenuItem onClick={() => handleDeleteReport(report.id)} className="text-destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div className="p-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{report.location_found}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Found on {new Date(report.date_found).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>Reported {new Date(report.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(report.status)}
                    </div>
                    {report.face_match_confidence !== null && report.face_match_result && (
                      <div className="mt-3 bg-primary/5 border border-primary/20 rounded-lg p-3 space-y-1">
                        <h4 className="font-medium text-xs text-muted-foreground uppercase tracking-wider">Face Match</h4>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">Confidence:</span>
                          <Badge variant={report.face_match_confidence! >= 70 ? "default" : "outline"}>
                            {report.face_match_confidence}%
                          </Badge>
                          <span className="text-xs text-muted-foreground ml-auto">{report.face_match_result.match_level}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {report.face_match_result.reasoning || "Face match completed"}
                        </p>
                      </div>
                    )}
                </div>
              </div>
                ))}
              </div>
            )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedRequest} onOpenChange={() => handleCloseDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogAction === "approve" ? "Approve Request" : "Reject Request"}
            </DialogTitle>
            <DialogDescription>
              {dialogAction === "approve"
                ? "The requester will be able to see the full ID details and your contact information."
                : "The requester will be notified that their request was rejected."
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Add a message (optional)
              </label>
              <Textarea
                placeholder={
                  dialogAction === "approve"
                    ? "e.g., Please contact me to arrange pickup..."
                    : "e.g., The verification details don't match..."
                }
                value={responseMessage}
                onChange={(e) => setResponseMessage(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleProcessRequest}
              disabled={isProcessing}
              className={dialogAction === "approve" ? "bg-green-600 hover:bg-green-700" : ""}
              variant={dialogAction === "reject" ? "destructive" : "default"}
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : dialogAction === "approve" ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              {dialogAction === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;