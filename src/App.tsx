import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { SubmissionsProvider } from "@/contexts/SubmissionsContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Sites from "./pages/Sites";
import SiteDetails from "./pages/SiteDetails";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";
import Submissions from "./pages/Submissions";
import Users from "./pages/admin/Users";
import SiteConfig from "./pages/admin/SiteConfig";
import Settings from "./pages/admin/Settings";
import ActivityLog from "./pages/admin/ActivityLog";
import Allocation from "./pages/Allocation";
import FieldSubmissions from "./pages/FieldSubmissions";
import FieldPersonnel from "./pages/FieldPersonnel";
import AIInsights from "./pages/AIInsights";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SubmissionsProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute requiredPermission="canViewDashboard"><Dashboard /></ProtectedRoute>} />
            <Route path="/sites" element={<ProtectedRoute><Sites /></ProtectedRoute>} />
            <Route path="/sites/:id" element={<ProtectedRoute><SiteDetails /></ProtectedRoute>} />
            <Route path="/alerts" element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute requiredPermission="canViewReports"><Reports /></ProtectedRoute>} />
            <Route path="/submissions" element={<ProtectedRoute requiredPermission="canSubmitData"><Submissions /></ProtectedRoute>} />
            <Route path="/allocation" element={<ProtectedRoute requiredPermission="canAllocate"><Allocation /></ProtectedRoute>} />
            <Route path="/field-submissions" element={<ProtectedRoute requiredPermission="canViewFieldSubmissions"><FieldSubmissions /></ProtectedRoute>} />
            <Route path="/field-personnel" element={<ProtectedRoute requiredPermission="canManageFieldPersonnel"><FieldPersonnel /></ProtectedRoute>} />
            <Route path="/ai-insights" element={<ProtectedRoute requiredPermission="canViewAIInsights"><AIInsights /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute requiredPermission="canManageUsers"><Users /></ProtectedRoute>} />
            <Route path="/admin/sites" element={<ProtectedRoute requiredPermission="canManageUsers"><SiteConfig /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute requiredPermission="canManageUsers"><Settings /></ProtectedRoute>} />
            <Route path="/admin/activity-log" element={<ProtectedRoute requiredPermission="canViewActivityLog"><ActivityLog /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </SubmissionsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
