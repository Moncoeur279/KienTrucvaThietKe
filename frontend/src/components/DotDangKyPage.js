import React, { useState, useEffect, useCallback, useRef } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import usePagePersist from "../hooks/usePagePersist";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCalendar, FiFilter, FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";
import "../styles/AdminPage.css";

const toDMY = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
};

const toYMD = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split("/");
    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
};

const isValidDMY = (dateStr) => {
    const regex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
    if (!regex.test(dateStr)) return false;
    const [, d, m, y] = dateStr.match(regex).map(Number);
    const date = new Date(y, m - 1, d);
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

export default function DotDangKyPage() {
    const [dots, setDots] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const ngayBDRef = useRef(null);
    const ngayKTRef = useRef(null);
    const [editingDot, setEditingDot] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    const [filterNamHoc, setFilterNamHoc] = useState("");
    const [filterKhoaHoc, setFilterKhoaHoc] = useState("");

    const [formHocKy, setFormHocKy] = useState("");
    const [formNamHoc, setFormNamHoc] = useState("");
    const [formKhoaHoc, setFormKhoaHoc] = useState("");
    const [formNgayBD, setFormNgayBD] = useState("");
    const [formNgayKT, setFormNgayKT] = useState("");
    const [formSoTC, setFormSoTC] = useState("25");

    const itemsPerPage = 10;
    const { currentPage, setCurrentPage } = usePagePersist("adminDotDangKy", !loading);
    const firstFilterRun = useRef(true);

    const filteredDots = dots.filter(dot => {
        if (filterNamHoc && dot.namHoc !== filterNamHoc) return false;
        if (filterKhoaHoc && dot.khoaHoc !== filterKhoaHoc) return false;
        return true;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredDots.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredDots.length / itemsPerPage);

    const fetchDots = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/dangkyhoc/dot");
            const data = await res.json();
            const sorted = (data.dots || []).sort((a, b) => {
                const dateA = new Date(a.ngayBatDau);
                const dateB = new Date(b.ngayBatDau);
                return dateB.getTime() - dateA.getTime() || b.id - a.id;
            });
            setDots(sorted);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    const fetchCohorts = useCallback(async () => {
        try {
            const res = await apiClient.get("/api/dangkyhoc/cohorts");
            if (res.ok) {
                const data = await res.json();
                setCohorts(data.cohorts || []);
            }
        } catch (err) { console.error(err); }
    }, []);

    useEffect(() => { fetchDots(); fetchCohorts(); }, [fetchDots, fetchCohorts]);

    useEffect(() => {
        if (firstFilterRun.current) { firstFilterRun.current = false; return; }
        setCurrentPage(1);
    }, [filterNamHoc, filterKhoaHoc, setCurrentPage]);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage, setCurrentPage]);

    const resetForm = () => {
        setFormHocKy(""); setFormNamHoc(""); setFormKhoaHoc(""); setFormNgayBD("");
        setFormNgayKT(""); setFormSoTC("25"); setEditingDot(null);
    };

    const openCreate = () => { resetForm(); setShowModal(true); };

    const openEdit = (dot) => {
        setEditingDot(dot);
        setFormHocKy(dot.hocKy?.toString() || "");
        setFormNamHoc(dot.namHoc || "");
        setFormKhoaHoc(dot.khoaHoc || "");
        setFormNgayBD(dot.ngayBatDau ? toDMY(dot.ngayBatDau.substring(0, 10)) : "");
        setFormNgayKT(dot.ngayKetThuc ? toDMY(dot.ngayKetThuc.substring(0, 10)) : "");
        setFormSoTC(dot.soTinChiToiDa?.toString() || "25");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isValidDMY(formNgayBD) || !isValidDMY(formNgayKT)) {
            alert("❌ Định dạng ngày bắt đầu hoặc ngày kết thúc không hợp lệ. Vui lòng nhập định dạng dd/mm/yyyy (ví dụ: 24/05/2026).");
            return;
        }
        const dateBD = toYMD(formNgayBD);
        const dateKT = toYMD(formNgayKT);
        if (new Date(dateBD) >= new Date(dateKT)) {
            alert("❌ Ngày bắt đầu phải trước ngày kết thúc.");
            return;
        }

        const [y1, y2] = formNamHoc.split("-").map(Number);
        const startYear = new Date(dateBD).getFullYear();
        const endYear = new Date(dateKT).getFullYear();
        if (startYear !== y1 && startYear !== y2) {
            alert(`❌ Năm của ngày bắt đầu (${startYear}) không khớp với năm học đã chọn (${formNamHoc}). Phải là năm ${y1} hoặc ${y2}.`);
            return;
        }
        if (endYear !== y1 && endYear !== y2) {
            alert(`❌ Năm của ngày kết thúc (${endYear}) không khớp với năm học đã chọn (${formNamHoc}). Phải là năm ${y1} hoặc ${y2}.`);
            return;
        }

        setFormLoading(true);
        try {
            const payload = {
                hocKy: parseInt(formHocKy),
                namHoc: formNamHoc,
                khoaHoc: formKhoaHoc,
                ngayBatDau: dateBD,
                ngayKetThuc: dateKT,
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

    const getStatus = (dot) => {
        const now = new Date();
        const start = new Date(dot.ngayBatDau);
        const end = new Date(dot.ngayKetThuc);
        if (now < start) return { label: "Chờ mở", className: "status-upcoming" };
        if (now >= start && now <= end) return { label: "Đang mở", className: "status-active" };
        return { label: "Đã đóng", className: "status-locked" };
    };

    const formatDate = (d) => d ? new Date(d).toLocaleDateString("vi-VN") : "-";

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
            <Header title="Quản lý đợt đăng ký" subtitle="Trang quản trị hệ thống" />

            <div className="admin-toolbar">
                <div className="toolbar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiCalendar style={{ fontSize: 18, color: "#667eea" }} />
                        <span style={{ fontWeight: 600 }}>Tổng: {filteredDots.length} đợt</span>
                    </div>

                    <div className="filter-box">
                        <FiFilter className="filter-icon" />
                        <select value={filterNamHoc} onChange={e => setFilterNamHoc(e.target.value)}>
                            <option value="">-- Tất cả năm học --</option>
                            {Array.from(new Set(dots.map(d => d.namHoc).filter(Boolean)))
                                .sort()
                                .reverse()
                                .map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))
                            }
                        </select>
                    </div>

                    <div className="filter-box">
                        <FiFilter className="filter-icon" />
                        <select value={filterKhoaHoc} onChange={e => setFilterKhoaHoc(e.target.value)}>
                            <option value="">-- Tất cả khóa --</option>
                            {cohorts.map(c => (
                                <option key={c} value={c}>Khóa {c}</option>
                            ))}
                            {(() => {
                                const currentYear = new Date().getFullYear();
                                const oldCohortVal = `Trước ${currentYear - 4}`;
                                return (
                                    <option value={oldCohortVal}>Khóa cũ (Trước {currentYear - 4})</option>
                                );
                            })()}
                        </select>
                    </div>
                </div>
                <button className="btn-create" onClick={openCreate}>
                    <FiPlus /> Tạo đợt ĐK
                </button>
            </div>

            <div className="admin-table-wrapper" style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.15s' }}>
                {loading && dots.length === 0 ? <p className="loading-text">Đang tải...</p> : (
                    <>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th className="col-id">Học kỳ</th>
                                    <th className="col-academic-year">Năm học</th>
                                    <th className="col-cohort">Khóa học</th>
                                    <th className="col-fullname">Ngày bắt đầu</th>
                                    <th className="col-fullname">Ngày kết thúc</th>
                                    <th className="col-id">TC tối đa</th>
                                    <th className="col-status">Trạng thái</th>
                                    <th className="col-actions">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.length > 0 ? currentItems.map(dot => (
                                    <tr key={dot.id}>
                                        <td className="col-id">HK{dot.hocKy}</td>
                                        <td className="col-academic-year">{dot.namHoc}</td>
                                        <td className="col-cohort">{dot.khoaHoc || "-"}</td>
                                        <td className="col-fullname">{formatDate(dot.ngayBatDau)}</td>
                                        <td className="col-fullname">{formatDate(dot.ngayKetThuc)}</td>
                                        <td className="col-id">{dot.soTinChiToiDa || "-"}</td>
                                        <td className="col-status">
                                            {(() => {
                                                const status = getStatus(dot);
                                                return (
                                                    <span className={`status-badge ${status.className}`}>
                                                        {status.label}
                                                    </span>
                                                );
                                            })()}
                                        </td>
                                        <td className="col-actions">
                                            <div className="td-actions-wrapper">
                                                <button className="action-btn btn-action-edit" onClick={() => openEdit(dot)} title="Sửa">
                                                    <FiEdit2 />
                                                </button>
                                                <button className="action-btn btn-action-delete" onClick={() => handleDelete(dot)} title="Xóa">
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="8" className="no-data">Không tìm thấy đợt đăng ký phù hợp.</td></tr>
                                )}
                            </tbody>
                        </table>

                        {filteredDots.length > 0 && totalPages > 1 && (
                            <div className="admin-pagination">
                                <span className="pagination-info">
                                    Hiển thị {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredDots.length)} trong tổng số {filteredDots.length} đợt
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
                                    <select value={formNamHoc} onChange={e => setFormNamHoc(e.target.value)} required>
                                        <option value="">-- Chọn năm học --</option>
                                        {(() => {
                                            const currentYear = new Date().getFullYear();
                                            const years = [
                                                `${currentYear - 1}-${currentYear}`,
                                                `${currentYear}-${currentYear + 1}`,
                                                `${currentYear + 1}-${currentYear + 2}`,
                                                `${currentYear + 2}-${currentYear + 3}`
                                            ];
                                            return years.map(y => (
                                                <option key={y} value={y}>{y}</option>
                                            ));
                                        })()}
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Ngày bắt đầu (dd/mm/yyyy) <span className="required">*</span></label>
                                    <div className="custom-date-picker">
                                        <input type="text" value={formNgayBD} onChange={e => setFormNgayBD(e.target.value)} required placeholder="VD: 24/05/2026" />
                                        <button type="button" className="date-picker-trigger" onClick={() => ngayBDRef.current && ngayBDRef.current.showPicker()}>
                                            <FiCalendar />
                                        </button>
                                        <input
                                            type="date"
                                            ref={ngayBDRef}
                                            style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
                                            onChange={e => {
                                                if (e.target.value) {
                                                    setFormNgayBD(toDMY(e.target.value));
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Ngày kết thúc (dd/mm/yyyy) <span className="required">*</span></label>
                                    <div className="custom-date-picker">
                                        <input type="text" value={formNgayKT} onChange={e => setFormNgayKT(e.target.value)} required placeholder="VD: 30/05/2026" />
                                        <button type="button" className="date-picker-trigger" onClick={() => ngayKTRef.current && ngayKTRef.current.showPicker()}>
                                            <FiCalendar />
                                        </button>
                                        <input
                                            type="date"
                                            ref={ngayKTRef}
                                            style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
                                            onChange={e => {
                                                if (e.target.value) {
                                                    setFormNgayKT(toDMY(e.target.value));
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Khóa tuyển sinh <span className="required">*</span></label>
                                    <select value={formKhoaHoc} onChange={e => setFormKhoaHoc(e.target.value)} required>
                                        <option value="">-- Chọn khóa --</option>
                                        {cohorts.map(c => (
                                            <option key={c} value={c.toString()}>Khóa {c}</option>
                                        ))}
                                        {(() => {
                                            const currentYear = new Date().getFullYear();
                                            const oldCohortVal = `Trước ${currentYear - 4}`;
                                            return (
                                                <option value={oldCohortVal}>Khóa cũ (Trước {currentYear - 4})</option>
                                            );
                                        })()}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Số tín chỉ tối đa</label>
                                    <input type="number" value={formSoTC} onChange={e => setFormSoTC(e.target.value)} placeholder="25" />
                                </div>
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
