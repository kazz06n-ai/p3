/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { NotesVault } from './pages/NotesVault';
import { Attendance } from './pages/Attendance';
import { Marks } from './pages/Marks';
import { VoiceTutor } from './pages/VoiceTutor';
import { AIBot } from './pages/AIBot';
import { PlagiarismChecker } from './pages/PlagiarismChecker';
import { Tasks } from './pages/Tasks';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen dark:bg-zinc-950 dark:text-zinc-200">Loading...</div>;
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="notes" element={<NotesVault />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="marks" element={<Marks />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="tutor" element={<VoiceTutor />} />
        <Route path="chat" element={<AIBot />} />
        <Route path="plagiarism" element={<PlagiarismChecker />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

