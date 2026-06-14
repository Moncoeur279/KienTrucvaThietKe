import React, { useState, useEffect, useCallback, useRef } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import usePagePersist from "../hooks/usePagePersist";
import { FiPlus, FiEdit2, FiX, FiSearch, FiLink, FiTrash2, FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";
import "../styles/AdminPage.css";

export default function MonHocPage() {
    const [monHocs, setMonHocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingMH, setEditingMH] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    const [fMaMH, setFMaMH] = useState("");
    const [fTenMH, setFTenMH] = useState("");
    const [fSoTC, setFSoTC] = useState("");
    const [fCC, setFCC] = useState("");
    const [fGK, setFGK] = useState("");
    const [fCK, setFCK] = useState("");

    const [showTQModal, setShowTQModal] = useState(false);
    const [tqTarget, setTqTarget] = useState(null);
    const [tqMaMH, setTqMaMH] = useState("");

    const itemsPerPage = 10;
    const { currentPage, setCurrentPage } = usePagePersist("adminMonHoc", !loading);
    const firstFilterRun = useRef(true);

    const filtered = monHocs.filter(m =>
        m.maMH.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.tenMH.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/admin/monhoc");
            const data = await res.json();
            setMonHocs(data.monHocs || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    useEffect(() => {
        if (firstFilterRun.current) { firstFilterRun.current = false; return; }
        setCurrentPage(1);
    }, [searchTerm, setCurrentPage]);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage, setCurrentPage]);

    const resetForm = () => { setFMaMH(""); setFTenMH(""); setFSoTC(""); setFCC(""); setFGK(""); setFCK(""); setEditingMH(null); };

    const openCreate = () => { resetForm(); setShowModal(true); };
    const openEdit = (mh) => {
        setEditingMH(mh); setFMaMH(mh.maMH); setFTenMH(mh.tenMH);
        setFSoTC(mh.soTinChi?.toString() || "");
        setFCC(mh.tyLeCC?.toString() || ""); setFGK(mh.tyLeGK?.toString() || ""); setFCK(mh.tyLeCK?.toString() || "");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); setFormLoading(true);
        try {
            const payload = {
                maMH: fMaMH, tenMH: fTenMH, soTinChi: parseInt(fSoTC) || 0,
                tyLeCC: parseFloat(fCC) || 0, tyLeGK: parseFloat(fGK) || 0, tyLeCK: parseFloat(fCK) || 0,
            };
            let res;
            if (editingMH) res = await apiClient.put(`/api/admin/monhoc/${editingMH.maMH}`, payload);
            else res = await apiClient.post("/api/admin/monhoc", payload);
            const data = await res.json();
            if (res.ok) { alert("✅ " + (data.message || "Thành công.")); setShowModal(false); resetForm(); fetchData(); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
        finally { setFormLoading(false); }
    };

    const openTQModal = (mh) => { setTqTarget(mh); setTqMaMH(""); setShowTQModal(true); };

    const handleAddTQ = async () => {
        if (!tqMaMH.trim()) return;
        try {
            const res = await apiClient.post(`/api/admin/monhoc/${tqTarget.maMH}/tienquyet`, { maMHTienQuyet: tqMaMH.trim() });
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); setShowTQModal(false); fetchData(); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
    };

    const handleRemoveTQ = async (maMH, maMHTQ) => {
        if (!window.confirm(`Xóa môn tiên quyết "${maMHTQ}"?`)) return;
        try {
            const res = await apiClient.delete(`/api/admin/monhoc/${maMH}/tienquyet/${maMHTQ}`);
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); fetchData(); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
    };

    const handleDeleteMH = async (maMH) => {
        if (!window.confirm(`Bạn có chắc chắn muốn xóa môn học "${maMH}" không?`)) return;
        try {
            const res = await apiClient.delete(`/api/admin/monhoc/${maMH}`);
            const data = await res.json();
            if (res.ok) { alert("✅ " + (data.message || "Xóa môn học thành công.")); fetchData(); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
    };

    const pctLabel = (v) => v != null ? `${Math.round(v * 100)}%` : "-";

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
            <Header title="Quản lý Môn học" subtitle="Trang quản trị hệ thống" />
            <div className="admin-toolbar">
                <div className="toolbar-left">
                    <div className="search-box">
                        <FiSearch className="search-icon" />
                        <input placeholder="Tìm mã MH, tên..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>
                <button className="btn-create" onClick={openCreate}><FiPlus /> Tạo môn học</button>
            </div>

            <div className="admin-table-wrapper" style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.15s' }}>
                {loading && monHocs.length === 0 ? <p className="loading-text">Đang tải...</p> : (
                    <>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th className="col-subject-code">Mã MH</th>
                                    <th className="col-subject-name">Tên môn học</th>
                                    <th className="col-id">TC</th>
                                    <th className="col-pct">CC</th>
                                    <th className="col-pct">GK</th>
                                    <th className="col-pct">CK</th>
                                    <th className="col-prereq">Môn tiên quyết</th>
                                    <th className="col-actions">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.length > 0 ? currentItems.map(m => (
                                    <tr key={m.maMH}>
                                        <td className="col-subject-code td-username">{m.maMH}</td>
                                        <td className="col-subject-name">{m.tenMH}</td>
                                        <td className="col-id">{m.soTinChi}</td>
                                        <td className="col-pct">{pctLabel(m.tyLeCC)}</td>
                                        <td className="col-pct">{pctLabel(m.tyLeGK)}</td>
                                        <td className="col-pct">{pctLabel(m.tyLeCK)}</td>
                                        <td className="col-prereq">
                                            {(m.monTienQuyet || []).map(tq => (
                                                <span key={tq.maMH} className="role-badge badge-student" style={{ marginRight: 4, cursor: "pointer" }}
                                                      onClick={() => handleRemoveTQ(m.maMH, tq.maMH)} title="Click để xóa">
                                                    {tq.maMH} ✕
                                                </span>
                                            ))}
                                            {(m.monTienQuyet || []).length === 0 && <span style={{ color: "#999" }}>—</span>}
                                        </td>
                                        <td className="col-actions">
                                            <div className="td-actions-wrapper">
                                                <button className="action-btn btn-action-edit" onClick={() => openEdit(m)} title="Sửa"><FiEdit2 /></button>
                                                <button className="action-btn btn-action-reset" onClick={() => openTQModal(m)} title="Gán tiên quyết"><FiLink /></button>
                                                <button className="action-btn btn-action-delete" onClick={() => handleDeleteMH(m.maMH)} title="Xóa"><FiTrash2 /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="8" className="no-data">Không tìm thấy môn học.</td></tr>
                                )}
                            </tbody>
                        </table>

                        {filtered.length > 0 && totalPages > 1 && (
                            <div className="admin-pagination">
                                <span className="pagination-info">
                                    Hiển thị {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filtered.length)} trong tổng số {filtered.length} môn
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

            {/* Modal tạo/sửa */}
            {showModal && (
                <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingMH ? "Sửa môn học" : "Tạo môn học mới"}</h2>
                            <button className="modal-close" onClick={() => { setShowModal(false); resetForm(); }}><FiX /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-group">
                                <label>Mã MH <span className="required">*</span></label>
                                <input value={fMaMH} onChange={e => setFMaMH(e.target.value)} required disabled={!!editingMH} placeholder="VD: IT001" />
                            </div>
                            <div className="form-group">
                                <label>Tên môn học <span className="required">*</span></label>
                                <input value={fTenMH} onChange={e => setFTenMH(e.target.value)} required placeholder="VD: Lập trình Java" />
                            </div>
                            <div className="form-group">
                                <label>Số tín chỉ <span className="required">*</span></label>
                                <input type="number" value={fSoTC} onChange={e => setFSoTC(e.target.value)} required min="1" />
                            </div>
                            <div className="role-fields">
                                <h3>Tỷ lệ điểm (dạng thập phân, VD: 0.1 = 10%)</h3>
                                <div className="form-row" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                                    <div className="form-group"><label>CC</label><input type="number" step="0.01" value={fCC} onChange={e => setFCC(e.target.value)} placeholder="0.1" /></div>
                                    <div className="form-group"><label>GK</label><input type="number" step="0.01" value={fGK} onChange={e => setFGK(e.target.value)} placeholder="0.3" /></div>
                                    <div className="form-group"><label>CK</label><input type="number" step="0.01" value={fCK} onChange={e => setFCK(e.target.value)} placeholder="0.6" /></div>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Hủy</button>
                                <button type="submit" className="btn-submit" disabled={formLoading}>{formLoading ? "Đang xử lý..." : editingMH ? "Lưu" : "Tạo"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal gán tiên quyết */}
            {showTQModal && (
                <div className="modal-overlay" onClick={() => setShowTQModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
                        <div className="modal-header">
                            <h2>Gán môn tiên quyết</h2>
                            <button className="modal-close" onClick={() => setShowTQModal(false)}><FiX /></button>
                        </div>
                        <div className="modal-form">
                            <p style={{ marginBottom: 12 }}>Môn: <b>{tqTarget?.tenMH}</b> ({tqTarget?.maMH})</p>
                            <div className="form-group">
                                <label>Mã MH tiên quyết <span className="required">*</span></label>
                                <input value={tqMaMH} onChange={e => setTqMaMH(e.target.value)} placeholder="VD: IT001" />
                            </div>
                            <div className="modal-actions">
                                <button className="btn-cancel" onClick={() => setShowTQModal(false)}>Hủy</button>
                                <button className="btn-submit" onClick={handleAddTQ}>Gán</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
