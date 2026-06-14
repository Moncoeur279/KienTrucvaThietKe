import React, { useState, useEffect, useCallback, useRef } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import usePagePersist from "../hooks/usePagePersist";
import {
    FiPlus, FiEdit2, FiLock, FiUnlock, FiKey, FiTrash2,
    FiSearch, FiFilter, FiX, FiUser, FiUsers, FiAlertCircle,
    FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight
} from "react-icons/fi";
import "../styles/AdminPage.css";

export default function AdminPage() {
    const [accounts, setAccounts] = useState([]);
    const [dbClasses, setDbClasses] = useState([]);
    const [dbFaculties, setDbFaculties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [filterRole, setFilterRole] = useState("");
    const [filterClass, setFilterClass] = useState("");
    const [filterFaculty, setFilterFaculty] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
    const [editingAccount, setEditingAccount] = useState(null);

    const [showResetModal, setShowResetModal] = useState(false);
    const [resetTargetAccount, setResetTargetAccount] = useState(null);
    const [resetNewPassword, setResetNewPassword] = useState("");

    const [formTenTK, setFormTenTK] = useState("");
    const [formMatKhau, setFormMatKhau] = useState("");
    const [formVaiTro, setFormVaiTro] = useState("SinhVien");
    const [formMSSV, setFormMSSV] = useState("");
    const [formMaGV, setFormMaGV] = useState("");
    const [formHoTen, setFormHoTen] = useState("");
    const [formLop, setFormLop] = useState("");
    const [formKhoaHoc, setFormKhoaHoc] = useState("");
    const [formKhoa, setFormKhoa] = useState("");
    const [formMaNganh, setFormMaNganh] = useState("");
    const [formLoading, setFormLoading] = useState(false);

    const itemsPerPage = 10;
    const { currentPage, setCurrentPage } = usePagePersist("adminAccounts", !loading);
    const firstFilterRun = useRef(true);

    const filteredAccounts = accounts.filter((acc) => {
        const matchSearch =
            acc.tenTaiKhoan.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.sinhVien?.hoTen || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.giangVien?.hoTen || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.sinhVien?.mssv || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.giangVien?.maGV || "").toLowerCase().includes(searchTerm.toLowerCase());

        const matchRole = !filterRole || acc.vaiTro === filterRole;

        const matchClass = !filterClass || (acc.vaiTro === "SinhVien" && acc.sinhVien?.lop === filterClass);

        const matchFaculty = !filterFaculty || (acc.vaiTro === "GiangVien" && acc.giangVien?.khoa === filterFaculty);

        return matchSearch && matchRole && matchClass && matchFaculty;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredAccounts.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);

    const fetchAccounts = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/admin/accounts");
            const data = await res.json();
            const sorted = (data.accounts || []).sort((a, b) => {
                if (a.vaiTro === "Admin" && b.vaiTro !== "Admin") return -1;
                if (a.vaiTro !== "Admin" && b.vaiTro === "Admin") return 1;
                return b.id - a.id;
            });
            setAccounts(sorted);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Không thể tải danh sách tài khoản.");
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchFiltersData = useCallback(async () => {
        try {
            const [classRes, facRes] = await Promise.all([
                apiClient.get("/api/admin/classes"),
                apiClient.get("/api/admin/faculties")
            ]);
            if (classRes.ok) {
                const classData = await classRes.json();
                setDbClasses(classData.classes || []);
            }
            if (facRes.ok) {
                const facData = await facRes.json();
                setDbFaculties(facData.faculties || []);
            }
        } catch (err) {
            console.error("Lỗi khi tải bộ lọc:", err);
        }
    }, []);

    useEffect(() => {
        fetchAccounts();
        fetchFiltersData();
    }, [fetchAccounts, fetchFiltersData]);

    useEffect(() => {
        if (firstFilterRun.current) { firstFilterRun.current = false; return; }
        setCurrentPage(1);
    }, [searchTerm, filterRole, filterClass, filterFaculty, setCurrentPage]);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage, setCurrentPage]);

    const mapFacultyName = (code) => {
        if (!code) return "";
        const upper = code.trim().toUpperCase();
        const mapper = {
            "ATTT": "An toàn thông tin",
            "CNTT": "Công nghệ thông tin",
            "DTVT": "Điện tử viễn thông",
            "KCB": "Khoa cơ bản",
            "KT": "Kinh tế"
        };
        return mapper[upper] || code;
    };

    const classOptions = dbClasses;
    const facultyOptions = dbFaculties;

    const stats = {
        total: accounts.length,
        admin: accounts.filter(a => a.vaiTro === "Admin").length,
        giangVien: accounts.filter(a => a.vaiTro === "GiangVien").length,
        sinhVien: accounts.filter(a => a.vaiTro === "SinhVien").length,
    };

    const openCreateModal = () => {
        setModalMode("create");
        setEditingAccount(null);
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (account) => {
        setModalMode("edit");
        setEditingAccount(account);
        setFormTenTK(account.tenTaiKhoan);
        setFormVaiTro(account.vaiTro);
        if (account.vaiTro === "SinhVien" && account.sinhVien) {
            setFormHoTen(account.sinhVien.hoTen || "");
            setFormMSSV(account.sinhVien.mssv || "");
            setFormLop(account.sinhVien.lop || "");
            setFormKhoaHoc(account.sinhVien.khoaHoc || "");
        } else if (account.vaiTro === "GiangVien" && account.giangVien) {
            setFormHoTen(account.giangVien.hoTen || "");
            setFormMaGV(account.giangVien.maGV || "");
            setFormKhoa(account.giangVien.khoa || "");
        }
        setShowModal(true);
    };

    const resetForm = () => {
        setFormTenTK("");
        setFormMatKhau("");
        setFormVaiTro("SinhVien");
        setFormMSSV("");
        setFormMaGV("");
        setFormHoTen("");
        setFormLop("");
        setFormKhoaHoc("");
        setFormKhoa("");
        setFormMaNganh("");
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingAccount(null);
        resetForm();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);

        try {
            if (modalMode === "create") {
                const payload = {
                    tenTaiKhoan: formTenTK,
                    matKhau: formMatKhau || "123456",
                    vaiTro: formVaiTro,
                };

                if (formVaiTro === "SinhVien") {
                    payload.sinhVien = {
                        mssv: formMSSV,
                        hoTen: formHoTen,
                        lop: formLop,
                        khoaHoc: formKhoaHoc,
                        maNganh: formMaNganh,
                    };
                } else if (formVaiTro === "GiangVien") {
                    payload.giangVien = {
                        maGV: formMaGV,
                        hoTen: formHoTen,
                        khoa: formKhoa,
                    };
                }

                const res = await apiClient.post("/api/admin/accounts", payload);
                const data = await res.json();

                if (res.ok) {
                    alert("✅ " + data.message);
                    closeModal();
                    fetchAccounts();
                } else {
                    alert("❌ " + (data.message || "Lỗi tạo tài khoản."));
                }
            } else {
                const payload = { tenTaiKhoan: formTenTK };

                if (editingAccount.vaiTro === "SinhVien") {
                    payload.sinhVien = {
                        hoTen: formHoTen,
                        lop: formLop,
                    };
                } else if (editingAccount.vaiTro === "GiangVien") {
                    payload.giangVien = {
                        hoTen: formHoTen,
                        khoa: formKhoa,
                    };
                }

                const res = await apiClient.put(`/api/admin/accounts/${editingAccount.id}`, payload);
                const data = await res.json();

                if (res.ok) {
                    alert("✅ " + data.message);
                    closeModal();
                    fetchAccounts();
                } else {
                    alert("❌ " + (data.message || "Lỗi cập nhật."));
                }
            }
        } catch (err) {
            console.error(err);
            alert("🚫 " + (err.message || "Lỗi kết nối server."));
        } finally {
            setFormLoading(false);
        }
    };

    const handleToggleStatus = async (account) => {
        if (account.vaiTro === "Admin") {
            alert("❌ Không thể khóa tài khoản Admin.");
            return;
        }
        try {
            const res = await apiClient.put(`/api/admin/accounts/${account.id}/status`, {});
            if (res.ok) {
                fetchAccounts();
            } else {
                const data = await res.json();
                alert("❌ " + (data.message || "Lỗi đổi trạng thái tài khoản."));
            }
        } catch (err) {
            console.error("Toggle status error:", err);
            alert("🚫 " + (err.message || "Lỗi kết nối."));
        }
    };

    const handleDeleteAccount = async (account) => {
        const userData = JSON.parse(localStorage.getItem("userData") || "{}");
        if (account.id === userData.id) {
            alert("❌ Bạn không thể tự xóa tài khoản của chính mình.");
            return;
        }

        if (account.tenTaiKhoan === "admin") {
            alert("❌ Không thể xóa tài khoản Admin gốc của hệ thống.");
            return;
        }

        const confirmMsg = account.vaiTro === "Admin"
            ? `Bạn có chắc chắn muốn xóa tài khoản Admin "${account.tenTaiKhoan}"?`
            : `Bạn có chắc chắn muốn xóa tài khoản "${account.tenTaiKhoan}" (${getDisplayName(account)})?`;
        
        if (!window.confirm(confirmMsg)) {
            return;
        }

        try {
            const res = await apiClient.delete(`/api/admin/accounts/${account.id}`);
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                fetchAccounts();
            } else {
                alert("❌ " + (data.message || "Lỗi xóa tài khoản."));
            }
        } catch (err) {
            console.error("Delete account error:", err);
            alert("🚫 " + (err.message || "Lỗi kết nối server."));
        }
    };

    const handleResetPasswordClick = (account) => {
        setResetTargetAccount(account);
        setResetNewPassword("123456");
        setShowResetModal(true);
    };

    const handleConfirmResetPassword = async (e) => {
        e.preventDefault();
        if (!resetTargetAccount) return;
        if (!resetNewPassword.trim()) {
            alert("Mật khẩu không được để trống.");
            return;
        }

        try {
            const res = await apiClient.put(`/api/admin/accounts/${resetTargetAccount.id}/reset-password`, {
                newPassword: resetNewPassword.trim()
            });
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                setShowResetModal(false);
                setResetTargetAccount(null);
                setResetNewPassword("");
            } else {
                alert("❌ " + (data.message || "Lỗi."));
            }
        } catch (err) {
            alert("🚫 " + (err.message || "Lỗi kết nối."));
        }
    };

    const getRoleBadgeClass = (vaiTro) => {
        switch (vaiTro) {
            case "Admin": return "badge-admin";
            case "GiangVien": return "badge-teacher";
            case "SinhVien": return "badge-student";
            default: return "";
        }
    };

    const getRoleLabel = (vaiTro) => {
        switch (vaiTro) {
            case "Admin": return "Admin";
            case "GiangVien": return "Giảng viên";
            case "SinhVien": return "Sinh viên";
            default: return vaiTro;
        }
    };

    const getDisplayName = (account) => {
        if (account.sinhVien) return account.sinhVien.hoTen;
        if (account.giangVien) return account.giangVien.hoTen;
        if (account.vaiTro === "Admin") return "Quản trị viên";
        return "-";
    };

    const getDisplayCode = (account) => {
        if (account.sinhVien) return account.sinhVien.mssv;
        if (account.giangVien) return account.giangVien.maGV;
        return "-";
    };

    const getClassOrFaculty = (account) => {
        if (account.vaiTro === "SinhVien") return account.sinhVien?.lop || "-";
        if (account.vaiTro === "GiangVien") return mapFacultyName(account.giangVien?.khoa) || "-";
        return "-";
    };

    const getPaginationRange = () => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const range = [];
        if (currentPage <= 4) {
            for (let i = 1; i <= 5; i++) {
                range.push(i);
            }
            range.push('...');
            range.push(totalPages);
        } else if (currentPage >= totalPages - 3) {
            range.push(1);
            range.push('...');
            for (let i = totalPages - 4; i <= totalPages; i++) {
                range.push(i);
            }
        } else {
            range.push(1);
            range.push('...');
            range.push(currentPage - 1);
            range.push(currentPage);
            range.push(currentPage + 1);
            range.push('...');
            range.push(totalPages);
        }

        return range;
    };

    return (
        <div className="admin-page">
            <Header
                title="Quản lý tài khoản"
                subtitle="Trang quản trị hệ thống"
            />

            <div className="admin-stats">
                <div className="stat-card stat-total">
                    <FiUsers className="stat-icon" />
                    <div>
                        <span className="stat-number">{stats.total}</span>
                        <span className="stat-label">Tổng TK</span>
                    </div>
                </div>
                <div className="stat-card stat-admin">
                    <FiUser className="stat-icon" />
                    <div>
                        <span className="stat-number">{stats.admin}</span>
                        <span className="stat-label">Admin</span>
                    </div>
                </div>
                <div className="stat-card stat-teacher">
                    <FiUser className="stat-icon" />
                    <div>
                        <span className="stat-number">{stats.giangVien}</span>
                        <span className="stat-label">Giảng viên</span>
                    </div>
                </div>
                <div className="stat-card stat-student">
                    <FiUser className="stat-icon" />
                    <div>
                        <span className="stat-number">{stats.sinhVien}</span>
                        <span className="stat-label">Sinh viên</span>
                    </div>
                </div>
            </div>


            <div className="admin-toolbar">
                <div className="toolbar-left">
                    <div className="search-box">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Tìm theo tên TK, họ tên, mã..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button className="clear-search" onClick={() => setSearchTerm("")}>
                                <FiX />
                            </button>
                        )}
                    </div>
                    <div className="filter-box">
                        <FiFilter className="filter-icon" />
                        <select value={filterRole} onChange={(e) => {
                            setFilterRole(e.target.value);
                            setFilterClass("");
                            setFilterFaculty("");
                        }}>
                            <option value="">Tất cả vai trò</option>
                            <option value="Admin">Admin</option>
                            <option value="GiangVien">Giảng viên</option>
                            <option value="SinhVien">Sinh viên</option>
                        </select>
                    </div>
                    {(!filterRole || filterRole === "SinhVien") && classOptions.length > 0 && (
                        <div className="filter-box">
                            <FiFilter className="filter-icon" />
                            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
                                <option value="">Tất cả lớp của SV</option>
                                {classOptions.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    {(!filterRole || filterRole === "GiangVien") && facultyOptions.length > 0 && (
                        <div className="filter-box">
                            <FiFilter className="filter-icon" />
                            <select value={filterFaculty} onChange={(e) => setFilterFaculty(e.target.value)}>
                                <option value="">Tất cả khoa của GV</option>
                                {facultyOptions.map(f => (
                                    <option key={f} value={f}>{mapFacultyName(f)}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
                <button className="btn-create" onClick={openCreateModal}>
                    <FiPlus /> Tạo tài khoản
                </button>
            </div>


            {error && <div className="admin-error"><FiAlertCircle className="error-icon" /> {error}</div>}


            <div className="admin-table-wrapper">
                {loading ? (
                    <p className="loading-text">Đang tải dữ liệu...</p>
                ) : (
                    <>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th className="col-id">ID</th>
                                <th className="col-username">Tên tài khoản</th>
                                <th className="col-fullname">Họ tên</th>
                                <th className="col-code">Mã SV/GV</th>
                                <th className="col-role">Vai trò</th>
                                <th className="col-class-faculty">Lớp/Khoa</th>
                                <th className="col-status">Trạng thái</th>
                                <th className="col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentItems.length > 0 ? (
                                currentItems.map((acc) => (
                                    <tr key={acc.id} className={acc.trangThai === "BiKhoa" ? "row-locked" : ""}>
                                        <td className="col-id">{acc.id}</td>
                                        <td className="col-username td-username">{acc.tenTaiKhoan}</td>
                                        <td className="col-fullname">{getDisplayName(acc)}</td>
                                        <td className="col-code">{getDisplayCode(acc)}</td>
                                        <td className="col-role">
                                            <span className={`role-badge ${getRoleBadgeClass(acc.vaiTro)}`}>
                                                {getRoleLabel(acc.vaiTro)}
                                            </span>
                                        </td>
                                        <td className="col-class-faculty">{getClassOrFaculty(acc)}</td>
                                        <td className="col-status">
                                            <span className={`status-badge ${acc.trangThai === "HoatDong" ? "status-active" : "status-locked"}`}>
                                                {acc.trangThai === "HoatDong" ? "Hoạt động" : "Bị khóa"}
                                            </span>
                                        </td>
                                        <td className="col-actions">
                                            <div className="td-actions-wrapper">
                                                <button
                                                    className="action-btn btn-action-edit"
                                                    onClick={() => openEditModal(acc)}
                                                    title="Sửa"
                                                >
                                                    <FiEdit2 />
                                                </button>
                                                <button
                                                    className={`action-btn ${acc.trangThai === "HoatDong" ? "btn-action-lock" : "btn-action-unlock"}`}
                                                    onClick={() => handleToggleStatus(acc)}
                                                    title={acc.vaiTro === "Admin" ? "Không thể khóa tài khoản Admin" : (acc.trangThai === "HoatDong" ? "Khóa" : "Mở khóa")}
                                                    disabled={acc.vaiTro === "Admin"}
                                                    style={acc.vaiTro === "Admin" ? { opacity: 0.4, cursor: "not-allowed" } : {}}
                                                >
                                                    {acc.trangThai === "HoatDong" ? <FiLock /> : <FiUnlock />}
                                                </button>
                                                <button
                                                    className="action-btn btn-action-reset"
                                                    onClick={() => handleResetPasswordClick(acc)}
                                                    title="Reset mật khẩu"
                                                >
                                                    <FiKey />
                                                </button>
                                                <button
                                                    className="action-btn btn-action-delete"
                                                    onClick={() => handleDeleteAccount(acc)}
                                                    title={acc.id === JSON.parse(localStorage.getItem("userData") || "{}").id ? "Không thể xóa chính mình" : (acc.tenTaiKhoan === "admin" ? "Không thể xóa Admin gốc" : "Xóa tài khoản")}
                                                    disabled={acc.id === JSON.parse(localStorage.getItem("userData") || "{}").id || acc.tenTaiKhoan === "admin"}
                                                    style={acc.id === JSON.parse(localStorage.getItem("userData") || "{}").id || acc.tenTaiKhoan === "admin" ? { opacity: 0.4, cursor: "not-allowed" } : {}}
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="no-data">
                                        {searchTerm || filterRole || filterClass || filterFaculty
                                            ? "Không tìm thấy tài khoản phù hợp."
                                            : "Chưa có tài khoản nào."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {filteredAccounts.length > 0 && totalPages > 1 && (
                        <div className="admin-pagination">
                            <span className="pagination-info">
                                Hiển thị {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredAccounts.length)} trong tổng số {filteredAccounts.length} tài khoản
                            </span>
                            <div className="pagination-buttons">
                                <button
                                    type="button"
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(1)}
                                    disabled={currentPage === 1}
                                    title="Trang đầu"
                                >
                                    <FiChevronsLeft />
                                </button>
                                <button
                                    type="button"
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    title="Trang trước"
                                >
                                    <FiChevronLeft />
                                </button>
                                {getPaginationRange().map((pageNum, idx) => {
                                    if (pageNum === '...') {
                                        return (
                                            <span key={`dots-${idx}`} className="pagination-dots">
                                                ...
                                            </span>
                                        );
                                    }
                                    return (
                                        <button
                                            key={pageNum}
                                            type="button"
                                            className={`pagination-btn ${currentPage === pageNum ? 'active' : ''}`}
                                            onClick={() => setCurrentPage(pageNum)}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    title="Trang sau"
                                >
                                    <FiChevronRight />
                                </button>
                                <button
                                    type="button"
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(totalPages)}
                                    disabled={currentPage === totalPages}
                                    title="Trang cuối"
                                >
                                    <FiChevronsRight />
                                </button>
                            </div>
                        </div>
                    )}
                    </>
                )}
            </div>


            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalMode === "create" ? "Tạo tài khoản mới" : "Sửa tài khoản"}</h2>
                            <button className="modal-close" onClick={closeModal}><FiX /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-group">
                                <label>Tên tài khoản <span className="required">*</span></label>
                                <input
                                    type="text"
                                    value={formTenTK}
                                    onChange={(e) => setFormTenTK(e.target.value)}
                                    required
                                    disabled={modalMode === "edit"}
                                    placeholder="Nhập tên tài khoản..."
                                />
                            </div>

                            {modalMode === "create" && (
                                <>
                                    <div className="form-group">
                                        <label>Mật khẩu</label>
                                        <input
                                            type="text"
                                            value={formMatKhau}
                                            onChange={(e) => setFormMatKhau(e.target.value)}
                                            placeholder='Mặc định: 123456'
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Vai trò <span className="required">*</span></label>
                                        <select
                                            value={formVaiTro}
                                            onChange={(e) => setFormVaiTro(e.target.value)}
                                        >
                                            <option value="SinhVien">Sinh viên</option>
                                            <option value="GiangVien">Giảng viên</option>
                                            <option value="Admin">Admin</option>
                                        </select>
                                    </div>
                                </>
                            )}

    
                            {((modalMode === "create" && formVaiTro === "SinhVien") ||
                              (modalMode === "edit" && editingAccount?.vaiTro === "SinhVien")) && (
                                <div className="role-fields">
                                    <h3>Thông tin Sinh viên</h3>
                                    {modalMode === "create" && (
                                        <div className="form-group">
                                            <label>MSSV <span className="required">*</span></label>
                                            <input
                                                type="text"
                                                value={formMSSV}
                                                onChange={(e) => setFormMSSV(e.target.value)}
                                                required
                                                placeholder="VD: SV001"
                                            />
                                        </div>
                                    )}
                                    <div className="form-group">
                                        <label>Họ tên <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            value={formHoTen}
                                            onChange={(e) => setFormHoTen(e.target.value)}
                                            required
                                            placeholder="Nhập họ tên..."
                                        />
                                    </div>
                                    {modalMode === "create" ? (
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Lớp</label>
                                                <input
                                                    type="text"
                                                    value={formLop}
                                                    onChange={(e) => setFormLop(e.target.value)}
                                                    placeholder="VD: CNTT01"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Khóa học</label>
                                                <input
                                                    type="text"
                                                    value={formKhoaHoc}
                                                    onChange={(e) => setFormKhoaHoc(e.target.value)}
                                                    placeholder="VD: 2023"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="form-group">
                                            <label>Lớp</label>
                                            <input
                                                type="text"
                                                value={formLop}
                                                onChange={(e) => setFormLop(e.target.value)}
                                                placeholder="VD: CNTT01"
                                            />
                                        </div>
                                    )}
                                    {modalMode === "create" && (
                                        <div className="form-group">
                                            <label>Ngành <span className="required">*</span></label>
                                            <select
                                                value={formMaNganh}
                                                onChange={(e) => setFormMaNganh(e.target.value)}
                                                required
                                            >
                                                <option value="">-- Chọn ngành --</option>
                                                <option value="CNTT">CNTT - Công nghệ thông tin</option>
                                                <option value="ATTT">ATTT - An toàn thông tin</option>
                                                <option value="DTVT">DTVT - Điện tử viễn thông</option>
                                                <option value="KT">KT - Kỹ thuật</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                            )}

      
                            {((modalMode === "create" && formVaiTro === "GiangVien") ||
                              (modalMode === "edit" && editingAccount?.vaiTro === "GiangVien")) && (
                                <div className="role-fields">
                                    <h3>Thông tin Giảng viên</h3>
                                    {modalMode === "create" && (
                                        <div className="form-group">
                                            <label>Mã GV <span className="required">*</span></label>
                                            <input
                                                type="text"
                                                value={formMaGV}
                                                onChange={(e) => setFormMaGV(e.target.value)}
                                                required
                                                placeholder="VD: GV001"
                                            />
                                        </div>
                                    )}
                                    <div className="form-group">
                                        <label>Họ tên <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            value={formHoTen}
                                            onChange={(e) => setFormHoTen(e.target.value)}
                                            required
                                            placeholder="Nhập họ tên..."
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Khoa</label>
                                        <input
                                            type="text"
                                            value={formKhoa}
                                            onChange={(e) => setFormKhoa(e.target.value)}
                                            placeholder="VD: Công nghệ thông tin"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={closeModal}>
                                    Hủy
                                </button>
                                <button type="submit" className="btn-submit" disabled={formLoading}>
                                    {formLoading
                                        ? "Đang xử lý..."
                                        : modalMode === "create"
                                            ? "Tạo tài khoản"
                                            : "Lưu thay đổi"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showResetModal && resetTargetAccount && (
                <div className="modal-overlay" onClick={() => { setShowResetModal(false); setResetTargetAccount(null); }}>
                    <div className="modal-content modal-reset-width" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Đặt lại mật khẩu</h2>
                            <button className="modal-close" onClick={() => { setShowResetModal(false); setResetTargetAccount(null); }}><FiX /></button>
                        </div>
                        <form onSubmit={handleConfirmResetPassword} className="modal-form">
                            <p className="reset-account-info">Tài khoản: <b>{resetTargetAccount.tenTaiKhoan}</b></p>
                            <div className="form-group">
                                <label>Mật khẩu mới <span className="required">*</span></label>
                                <input
                                    type="text"
                                    value={resetNewPassword}
                                    onChange={e => setResetNewPassword(e.target.value)}
                                    placeholder="Nhập mật khẩu mới..."
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => { setShowResetModal(false); setResetTargetAccount(null); }}>Hủy</button>
                                <button type="submit" className="btn-submit">Xác nhận</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
