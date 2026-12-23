import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

import LoginPage from '@/pages/LoginPage';
import UnauthorizedPage from '@/pages/UnauthorizedPage';
import HeadDashboardPage from '@/pages/HeadDashboardPage';
import VolunteerDashboardPage from '@/pages/VolunteerDashboardPage';
import StudentsPage from '@/pages/StudentsPage';
import StudentProfilePage from '@/pages/StudentProfilePage';
import VolunteersPage from '@/pages/VolunteersPage';
import GroupsPage from '@/pages/GroupsPage';
import MatchingPage from '@/pages/MatchingPage';
import SessionsPage from '@/pages/SessionsPage';
import WhatToTeachPage from '@/pages/WhatToTeachPage';
import HomeworkPage from '@/pages/HomeworkPage';
import AssessmentsPage from '@/pages/AssessmentsPage';
import CurriculumPage from '@/pages/CurriculumPage';
import BehaviourPage from '@/pages/BehaviourPage';
import RewardsPage from '@/pages/RewardsPage';
import AnalyticsPage from '@/pages/AnalyticsPage';
import ToolsPage from '@/pages/ToolsPage';

function HomeRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FBFBFA] flex items-center justify-center">
        <div className="w-8 h-8 rounded-lg bg-navy-900 text-white font-bold flex items-center justify-center text-sm animate-pulse">
          H
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'CLUB_HEAD' ? '/head' : '/volunteer'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route
            path="/head"
            element={
              <ProtectedRoute requiredRole="CLUB_HEAD">
                <HeadDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/volunteer"
            element={
              <ProtectedRoute>
                <VolunteerDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/students"
            element={
              <ProtectedRoute>
                <StudentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/students/:id"
            element={
              <ProtectedRoute>
                <StudentProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/volunteers"
            element={
              <ProtectedRoute>
                <VolunteersPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/groups"
            element={
              <ProtectedRoute>
                <GroupsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/matching"
            element={
              <ProtectedRoute>
                <MatchingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/sessions"
            element={
              <ProtectedRoute>
                <SessionsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/sessions/what-to-teach"
            element={
              <ProtectedRoute>
                <WhatToTeachPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/homework"
            element={
              <ProtectedRoute>
                <HomeworkPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assessments"
            element={
              <ProtectedRoute>
                <AssessmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/curriculum"
            element={
              <ProtectedRoute>
                <CurriculumPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/behaviour"
            element={
              <ProtectedRoute>
                <BehaviourPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/rewards"
            element={
              <ProtectedRoute>
                <RewardsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/tools"
            element={
              <ProtectedRoute>
                <ToolsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
