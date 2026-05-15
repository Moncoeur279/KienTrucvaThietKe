import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import {
    FiPlus, FiEdit2, FiLock, FiUnlock, FiKey,
    FiSearch, FiFilter, FiX, FiUser, FiUsers
} from "react-icons/fi";
import "../styles/AdminPage.css";

export default function AdminPage() {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [filterRole, setFilterRole] = useState("");

    // Modal
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
    const [editingAccount, setEditingAccount] = useState(null);

    // Form fields
    const [formTenTK, setFormTenTK] = useState("");
    const [formMatKhau, setFormMatKhau] = useState("");
    const [formVaiTro, setFormVaiTro] = useState("SinhVien");
    const [formMSSV, setFormMSSV] = useState("");
    const [formMaGV, setFormMaGV] = useState("");
    const [formHoTen, setFormHoTen] = useState("");
    const [formLop, setFormLop] = useState("");
    const [formKhoaHoc, setFormKhoaHoc] = useState("");
    const [formKhoa, setFormKhoa] = useState("");
    const [formLoading, setFormLoading] = useState(false);

    const fetchAccounts = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/admin/accounts");
            const data = await res.json();
            setAccounts(data.accounts || []);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Không thể tải danh sách tài khoản.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAccounts();
    }, [fetchAccounts]);

    // Filter logic
    const filteredAccounts = accounts.filter((acc) => {
        const matchSearch =
            acc.tenTaiKhoan.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.sinhVien?.hoTen || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.giangVien?.hoTen || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.sinhVien?.mssv || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (acc.giangVien?.maGV || "").toLowerCase().includes(searchTerm.toLowerCase());

        const matchRole = !filterRole || acc.vaiTro === filterRole;

        return matchSearch && matchRole;
    });

    // Stats
    const stats = {
        total: accounts.length,
        admin: accounts.filter(a => a.vaiTro === "Admin").length,
        giangVien: accounts.filter(a => a.vaiTro === "GiangVien").length,
        sinhVien: accounts.filter(a => a.vaiTro === "SinhVien").length,
    };

    // Open create modal
    const openCreateModal = () => {
        setModalMode("create");
        setEditingAccount(null);
        resetForm();
        setShowModal(true);
    };

    // Open edit modal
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
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingAccount(null);
        resetForm();
    };

    // Handle create/edit submit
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
                // Edit mode
                const payload = { tenTaiKhoan: formTenTK };

                if (editingAccount.vaiTro === "SinhVien") {
                    payload.sinhVien = {
                        hoTen: formHoTen,
                        lop: formLop,
                        khoaHoc: formKhoaHoc,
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

    // Toggle lock/unlock
    const handleToggleStatus = async (account) => {
        try {
            const res = await apiClient.put(`/api/admin/accounts/${account.id}/status`, {});
            if (res.ok) {
                fetchAccounts();
            }
        } catch (err) {
            console.error("Toggle status error:", err);
        }
    };

    // Reset password
    const handleResetPassword = async (account) => {
        if (!window.confirm(`Reset mật khẩu tài khoản "${account.tenTaiKhoan}" về "123456"?`)) return;

        try {
            const res = await apiClient.put(`/api/admin/accounts/${account.id}/reset-password`, {});
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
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

    return (
        <div className="admin-page">
            <Header
                title="Quản lý tài khoản"
                subtitle="Trang quản trị hệ thống"
            />

            {/* Stats cards */}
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

            {/* Toolbar */}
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
                        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                            <option value="">Tất cả vai trò</option>
                            <option value="Admin">Admin</option>
                            <option value="GiangVien">Giảng viên</option>
                            <option value="SinhVien">Sinh viên</option>
                        </select>
                    </div>
                </div>
                <button className="btn-create" onClick={openCreateModal}>
                    <FiPlus /> Tạo tài khoản
                </button>
            </div>

            {/* Error */}
            {error && <div className="admin-error">⚠️ {error}</div>}

            {/* Table */}
            <div className="admin-table-wrapper">
                {loading ? (
                    <p className="loading-text">Đang tải dữ liệu...</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Tên tài khoản</th>
                                <th>Họ tên</th>
                                <th>Mã SV/GV</th>
                                <th>Vai trò</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAccounts.length > 0 ? (
                                filteredAccounts.map((acc) => (
                                    <tr key={acc.id} className={acc.trangThai === "BiKhoa" ? "row-locked" : ""}>
                                        <td>{acc.id}</td>
                                        <td className="td-username">{acc.tenTaiKhoan}</td>
                                        <td>{getDisplayName(acc)}</td>
                                        <td>{getDisplayCode(acc)}</td>
                                        <td>
                                            <span className={`role-badge ${getRoleBadgeClass(acc.vaiTro)}`}>
                                                {getRoleLabel(acc.vaiTro)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${acc.trangThai === "HoatDong" ? "status-active" : "status-locked"}`}>
                                                {acc.trangThai === "HoatDong" ? "Hoạt động" : "Bị khóa"}
                                            </span>
                                        </td>
                                        <td className="td-actions">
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
                                                title={acc.trangThai === "HoatDong" ? "Khóa" : "Mở khóa"}
                                            >
                                                {acc.trangThai === "HoatDong" ? <FiLock /> : <FiUnlock />}
                                            </button>
                                            <button
                                                className="action-btn btn-action-reset"
                                                onClick={() => handleResetPassword(acc)}
                                                title="Reset mật khẩu"
                                            >
                                                <FiKey />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="no-data">
                                        {searchTerm || filterRole
                                            ? "Không tìm thấy tài khoản phù hợp."
                                            : "Chưa có tài khoản nào."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal Create/Edit */}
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

                            {/* Fields cho SinhVien */}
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
                                                placeholder="VD: 2023-2027"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Fields cho GiangVien */}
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
        </div>
    );
}
