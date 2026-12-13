import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useOnboardingStore } from "@/stores/onboarding-store";
import ErrorBoundary from "@/components/ErrorBoundary";

// User app pages
import RidesPage from "./pages/RidesList";
import QueueLobby from "./pages/QueueLobby";
import PlacesPage from "./pages/PlacesPage";
import PlaceDetail from "./pages/PlaceDetail";
import CreateQueue from "./pages/CreateQueue";
import ProfilePage from "./pages/ProfilePage";
import ProfileEdit from "./pages/ProfileEdit";
import SettingsPage from "./pages/SettingsPage";
import RideComplete from "./pages/RideComplete";
import NotificationsPage from "./pages/NotificationsPage";
import QRSpotRedirect from "./pages/QRSpotRedirect";
import NotFound from "./pages/NotFound";
import OnboardingFlow from "./components/OnboardingFlow";

// Admin module (isolated)
import {
  AdminLayout,
  AdminDashboardPage,
  AdminSpotsPage,
  AdminQueuesPage,
  AdminHubsPage,
  AdminQRGeneratorPage,
  AdminSettingsPage,
} from "./admin";

const queryClient = new QueryClient();

function RootRedirect() {
  const { hasOnboarded } = useOnboardingStore();
  return <Navigate to={hasOnboarded ? "/rides" : "/onboarding"} replace />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            {/* ===== USER APP ROUTES ===== */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/onboarding" element={<OnboardingFlow />} />
            <Route path="/rides" element={<RidesPage />} />
            <Route path="/create-ride" element={<CreateQueue />} />
            <Route path="/queue/:queueId" element={<QueueLobby />} />
            <Route path="/ride-complete/:queueId" element={<RideComplete />} />
            <Route path="/places" element={<PlacesPage />} />
            <Route path="/place/:slug" element={<PlaceDetail />} />
            <Route path="/locations" element={<Navigate to="/places" replace />} />
            <Route path="/location/:slug" element={<QRSpotRedirect />} />
            <Route path="/spot/:slug" element={<QRSpotRedirect />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<ProfileEdit />} />
            <Route path="/profile/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* ===== ADMIN HQ ROUTES ===== */}
            <Route path="/hq" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="spots" element={<AdminSpotsPage />} />
              <Route path="queues" element={<AdminQueuesPage />} />
              <Route path="hubs" element={<AdminHubsPage />} />
              <Route path="qr-generator" element={<AdminQRGeneratorPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
