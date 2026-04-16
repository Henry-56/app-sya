/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { Simulator } from './pages/Simulator';
import { History } from './pages/History';
import { Ecommerce } from './pages/Ecommerce';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="settings" element={<Settings />} />
              <Route path="simulate" element={<Simulator />} />
              <Route path="history" element={<History />} />
            </Route>
            <Route path="/e-comerse" element={
              <ProtectedRoute>
                <Ecommerce />
              </ProtectedRoute>
            } />
            {/* Aliases to avoid 404s */}
            <Route path="/ecommerce" element={<Navigate to="/e-comerse" replace />} />
            <Route path="/tienda" element={<Navigate to="/e-comerse" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
