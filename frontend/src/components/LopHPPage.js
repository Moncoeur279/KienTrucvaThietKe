import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiPlus, FiEdit2, FiX, FiSearch, FiFilter } from "react-icons/fi";
import "../styles/AdminPage.css";

export default function LopHPPage() {
    const [lopHPs, setLopHPs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterHK, setFilterHK] = useState("");
    const [filterNH, setFilterNH] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingLHP, setEditingLHP] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    // Dropdown data
    const [giangViens, setGiangViens] = useState([]);
    const [monHocs, setMonHocs] = useState([]);

    // Form
    const [fMaLHP, setFMaLHP] = useState("");
    const [fMaMH, setFMaMH] = useState("");
    const [fMaGV, setFMaGV] = useState("");
    const [fHocKy, setFHocKy] = useState("");
    const [fNamHoc, setFNamHoc] = useState("");
    const [fPhong, setFPhong] = useState("");
    const [fThu, setFThu] = useState("");
    const [fTietBD, setFTietBD] = useState("");
    const [fTietKT, setFTietKT] = useState("");
    const [fSiSo, setFSiSo] = useState("50");

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filterHK) params.set("hocKy", filterHK);
            if (filterNH) params.set("namHoc", filterNH);
            const res = await apiClient.get(`/api/admin/lophp?${params}`);
            const data = await res.json();
            setLopHPs(data.lopHPs || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [filterHK, filterNH]);

    const fetchDropdowns = useCallback(async () => {
        try {
            const [gvRes, mhRes] = await Promise.all([
                apiClient.get("/api/admin/giangvien"),
                apiClient.get("/api/admin/monhoc-list"),
            ]);
            const gvData = await gvRes.json();
            const mhData = await mhRes.json();
            setGiangViens(gvData.giangViens || []);
            setMonHocs(mhData.monHocs || []);
        } catch (err) { console.error(err); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);
    useEffect(() => { fetchDropdowns(); }, [fetchDropdowns]);

    const filtered = lopHPs.filter(c =>
        (c.maLopHP || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.tenMH || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.giangVien || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    const resetForm = () => {
        setFMaLHP(""); setFMaMH(""); setFMaGV(""); setFHocKy(""); setFNamHoc("");
        setFPhong(""); setFThu(""); setFTietBD(""); setFTietKT(""); setFSiSo("50"); setEditingLHP(null);
    };

    const openCreate = () => { resetForm(); setShowModal(true); };
    const openEdit = (lhp) => {
        setEditingLHP(lhp); setFMaLHP(lhp.maLopHP); setFMaMH(lhp.maMH); setFMaGV(lhp.maGV);
        setFHocKy(lhp.hocKy?.toString() || ""); setFNamHoc(lhp.namHoc || "");
        setFPhong(lhp.phongHoc || ""); setFThu(lhp.thu?.toString() || "");
        setFTietBD(lhp.tietBatDau?.toString() || ""); setFTietKT(lhp.tietKetThuc?.toString() || "");
        setFSiSo(lhp.siSoToiDa?.toString() || "50");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); setFormLoading(true);
        try {
            const payload = {
                maLopHP: fMaLHP, maMH: fMaMH, maGV: fMaGV,
                hocKy: parseInt(fHocKy) || null, namHoc: fNamHoc || null,
                phongHoc: fPhong || null, thu: parseInt(fThu) || null,
                tietBatDau: parseInt(fTietBD) || null, tietKetThuc: parseInt(fTietKT) || null,
                siSoToiDa: parseInt(fSiSo) || 50,
            };
            let res;
            if (editingLHP) res = await apiClient.put(`/api/admin/lophp/${editingLHP.maLopHP}`, payload);
            else res = await apiClient.post("/api/admin/lophp", payload);
            const data = await res.json();
            if (res.ok) { alert("✅ " + (data.message || "Thành công.")); setShowModal(false); resetForm(); fetchData(); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
        finally { setFormLoading(false); }
    };

    const thuLabel = (t) => {
        const d = { 2: "T2", 3: "T3", 4: "T4", 5: "T5", 6: "T6", 7: "T7", 8: "CN" };
        return d[t] || "-";
    };

    // Extract unique namHoc values for filter
    const namHocOptions = [...new Set(lopHPs.map(c => c.namHoc).filter(Boolean))].sort();

    return (
        <div className="admin-page">
            <Header title="Quản lý Lớp học phần" subtitle="Trang quản trị hệ thống" />
            <div className="admin-toolbar">
                <div className="toolbar-left">
                    <div className="search-box">
                        <FiSearch className="search-icon" />
                        <input placeholder="Tìm mã lớp, tên MH, GV..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <div className="filter-box">
                        <FiFilter className="filter-icon" />
                        <select value={filterHK} onChange={e => setFilterHK(e.target.value)}>
                            <option value="">Tất cả HK</option>
                            <option value="1">HK1</option>
                            <option value="2">HK2</option>
                            <option value="3">HK Hè</option>
                        </select>
                    </div>
                    <div className="filter-box">
                        <FiFilter className="filter-icon" />
                        <select value={filterNH} onChange={e => setFilterNH(e.target.value)}>
                            <option value="">Tất cả năm</option>
                            {namHocOptions.map(nh => <option key={nh} value={nh}>{nh}</option>)}
                        </select>
                    </div>
                </div>
                <button className="btn-create" onClick={openCreate}><FiPlus /> Tạo lớp HP</button>
            </div>

            <div className="admin-table-wrapper">
                {loading ? <p className="loading-text">Đang tải...</p> : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Mã lớp HP</th><th>Mã MH</th><th>Tên MH</th><th>TC</th>
                                <th>Giảng viên</th><th>HK</th><th>Năm học</th>
                                <th>Lịch</th><th>Phòng</th><th>Sĩ số</th><th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length > 0 ? filtered.map(c => (
                                <tr key={c.maLopHP}>
                                    <td className="td-username">{c.maLopHP}</td>
                                    <td>{c.maMH}</td><td>{c.tenMH}</td><td>{c.soTinChi}</td>
                                    <td>{c.giangVien}</td><td>{c.hocKy}</td><td>{c.namHoc}</td>
                                    <td>{c.thu ? `${thuLabel(c.thu)}, T${c.tietBatDau}-${c.tietKetThuc}` : "-"}</td>
                                    <td>{c.phongHoc || "-"}</td>
                                    <td><span className={`slot-badge ${c.siSoHienTai >= c.siSoToiDa ? "slot-full" : "slot-open"}`}>{c.siSoHienTai}/{c.siSoToiDa}</span></td>
                                    <td className="td-actions">
                                        <button className="action-btn btn-action-edit" onClick={() => openEdit(c)} title="Sửa"><FiEdit2 /></button>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="11" className="no-data">Không tìm thấy lớp HP.</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingLHP ? "Sửa lớp HP" : "Tạo lớp HP mới"}</h2>
                            <button className="modal-close" onClick={() => { setShowModal(false); resetForm(); }}><FiX /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-group">
                                <label>Mã lớp HP <span className="required">*</span></label>
                                <input value={fMaLHP} onChange={e => setFMaLHP(e.target.value)} required disabled={!!editingLHP} placeholder="VD: IT001.01" />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Môn học <span className="required">*</span></label>
                                    <select value={fMaMH} onChange={e => setFMaMH(e.target.value)} required>
                                        <option value="">-- Chọn MH --</option>
                                        {monHocs.map(m => <option key={m.maMH} value={m.maMH}>{m.maMH} - {m.tenMH}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Giảng viên <span className="required">*</span></label>
                                    <select value={fMaGV} onChange={e => setFMaGV(e.target.value)} required>
                                        <option value="">-- Chọn GV --</option>
                                        {giangViens.map(g => <option key={g.maGV} value={g.maGV}>{g.maGV} - {g.hoTen}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Học kỳ</label>
                                    <select value={fHocKy} onChange={e => setFHocKy(e.target.value)}>
                                        <option value="">--</option><option value="1">HK1</option><option value="2">HK2</option><option value="3">Hè</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Năm học</label>
                                    <input value={fNamHoc} onChange={e => setFNamHoc(e.target.value)} placeholder="2025-2026" />
                                </div>
                            </div>
                            <div className="role-fields">
                                <h3>Lịch học</h3>
                                <div className="form-row" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
                                    <div className="form-group">
                                        <label>Thứ</label>
                                        <select value={fThu} onChange={e => setFThu(e.target.value)}>
                                            <option value="">--</option>
                                            {[2,3,4,5,6,7].map(t => <option key={t} value={t}>Thứ {t}</option>)}
                                            <option value="8">CN</option>
                                        </select>
                                    </div>
                                    <div className="form-group"><label>Tiết BĐ</label><input type="number" value={fTietBD} onChange={e => setFTietBD(e.target.value)} min="1" max="15" /></div>
                                    <div className="form-group"><label>Tiết KT</label><input type="number" value={fTietKT} onChange={e => setFTietKT(e.target.value)} min="1" max="15" /></div>
                                    <div className="form-group"><label>Phòng</label><input value={fPhong} onChange={e => setFPhong(e.target.value)} placeholder="A101" /></div>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Sĩ số tối đa</label>
                                <input type="number" value={fSiSo} onChange={e => setFSiSo(e.target.value)} min="1" />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Hủy</button>
                                <button type="submit" className="btn-submit" disabled={formLoading}>{formLoading ? "..." : editingLHP ? "Lưu" : "Tạo"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
