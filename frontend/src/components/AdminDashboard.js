import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../services/apiClient";
import {
    FiUsers, FiBook, FiLayers, FiCalendar, FiUser,
    FiArrowRight, FiClock, FiActivity, FiGrid, FiZap
} from "react-icons/fi";
import "../styles/Dashboard.css";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiClient.get("/api/auth/dashboard")
            .then(r => r.json())
            .then(data => { setStats(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    // Format current time
    const now = new Date();
    const timeStr = now.toLocaleDateString("vi-VN", {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
    });

    if (loading) {
        return (
            <div className="dashboard">
                <div className="dash-loading">
                    <div className="dash-spinner" />
                    <span className="dash-loading-text">Đang tải dữ liệu...</span>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            label: "Tài khoản", value: stats?.totalAccounts || 0,
            icon: <FiUsers />, cls: "card-accounts",
            path: "/admin", hover: "Quản lý hệ thống"
        },
        {
            label: "Sinh viên", value: stats?.totalSV || 0,
            icon: <FiUser />, cls: "card-students",
            path: "/admin", hover: "Đang hoạt động"
        },
        {
            label: "Giảng viên", value: stats?.totalGV || 0,
            icon: <FiUser />, cls: "card-lecturers",
            path: "/admin", hover: "Đang giảng dạy"
        },
        {
            label: "Môn học", value: stats?.totalMH || 0,
            icon: <FiBook />, cls: "card-subjects",
            path: "/admin/monhoc", hover: "Chương trình đào tạo"
        },
        {
            label: "Lớp HP", value: stats?.totalLHP || 0,
            icon: <FiLayers />, cls: "card-classes",
            path: "/admin/lophp", hover: "Đang mở đăng ký"
        },
    ];

    const quickLinks = [
        {
            label: "Quản lý tài khoản", desc: "Tạo, sửa, khóa tài khoản",
            path: "/admin", iconCls: "qi-accounts", icon: <FiUsers />
        },
        {
            label: "Quản lý môn học", desc: "Thêm, sửa môn học",
            path: "/admin/monhoc", iconCls: "qi-subjects", icon: <FiBook />
        },
        {
            label: "Quản lý lớp HP", desc: "Mở lớp, phân GV",
            path: "/admin/lophp", iconCls: "qi-classes", icon: <FiLayers />
        },
        {
            label: "Quản lý đợt ĐK", desc: "Cấu hình đợt đăng ký",
            path: "/admin/dotdangky", iconCls: "qi-periods", icon: <FiCalendar />
        },
    ];

    // Mock recent activities based on system data
    const activities = [
        { text: "Admin đăng nhập hệ thống", time: "Vừa xong", dotCls: "dot-login" },
        { text: "Tạo 8 môn học mới", time: "Hôm nay", dotCls: "dot-create" },
        { text: "Tạo 7 lớp học phần", time: "Hôm nay", dotCls: "dot-create" },
        { text: "GV001 nhập điểm CS101-01", time: "Hôm nay", dotCls: "dot-grade" },
        { text: "GV001 công bố điểm CS101-01", time: "Hôm nay", dotCls: "dot-publish" },
    ];

    return (
        <div className="dashboard">
            {/* Hero Header */}
            <div className="dash-hero">
                <div className="dash-hero-content">
                    <h1>📊 Dashboard</h1>
                    <p>Tổng quan hệ thống Quản lý Điểm</p>
                    <div className="dash-hero-time">
                        <FiClock size={13} />
                        {timeStr}
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="dash-stats">
                {statCards.map((card, i) => (
                    <div
                        key={i}
                        className={`dash-stat-card ${card.cls}`}
                        onClick={() => navigate(card.path)}
                    >
                        <div className="stat-card-icon">{card.icon}</div>
                        <div className="stat-card-value">{card.value}</div>
                        <div className="stat-card-label">{card.label}</div>
                        <div className="stat-card-hover-info">{card.hover}</div>
                    </div>
                ))}
            </div>

            {/* Main Grid: Registration + Quick Actions */}
            <div className="dash-main-grid">
                {/* Registration Period */}
                <div className="dash-glass-card">
                    <h2 className="dash-section-title">
                        <span className="dash-section-icon icon-calendar">
                            <FiCalendar />
                        </span>
                        Đợt đăng ký
                    </h2>
                    {stats?.activeDot ? (
                        <div className="dash-reg-active">
                            <div className="dash-reg-badge">Đang mở</div>
                            <div className="dash-reg-info">
                                <span className="dash-reg-semester">
                                    HK{stats.activeDot.hocKy} — {stats.activeDot.namHoc}
                                </span>
                                <span className="dash-reg-dates">
                                    <FiCalendar size={13} />
                                    {new Date(stats.activeDot.ngayBatDau).toLocaleDateString("vi-VN")}
                                    {" → "}
                                    {new Date(stats.activeDot.ngayKetThuc).toLocaleDateString("vi-VN")}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="dash-reg-empty">
                            Không có đợt đăng ký nào đang mở
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="dash-glass-card">
                    <h2 className="dash-section-title">
                        <span className="dash-section-icon icon-quick">
                            <FiZap />
                        </span>
                        Truy cập nhanh
                    </h2>
                    <div className="dash-quick-grid">
                        {quickLinks.map((link, i) => (
                            <div
                                key={i}
                                className="dash-quick-card"
                                onClick={() => navigate(link.path)}
                            >
                                <div className={`dash-quick-icon ${link.iconCls}`}>
                                    {link.icon}
                                </div>
                                <div className="dash-quick-text">
                                    <div className="dash-quick-label">{link.label}</div>
                                    <div className="dash-quick-desc">{link.desc}</div>
                                </div>
                                <FiArrowRight className="dash-quick-arrow" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Activity Feed */}
            <div className="dash-glass-card dash-activity">
                <h2 className="dash-section-title">
                    <span className="dash-section-icon icon-calendar">
                        <FiActivity />
                    </span>
                    Hoạt động gần đây
                </h2>
                <div className="dash-activity-list">
                    {activities.map((act, i) => (
                        <div key={i} className="dash-activity-item">
                            <div className={`dash-activity-dot ${act.dotCls}`} />
                            <div className="dash-activity-content">
                                <div className="dash-activity-text">{act.text}</div>
                                <div className="dash-activity-time">{act.time}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
