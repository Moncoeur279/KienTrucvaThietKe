import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    FiBookOpen, FiClipboard, FiUser, FiLogOut,
    FiGrid, FiUsers, FiBook, FiLayers, FiCalendar,
    FiMenu, FiX, FiEdit
} from "react-icons/fi";
import "../styles/Sidebar.css";

const menuConfig = {
    SinhVien: [
        { path: "/student", label: "Kết quả học tập", icon: <FiClipboard /> },
        { path: "/student/registration", label: "Đăng ký môn học", icon: <FiBookOpen /> },
        { path: "/profile", label: "Thông tin cá nhân", icon: <FiUser /> },
    ],
    GiangVien: [
        { path: "/teacher", label: "Quản lý điểm", icon: <FiEdit /> },
        { path: "/profile", label: "Thông tin cá nhân", icon: <FiUser /> },
    ],
    Admin: [
        { path: "/admin/dashboard", label: "Dashboard", icon: <FiGrid /> },
        { path: "/admin", label: "Tài khoản", icon: <FiUsers /> },
        { path: "/admin/monhoc", label: "Môn học", icon: <FiBook /> },
        { path: "/admin/ctdt", label: "Chương trình", icon: <FiBookOpen /> },
        { path: "/admin/lophp", label: "Lớp học phần", icon: <FiLayers /> },
        { path: "/admin/dotdangky", label: "Đợt đăng ký", icon: <FiCalendar /> },
        { path: "/profile", label: "Thông tin cá nhân", icon: <FiUser /> },
    ],
};

const roleLabels = { SinhVien: "Sinh viên", GiangVien: "Giảng viên", Admin: "Quản trị viên" };

export default function Sidebar({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const userData = JSON.parse(localStorage.getItem("userData") || "null");
    if (!userData) return children;

    const vaiTro = userData.vaiTro || "";
    const menus = menuConfig[vaiTro] || [];
    const displayName = userData.hoTen || userData.tenTaiKhoan || "User";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        sessionStorage.clear();
        navigate("/login", { replace: true });
    };

    const isActive = (path) => location.pathname === path;

    const roleTitles = {
        SinhVien: "Cổng Điểm Sinh Viên",
        GiangVien: "Quản lý Điểm & HP",
        Admin: "Hệ thống Quản trị"
    };

    return (
        <div className={`app-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
            {/* Mobile toggle */}
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <FiX /> : <FiMenu />}
            </button>

            {/* Overlay */}
            {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

            {/* Sidebar */}
            <aside className={`sidebar ${mobileOpen ? "sidebar-mobile-open" : ""}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <span className="logo-icon"><FiBookOpen /></span>
                        {!collapsed && (
                            <span className="logo-text" style={{ fontSize: '15px', whiteSpace: 'normal', lineHeight: '1.2' }}>
                                {roleTitles[vaiTro] || "EduPortal"}
                            </span>
                        )}
                    </div>
                    <button className="collapse-btn desktop-only" onClick={() => setCollapsed(!collapsed)}>
                        {collapsed ? <FiMenu /> : <FiX />}
                    </button>
                </div>

                {/* User info */}
                <div className="sidebar-user">
                    <div className="user-avatar">{displayName.charAt(0).toUpperCase()}</div>
                    {!collapsed && (
                        <div className="user-info">
                            <span className="user-name">{displayName}</span>
                            <span className="user-role">{roleLabels[vaiTro] || vaiTro}</span>
                        </div>
                    )}
                </div>

                {/* Nav */}
                <nav className="sidebar-nav">
                    {menus.map((item) => (
                        <button
                            key={item.path}
                            className={`nav-item ${isActive(item.path) ? "nav-active" : ""}`}
                            onClick={() => { navigate(item.path); setMobileOpen(false); }}
                            title={collapsed ? item.label : ""}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {!collapsed && <span className="nav-label">{item.label}</span>}
                        </button>
                    ))}
                </nav>

                {/* Logout */}
                <div className="sidebar-footer">
                    <button className="nav-item nav-logout" onClick={handleLogout} title="Đăng xuất">
                        <span className="nav-icon"><FiLogOut /></span>
                        {!collapsed && <span className="nav-label">Đăng xuất</span>}
                    </button>
                </div>
            </aside>

            {/* Content */}
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
