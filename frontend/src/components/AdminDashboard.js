import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../services/apiClient";
import Header from "./Header";
import {
    FiUsers, FiBook, FiLayers, FiCalendar, FiUser,
    FiActivity, FiX, FiSearch
} from "react-icons/fi";
import "../styles/Dashboard.css";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showLogModal, setShowLogModal] = useState(false);
    const [fullLogs, setFullLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [logSearch, setLogSearch] = useState("");

    const fetchFullLogs = async () => {
        setLoadingLogs(true);
        try {
            const res = await apiClient.get("/api/admin/nhatky?page=1&limit=200");
            const data = await res.json();
            if (res.ok) {
                setFullLogs(data.logs || []);
            }
        } catch (e) {
            console.error("Lỗi tải nhật ký hoạt động:", e);
        } finally {
            setLoadingLogs(false);
        }
    };

    const handleOpenModal = () => {
        setShowLogModal(true);
        fetchFullLogs();
    };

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
            path: "/admin", hover: "Quản lý tài khoản"
        },
        {
            label: "Sinh viên", value: stats?.totalSV || 0,
            icon: <FiUser />, cls: "card-students",
            path: "/admin", hover: "Đang học"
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
            path: "/admin/lophp"
        },
    ];

    const getDotCls = (hanhDong) => {
        const hd = (hanhDong || "").toLowerCase();
        if (hd.includes("đăng nhập")) return "dot-login";
        if (hd.includes("tạo") || hd.includes("thêm")) return "dot-create";
        if (hd.includes("điểm") || hd.includes("nhập")) return "dot-grade";
        if (hd.includes("công bố")) return "dot-publish";
        return "dot-login";
    };

    const formatRelativeTime = (timeStr) => {
        if (!timeStr) return "";
        const date = new Date(timeStr);
        const diffMs = new Date() - date;
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return "Vừa xong";
        if (diffMins < 60) return `${diffMins} phút trước`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} giờ trước`;
        return date.toLocaleDateString("vi-VN", {
            day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit"
        });
    };

    const activities = (stats?.recentLogs || []).map(log => ({
        text: log.moTa || `${log.Account?.tenTaiKhoan || "Hệ thống"} thực hiện ${log.hanhDong}`,
        time: formatRelativeTime(log.thoiGian),
        dotCls: getDotCls(log.hanhDong)
    }));

    return (
        <div className="admin-page">
            <Header
                title="Phòng Quản lý đào tạo"
                subtitle={`Tổng quan hệ thống Quản lý Điểm — ${timeStr}`}
            />

            <div className="dashboard">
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

                {/* Main Grid: Registration + Activities */}
                <div className="dash-main-grid">
                    {/* Registration Period */}
                    <div
                        className="dash-glass-card"
                        onClick={() => navigate("/admin/dotdangky")}
                        style={{ cursor: "pointer" }}
                    >
                        <h2 className="dash-section-title">
                            <span className="dash-section-icon icon-calendar">
                                <FiCalendar />
                            </span>
                            Thời gian đăng ký tín chỉ
                        </h2>

                        <div className="dash-dots-container">
                            {/* Đợt đang mở */}
                            <div className="dash-dots-group">
                                <div className="dash-dots-group-title">Đang hoạt động</div>
                                {stats?.activeDots && stats.activeDots.length > 0 ? (
                                    stats.activeDots.map((dot, index) => (
                                        <div key={`active-${index}`} className="dash-reg-active" style={{ marginBottom: "10px" }}>
                                            <div className="dash-reg-badge badge-active">Đang mở</div>
                                            <div className="dash-reg-info">
                                                <span className="dash-reg-semester">
                                                    HK{dot.hocKy} — {dot.namHoc} (Khóa {dot.khoaHoc})
                                                </span>
                                                <span className="dash-reg-dates">
                                                    <FiCalendar size={13} />
                                                    {new Date(dot.ngayBatDau).toLocaleDateString("vi-VN")}
                                                    {" → "}
                                                    {new Date(dot.ngayKetThuc).toLocaleDateString("vi-VN")}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="dash-reg-empty">
                                        Không có đợt đăng ký nào đang mở
                                    </div>
                                )}
                            </div>

                            {/* Đợt sắp mở / Chờ lịch */}
                            <div className="dash-dots-group" style={{ marginTop: "16px" }}>
                                <div className="dash-dots-group-title">Lịch trình sắp tới</div>
                                {stats?.upcomingDots && stats.upcomingDots.length > 0 ? (
                                    stats.upcomingDots.map((dot, index) => (
                                        <div key={`upcoming-${index}`} className="dash-reg-active dash-reg-upcoming" style={{ marginBottom: "10px" }}>
                                            <div className="dash-reg-badge badge-upcoming">Chờ mở</div>
                                            <div className="dash-reg-info">
                                                <span className="dash-reg-semester">
                                                    HK{dot.hocKy} — {dot.namHoc} (Khóa {dot.khoaHoc})
                                                </span>
                                                <span className="dash-reg-dates">
                                                    <FiCalendar size={13} />
                                                    {new Date(dot.ngayBatDau).toLocaleDateString("vi-VN")}
                                                    {" → "}
                                                    {new Date(dot.ngayKetThuc).toLocaleDateString("vi-VN")}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="dash-reg-empty">
                                        Chưa lên lịch đợt đăng ký tiếp theo
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="dash-glass-card dash-activity">
                        <h2 className="dash-section-title">
                            <span className="dash-section-icon icon-activity">
                                <FiActivity />
                            </span>
                            Hoạt động gần đây
                        </h2>
                        <div className="dash-activity-list">
                            {activities.length > 0 ? (
                                activities.map((act, i) => (
                                    <div key={i} className="dash-activity-item">
                                        <div className={`dash-activity-dot ${act.dotCls}`} />
                                        <div className="dash-activity-content">
                                            <div className="dash-activity-text">{act.text}</div>
                                            <div className="dash-activity-time">{act.time}</div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="dash-reg-empty" style={{ border: "none", background: "none", padding: "10px 0" }}>
                                    Chưa có hoạt động hệ thống nào được ghi nhận.
                                </div>
                            )}
                        </div>
                        {activities.length > 0 && (
                            <div className="dash-activity-more">
                                <button type="button" className="btn-activity-more" onClick={handleOpenModal}>
                                    Xem toàn bộ lịch sử
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showLogModal && (
                <div className="log-modal-overlay" onClick={() => setShowLogModal(false)}>
                    <div className="log-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="log-modal-header">
                            <h2>Nhật ký hoạt động hệ thống</h2>
                            <button type="button" className="log-modal-close" onClick={() => setShowLogModal(false)}>
                                <FiX />
                            </button>
                        </div>
                        <div className="log-modal-body">
                            <div className="log-modal-search">
                                <FiSearch className="log-modal-search-icon" />
                                <input
                                    type="text"
                                    placeholder="Tìm theo tài khoản, hành động, mô tả..."
                                    value={logSearch}
                                    onChange={e => setLogSearch(e.target.value)}
                                />
                            </div>

                            {loadingLogs ? (
                                <p className="loading-text">Đang tải toàn bộ nhật ký...</p>
                            ) : (
                                <div className="log-modal-list">
                                    {fullLogs.filter(log => {
                                        const search = logSearch.toLowerCase();
                                        return (
                                            (log.tenTaiKhoan || "").toLowerCase().includes(search) ||
                                            (log.hanhDong || "").toLowerCase().includes(search) ||
                                            (log.moTa || "").toLowerCase().includes(search) ||
                                            (log.vaiTro || "").toLowerCase().includes(search)
                                        );
                                    }).length > 0 ? (
                                        fullLogs.filter(log => {
                                            const search = logSearch.toLowerCase();
                                            return (
                                                (log.tenTaiKhoan || "").toLowerCase().includes(search) ||
                                                (log.hanhDong || "").toLowerCase().includes(search) ||
                                                (log.moTa || "").toLowerCase().includes(search) ||
                                                (log.vaiTro || "").toLowerCase().includes(search)
                                            );
                                        }).map((log) => (
                                            <div key={log.id} className="log-modal-item">
                                                <div className={`dash-activity-dot ${getDotCls(log.hanhDong)}`} style={{ marginTop: "6px" }} />
                                                <div className="log-modal-info">
                                                    <div className="dash-activity-text" style={{ fontSize: "14px", lineHeight: "1.4" }}>
                                                        {log.moTa || `${log.tenTaiKhoan || "Hệ thống"} thực hiện ${log.hanhDong}`}
                                                    </div>
                                                    <div className="log-modal-meta">
                                                        <span className="log-modal-actor">
                                                            {log.tenTaiKhoan} ({log.vaiTro === "Admin" ? "Admin" : log.vaiTro === "GiangVien" ? "Giảng viên" : "Sinh viên"})
                                                        </span>
                                                        <span className="log-modal-time">
                                                            {new Date(log.thoiGian).toLocaleString("vi-VN")}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="no-data" style={{ padding: "20px 0" }}>Không tìm thấy nhật ký phù hợp.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
