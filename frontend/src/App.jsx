import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SetupPage from './pages/SetupPage.jsx';
import DashboardLayout from './pages/DashboardLayout.jsx';
import InboxPage from './pages/InboxPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import AgentsPage from './pages/AgentsPage.jsx';

function PrivateRoute({ children }) {
  const { agent, loading } = useAuth();
  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  return agent ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { agent, loading } = useAuth();
  if (loading) return null;
  return agent ? <Navigate to="/app/inbox" /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/app" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="inbox" />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="agents" element={<AgentsPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
