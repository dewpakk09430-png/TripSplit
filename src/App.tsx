import { Bell, Compass, Map, Settings, User, UserPlus } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPlaceholderPage } from '@/pages/auth/AuthPlaceholderPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { SectionPlaceholderPage } from '@/pages/dashboard/SectionPlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPlaceholderPage mode="login" />} />
        <Route path="/signup" element={<AuthPlaceholderPage mode="signup" />} />
        <Route
          path="/forgot-password"
          element={<AuthPlaceholderPage mode="forgot-password" />}
        />
        <Route
          path="/reset-password"
          element={<AuthPlaceholderPage mode="reset-password" />}
        />

        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/trips"
            element={
              <SectionPlaceholderPage
                title="My Trips"
                description="Create, manage, and explore your collaborative group trips."
                icon={Map}
              />
            }
          />
          <Route
            path="/join"
            element={
              <SectionPlaceholderPage
                title="Join a Trip"
                description="Enter an invitation code or open a shared invite link to join an ongoing trip."
                icon={UserPlus}
              />
            }
          />
          <Route
            path="/join/:inviteCode"
            element={
              <SectionPlaceholderPage
                title="Join a Trip"
                description="Validate your trip invitation code and join the group."
                icon={UserPlus}
              />
            }
          />
          <Route
            path="/notifications"
            element={
              <SectionPlaceholderPage
                title="Notifications"
                description="Stay updated on route edits, new expenses, and confirmed settlements."
                icon={Bell}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <SectionPlaceholderPage
                title="Profile"
                description="Manage your TripSplit identity and display details."
                icon={User}
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SectionPlaceholderPage
                title="Settings"
                description="Configure account preferences and default trip settings."
                icon={Settings}
              />
            }
          />
          <Route
            path="/trips/:tripId/*"
            element={
              <SectionPlaceholderPage
                title="Trip Workspace"
                description="Route planner, expenses, live balances, settlement, and analytics."
                icon={Compass}
              />
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
