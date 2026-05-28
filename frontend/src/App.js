import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import RolePage from './components/RolePage';
import Sidebar from './components/Sidebar';
import TeacherPage from './components/TeacherPage';
import StudentPage from './components/StudentPage';
import AdminPage from './components/AdminPage';
import RegistrationPage from './components/RegistrationPage';
import DotDangKyPage from './components/DotDangKyPage';
import MonHocPage from './components/MonHocPage';
import LopHPPage from './components/LopHPPage';
import ProfilePage from './components/ProfilePage';
import AdminDashboard from './components/AdminDashboard';
import CurriculumPage from './components/CurriculumPage';
import './App.css';

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("userData") || "null");

  if (!token || !userData) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(userData.vaiTro)) {
    if (userData.vaiTro === "SinhVien") return <Navigate to="/student" replace />;
    if (userData.vaiTro === "GiangVien") return <Navigate to="/teacher" replace />;
    if (userData.vaiTro === "Admin") return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return <Sidebar>{children}</Sidebar>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<RolePage />} />

        {/* SinhVien */}
        <Route path="/student" element={<ProtectedRoute allowedRoles={["SinhVien","Admin"]}><StudentPage /></ProtectedRoute>} />
        <Route path="/student/registration" element={<ProtectedRoute allowedRoles={["SinhVien","Admin"]}><RegistrationPage /></ProtectedRoute>} />

        {/* GiangVien */}
        <Route path="/teacher" element={<ProtectedRoute allowedRoles={["GiangVien","Admin"]}><TeacherPage /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminPage /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/dotdangky" element={<ProtectedRoute allowedRoles={["Admin"]}><DotDangKyPage /></ProtectedRoute>} />
        <Route path="/admin/monhoc" element={<ProtectedRoute allowedRoles={["Admin"]}><MonHocPage /></ProtectedRoute>} />
        <Route path="/admin/lophp" element={<ProtectedRoute allowedRoles={["Admin"]}><LopHPPage /></ProtectedRoute>} />
        <Route path="/admin/ctdt" element={<ProtectedRoute allowedRoles={["Admin"]}><CurriculumPage /></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/profile" element={<ProtectedRoute allowedRoles={["SinhVien","GiangVien","Admin"]}><ProfilePage /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
