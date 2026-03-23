import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/ui/ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { TradePage } from '@/features/trade/TradePage';
import { PortfolioPage } from '@/features/portfolio/PortfolioPage';
import { MarketsPage } from '@/features/market/MarketsPage';
import { MarketDetailPage } from '@/features/market/MarketDetailPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { IntelligencePage } from '@/features/intelligence/IntelligencePage';
import { AlertsPage } from '@/features/alerts/AlertsPage';

export const AppRouter: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/trade" element={<TradePage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/markets" element={<MarketsPage />} />
        <Route path="/markets/:id" element={<MarketDetailPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/intelligence" element={<IntelligencePage />} />
        <Route path="/alerts" element={<AlertsPage />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);
