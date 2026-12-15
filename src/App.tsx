import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { lazyRetry } from './utils/lazyRetry';
import { CookieNotice } from './components/CookieNotice';

// Lazy load pages
const LandingPage = lazyRetry(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })), 'LandingPage');
const DashboardLayout = lazyRetry(() => import('./pages/DashboardLayout').then(m => ({ default: m.DashboardLayout })), 'DashboardLayout');
const Dashboard = lazyRetry(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })), 'Dashboard');
const HaircutPage = lazyRetry(() => import('./pages/HaircutPage').then(m => ({ default: m.HaircutPage })), 'HaircutPage');
const OutfitPage = lazyRetry(() => import('./pages/OutfitPage').then(m => ({ default: m.OutfitPage })), 'OutfitPage');
const AnalyticsPage = lazyRetry(() => import('./pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })), 'AnalyticsPage');
const BillingPage = lazyRetry(() => import('./pages/BillingPage').then(m => ({ default: m.BillingPage })), 'BillingPage');
const SettingsPage = lazyRetry(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })), 'SettingsPage');
const CheckoutPage = lazyRetry(() => import('./pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })), 'CheckoutPage');
const ToolsPage = lazyRetry(() => import('./pages/ToolsPage').then(m => ({ default: m.ToolsPage })), 'ToolsPage');
const FeedsPage = lazyRetry(() => import('./pages/FeedsPage').then(m => ({ default: m.FeedsPage })), 'FeedsPage');
const NexusPage = lazyRetry(() => import('./pages/NexusPage').then(m => ({ default: m.NexusPage })), 'NexusPage');
const GroomingPage = lazyRetry(() => import('./pages/GroomingPage').then(m => ({ default: m.GroomingPage })), 'GroomingPage');
const ArtDirectionPage = lazyRetry(() => import('./pages/ArtDirectionPage').then(m => ({ default: m.ArtDirectionPage })), 'ArtDirectionPage');
const StyleGeneratorPage = lazyRetry(() => import('./pages/StyleGeneratorPage').then(m => ({ default: m.StyleGeneratorPage })), 'StyleGeneratorPage');
const ClosetPage = lazyRetry(() => import('./pages/ClosetPage').then(m => ({ default: m.ClosetPage })), 'ClosetPage');
const BookingPage = lazyRetry(() => import('./pages/BookingPage').then(m => ({ default: m.BookingPage })), 'BookingPage');
const LoginPage = lazyRetry(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })), 'LoginPage');
const SignupPage = lazyRetry(() => import('./pages/SignupPage').then(m => ({ default: m.SignupPage })), 'SignupPage');
const LegalPage = lazyRetry(() => import('./pages/LegalPage').then(m => ({ default: m.LegalPage })), 'LegalPage');
const AdminLogin = lazyRetry(() => import('./pages/AdminLogin').then(m => ({ default: m.AdminLogin })), 'AdminLogin');

// Lazy load admin pages
const AdminLayout = lazyRetry(() => import('./pages/admin/AdminLayout').then(m => ({ default: m.AdminLayout })), 'AdminLayout');
const AdminDashboard = lazyRetry(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })), 'AdminDashboard');
const AdminMarketing = lazyRetry(() => import('./pages/admin/AdminMarketing').then(m => ({ default: m.AdminMarketing })), 'AdminMarketing');
const AdminFinance = lazyRetry(() => import('./pages/admin/AdminFinance').then(m => ({ default: m.AdminFinance })), 'AdminFinance');
const AdminSubscriptions = lazyRetry(() => import('./pages/admin/AdminSubscriptions').then(m => ({ default: m.AdminSubscriptions })), 'AdminSubscriptions');
const AdminSettings = lazyRetry(() => import('./pages/admin/AdminSettings').then(m => ({ default: m.AdminSettings })), 'AdminSettings');
const AdminUsers = lazyRetry(() => import('./pages/admin/AdminUsers').then(m => ({ default: m.AdminUsers })), 'AdminUsers');

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
    <div className="w-8 h-8 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/termos" element={<LegalPage slug="termos" />} />
              <Route path="/privacidade" element={<LegalPage slug="privacidade" />} />
              <Route path="/cookies" element={<LegalPage slug="cookies" />} />
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/haircut" element={<HaircutPage />} />
                <Route path="/outfit" element={<OutfitPage />} />
                <Route path="/nexus" element={<NexusPage />} />
                <Route path="/grooming" element={<GroomingPage />} />
                <Route path="/feeds" element={<FeedsPage />} />
                <Route path="/art-direction" element={<ArtDirectionPage />} />
                <Route path="/style-generator" element={<StyleGeneratorPage />} />
                <Route path="/closet" element={<ClosetPage />} />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/billing" element={<BillingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="subscriptions" element={<AdminSubscriptions />} />
                <Route path="marketing" element={<AdminMarketing />} />
                <Route path="finance" element={<AdminFinance />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Routes>
          </Suspense>
          <CookieNotice />
        </BrowserRouter>
      </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
