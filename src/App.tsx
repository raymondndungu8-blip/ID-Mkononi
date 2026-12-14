import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ReportFoundID from "./pages/ReportFoundID";
import SearchID from "./pages/SearchID";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";
import { AppLayout } from "@/components/AppLayout";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/report-found" element={<ReportFoundID />} />
              <Route path="/search" element={<SearchID />} />
              <Route path="/help" element={<Help />} />
              <Route path="/help/*" element={<Help />} />

              {/* Protected Routes with AppLayout */}
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/reports" element={<Dashboard />} />
                <Route path="/dashboard/requests" element={<Dashboard />} />
                <Route path="/dashboard/notifications" element={<Notifications />} />
                <Route path="/dashboard/archive" element={<Dashboard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/*" element={<Settings />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;