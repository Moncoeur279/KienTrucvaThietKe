import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCalendar } from "react-icons/fi";
import "../styles/AdminPage.css";

export default function DotDangKyPage() {
    const [dots, setDots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDot, setEditingDot] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    const [formHocKy, setFormHocKy] = useState("");
    const [formNamHoc, setFormNamHoc] = useState("");
    const [formNgayBD, setFormNgayBD] = useState("");
    const [formNgayKT, setFormNgayKT] = useState("");
    const [formSoTC, setFormSoTC] = useState("25");

    const fetchDots = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/dangkyhoc/dot");
            const data = await res.json();
            setDots(data.dots || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchDots(); }, [fetchDots]);

    const resetForm = () => {
        setFormHocKy(""); setFormNamHoc(""); setFormNgayBD("");
        setFormNgayKT(""); setFormSoTC("25"); setEditingDot(null);
    };

    const openCreate = () => { resetForm(); setShowModal(true); };

    const openEdit = (dot) => {
        setEditingDot(dot);
        setFormHocKy(dot.hocKy?.toString() || "");
        setFormNamHoc(dot.namHoc || "");
        setFormNgayBD(dot.ngayBatDau ? dot.ngayBatDau.substring(0, 10) : "");
        setFormNgayKT(dot.ngayKetThuc ? dot.ngayKetThuc.substring(0, 10) : "");
        setFormSoTC(dot.soTinChiToiDa?.toString() || "25");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            const payload = {
                hocKy: parseInt(formHocKy),
                namHoc: formNamHoc,
                ngayBatDau: formNgayBD,
                ngayKetThuc: formNgayKT,
                soTinChiToiDa: parseInt(formSoTC) || 25,
            };
            let res;
            if (editingDot) {
                res = await apiClient.put(`/api/dangkyhoc/dot/${editingDot.id}`, payload);
            } else {
                res = await apiClient.post("/api/dangkyhoc/dot", payload);
            }
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + (data.message || "Thành công."));
                setShowModal(false); resetForm(); fetchDots();
            } else {
                alert("❌ " + (data.message || "Lỗi."));
            }
        } catch (err) { alert("🚫 " + (err.message || "Lỗi.")); }
        finally { setFormLoading(false); }
    };

    const handleDelete = async (dot) => {
        if (!window.confirm(`Xóa đợt ĐK HK${dot.hocKy} - ${dot.namHoc}?`)) return;
        try {
            const res = await apiClient.delete(`/api/dangkyhoc/dot/${dot.id}`);
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); fetchDots(); }
            else { alert("❌ " + (data.message || "Lỗi.")); }
        } catch (err) { alert("🚫 Lỗi."); }
    };

    const isActive = (dot) => {
        const now = new Date();
        return new Date(dot.ngayBatDau) <= now && now <= new Date(dot.ngayKetThuc);
    };

    const formatDate = (d) => d ? new Date(d).toLocaleDateString("vi-VN") : "-";

    return (
        <div className="admin-page">
            <Header title="Quản lý đợt đăng ký" subtitle="Trang quản trị hệ thống" />

            <div className="admin-toolbar">
                <div className="toolbar-left">
                    <FiCalendar style={{ fontSize: 18, color: "#667eea" }} />
                    <span style={{ fontWeight: 600 }}>Tổng: {dots.length} đợt</span>
                </div>
                <button className="btn-create" onClick={openCreate}>
                    <FiPlus /> Tạo đợt ĐK
                </button>
            </div>

            <div className="admin-table-wrapper">
                {loading ? <p className="loading-text">Đang tải...</p> : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Học kỳ</th>
                                <th>Năm học</th>
                                <th>Ngày bắt đầu</th>
                                <th>Ngày kết thúc</th>
                                <th>TC tối đa</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dots.length > 0 ? dots.map(dot => (
                                <tr key={dot.id}>
                                    <td>{dot.id}</td>
                                    <td><b>HK{dot.hocKy}</b></td>
                                    <td>{dot.namHoc}</td>
                                    <td>{formatDate(dot.ngayBatDau)}</td>
                                    <td>{formatDate(dot.ngayKetThuc)}</td>
                                    <td>{dot.soTinChiToiDa || "-"}</td>
                                    <td>
                                        <span className={`status-badge ${isActive(dot) ? "status-active" : "status-locked"}`}>
                                            {isActive(dot) ? "Đang mở" : "Đã đóng"}
                                        </span>
                                    </td>
                                    <td className="td-actions">
                                        <button className="action-btn btn-action-edit" onClick={() => openEdit(dot)} title="Sửa">
                                            <FiEdit2 />
                                        </button>
                                        <button className="action-btn btn-action-lock" onClick={() => handleDelete(dot)} title="Xóa">
                                            <FiTrash2 />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="8" className="no-data">Chưa có đợt đăng ký nào.</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingDot ? "Sửa đợt đăng ký" : "Tạo đợt đăng ký mới"}</h2>
                            <button className="modal-close" onClick={() => { setShowModal(false); resetForm(); }}><FiX /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Học kỳ <span className="required">*</span></label>
                                    <select value={formHocKy} onChange={e => setFormHocKy(e.target.value)} required>
                                        <option value="">-- Chọn --</option>
                                        <option value="1">Học kỳ 1</option>
                                        <option value="2">Học kỳ 2</option>
                                        <option value="3">Học kỳ hè</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Năm học <span className="required">*</span></label>
                                    <input type="text" value={formNamHoc} onChange={e => setFormNamHoc(e.target.value)} required placeholder="VD: 2025-2026" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Ngày bắt đầu <span className="required">*</span></label>
                                    <input type="date" value={formNgayBD} onChange={e => setFormNgayBD(e.target.value)} required />
                                </div>
                                <div className="form-group">
                                    <label>Ngày kết thúc <span className="required">*</span></label>
                                    <input type="date" value={formNgayKT} onChange={e => setFormNgayKT(e.target.value)} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Số tín chỉ tối đa</label>
                                <input type="number" value={formSoTC} onChange={e => setFormSoTC(e.target.value)} placeholder="25" />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Hủy</button>
                                <button type="submit" className="btn-submit" disabled={formLoading}>
                                    {formLoading ? "Đang xử lý..." : editingDot ? "Lưu" : "Tạo đợt ĐK"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
