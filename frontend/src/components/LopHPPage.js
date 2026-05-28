import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiPlus, FiEdit2, FiX, FiSearch, FiFilter, FiCalendar, FiInfo, FiClock, FiArrowLeft } from "react-icons/fi";
import "../styles/AdminPage.css";

// Dynamic curriculum loaded from database

function SearchableSelect({ value, onChange, options, placeholder }) {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = React.useRef(null);

    const selectedOption = options.find(opt => opt.value === value);

    const filteredOptions = options.filter(opt =>
        (opt.label || "").toLowerCase().includes(search.toLowerCase()) ||
        (opt.value || "").toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, []);

    return (
        <div className="searchable-select-container" ref={containerRef} onClick={e => e.stopPropagation()}>
            <div
                className={`searchable-select-trigger ${isOpen ? 'open' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className={selectedOption ? 'selected-text' : 'placeholder-text'}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <span className="arrow-down">▼</span>
            </div>
            {isOpen && (
                <div className="searchable-select-dropdown">
                    <input
                        type="text"
                        className="searchable-select-search"
                        placeholder="Nhập từ khóa tìm kiếm..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onClick={e => e.stopPropagation()}
                        autoFocus
                    />
                    <ul className="searchable-select-options">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map(opt => (
                                <li
                                    key={opt.value}
                                    className={`searchable-select-option ${opt.value === value ? 'selected' : ''}`}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                        setSearch("");
                                    }}
                                >
                                    {opt.label}
                                </li>
                            ))
                        ) : (
                            <li className="searchable-select-no-results">Không tìm thấy kết quả</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default function LopHPPage() {
    const [lopHPs, setLopHPs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterHK, setFilterHK] = useState("");
    const [filterNH, setFilterNH] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [showGridModal, setShowGridModal] = useState(false);
    const [editingLHP, setEditingLHP] = useState(null);
    const [formLoading, setFormLoading] = useState(false);

    // Dropdown data
    const [giangViens, setGiangViens] = useState([]);
    const [monHocs, setMonHocs] = useState([]);
    const [subjectSemesters, setSubjectSemesters] = useState({});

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

    const [selStart, setSelStart] = useState(null);
    const [hoveredCell, setHoveredCell] = useState(null);

    // Roster states
    const [selectedLHPForRoster, setSelectedLHPForRoster] = useState(null);
    const [rosterStudents, setRosterStudents] = useState([]);
    const [rosterLoading, setRosterLoading] = useState(false);

    const yearsOptions = [];
    const currentYear = new Date().getFullYear();
    for (let y = 2022; y <= currentYear + 3; y++) {
        yearsOptions.push(`${y}-${y + 1}`);
    }

    // Dynamic filtering of subjects in form based on selected semester (HK1 -> odd sem, HK2 -> even sem)
    const filteredMonHocs = monHocs.filter(m => {
        const sem = subjectSemesters[m.maMH];
        if (fHocKy === "1") {
            return !sem || [1, 3, 5, 7].includes(sem);
        }
        if (fHocKy === "2") {
            return !sem || [2, 4, 6, 8].includes(sem);
        }
        return true;
    });

    // Auto-generate Class code (maLopHP) based on cohort calculation from curriculum semester
    useEffect(() => {
        if (!editingLHP && fMaMH && fHocKy && fNamHoc) {
            const startYear = parseInt(fNamHoc.split("-")[0]);
            if (startYear && startYear > 2000) {
                const sem = subjectSemesters[fMaMH] || 1;

                // Calculate the target cohort year (khóa tuyển sinh của SV học môn này)
                const studyYear = Math.ceil(sem / 2);
                const cohortYear = startYear - (studyYear - 1);
                const cohortShort = String(cohortYear).slice(-2);

                const prefix = `LHP${cohortShort}${fHocKy}${fMaMH}`;
                const matches = lopHPs.filter(c => c.maLopHP.startsWith(prefix));
                let maxIndex = 0;
                matches.forEach(c => {
                    const suffix = c.maLopHP.substring(prefix.length);
                    const idx = parseInt(suffix);
                    if (!isNaN(idx) && idx > maxIndex) {
                        maxIndex = idx;
                    }
                });
                const nextIndex = String(maxIndex + 1).padStart(2, '0');
                setFMaLHP(prefix + nextIndex);
            }
        }
    }, [fMaMH, fHocKy, fNamHoc, lopHPs, editingLHP, subjectSemesters]);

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
            const [gvRes, mhRes, semRes] = await Promise.all([
                apiClient.get("/api/admin/giangvien"),
                apiClient.get("/api/admin/monhoc-list"),
                apiClient.get("/api/admin/ctdt/subject-semesters")
            ]);
            const gvData = await gvRes.json();
            const mhData = await mhRes.json();
            const semData = await semRes.json();
            setGiangViens(gvData.giangViens || []);
            setMonHocs(mhData.monHocs || []);
            setSubjectSemesters(semData.semesters || {});
        } catch (err) { console.error(err); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);
    useEffect(() => { fetchDropdowns(); }, [fetchDropdowns]);

    const loadRoster = async (lhp) => {
        try {
            setRosterLoading(true);
            setSelectedLHPForRoster(lhp);
            const res = await apiClient.get(`/api/admin/lophp/${lhp.maLopHP}/sinhvien`);
            const data = await res.json();
            setRosterStudents(data.students || []);
        } catch (err) {
            console.error(err);
            alert("❌ Lỗi khi tải danh sách sinh viên.");
        } finally {
            setRosterLoading(false);
        }
    };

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
        e.preventDefault();
        if (!fMaLHP || !fMaMH || !fMaGV || !fHocKy || !fNamHoc || !fPhong || !fThu || !fTietBD || !fTietKT || !fSiSo) {
            alert("❌ Vui lòng điền đầy đủ tất cả các trường thông tin trước khi lưu.");
            return;
        }
        setFormLoading(true);
        try {
            const payload = {
                maLopHP: fMaLHP, maMH: fMaMH, maGV: fMaGV,
                hocKy: parseInt(fHocKy), namHoc: fNamHoc,
                phongHoc: fPhong, thu: parseInt(fThu),
                tietBatDau: parseInt(fTietBD), tietKetThuc: parseInt(fTietKT),
                siSoToiDa: parseInt(fSiSo),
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

    if (selectedLHPForRoster) {
        return (
            <div className="admin-page">
                <Header title={`Danh sách sinh viên lớp ${selectedLHPForRoster.maLopHP}`} subtitle={`${selectedLHPForRoster.tenMH} — GV: ${selectedLHPForRoster.giangVien}`} />
                <div className="admin-toolbar">
                    <button className="btn-cancel" onClick={() => setSelectedLHPForRoster(null)}>
                        <FiArrowLeft /> Quay lại danh sách lớp học phần
                    </button>
                </div>

                <div className="admin-table-wrapper">
                    {rosterLoading ? <p className="loading-text">Đang tải danh sách sinh viên...</p> : (
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th className="roster-th-index">#</th>
                                    <th>MSSV</th>
                                    <th>Họ tên</th>
                                    <th>Lớp sinh hoạt</th>
                                    <th className="roster-th-score">Điểm CC</th>
                                    <th className="roster-th-score">Điểm GK</th>
                                    <th className="roster-th-score">Điểm CK</th>
                                    <th className="roster-th-final">Tổng kết</th>
                                    <th className="roster-th-grade">Điểm Chữ</th>
                                    <th className="roster-th-gpa">Hệ 4</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rosterStudents.length > 0 ? rosterStudents.map((s, idx) => (
                                    <tr key={s.mssv}>
                                        <td>{idx + 1}</td>
                                        <td className="td-username">{s.mssv}</td>
                                        <td className="roster-td-name">{s.hoTen}</td>
                                        <td>{s.lop || "-"}</td>
                                        <td className="roster-td-center">{s.diemCC ?? "-"}</td>
                                        <td className="roster-td-center">{s.diemGK ?? "-"}</td>
                                        <td className="roster-td-center">{s.diemCK ?? "-"}</td>
                                        <td className="roster-td-final">{s.diemTB != null ? s.diemTB.toFixed(2) : "-"}</td>
                                        <td className="roster-td-center">
                                            <span className={`grade-badge grade-${(s.xepLoai || "").replace("+", "p")}`}>{s.xepLoai || "-"}</span>
                                        </td>
                                        <td className="roster-td-gpa">{s.diem4 != null && s.diem4 !== "-" ? s.diem4.toFixed(1) : "-"}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="10" className="no-data">Không có sinh viên nào đăng ký lớp học này.</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        );
    }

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
                                <th className="col-code">Mã lớp HP</th>
                                <th className="col-code">Mã MH</th>
                                <th>Tên MH</th>
                                <th className="col-id">TC</th>
                                <th>Giảng viên</th>
                                <th className="col-id">HK</th>
                                <th className="col-code">Năm học</th>
                                <th>Lịch</th>
                                <th className="col-id">Phòng</th>
                                <th className="col-code">Sĩ số</th>
                                <th className="col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length > 0 ? filtered.map(c => (
                                <tr key={c.maLopHP} onClick={() => loadRoster(c)} className="row-clickable" title="Click để xem danh sách sinh viên">
                                    <td className="col-code td-username">{c.maLopHP}</td>
                                    <td className="col-code">{c.maMH}</td>
                                    <td>{c.tenMH}</td>
                                    <td className="col-id">{c.soTinChi}</td>
                                    <td>{c.giangVien}</td>
                                    <td className="col-id">{c.hocKy}</td>
                                    <td className="col-code">{c.namHoc}</td>
                                    <td>{c.thu ? `${thuLabel(c.thu)}, T${c.tietBatDau}-${c.tietKetThuc}` : "-"}</td>
                                    <td className="col-id">{c.phongHoc || "-"}</td>
                                    <td className="col-code"><span className={`slot-badge ${c.siSoHienTai >= c.siSoToiDa ? "slot-full" : "slot-open"}`}>{c.siSoHienTai}/{c.siSoToiDa}</span></td>
                                    <td className="col-actions" onClick={e => e.stopPropagation()}>
                                        <div className="td-actions-wrapper">
                                            <button className="action-btn btn-action-edit" onClick={(e) => { e.stopPropagation(); openEdit(c); }} title="Sửa"><FiEdit2 /></button>
                                        </div>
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
                                <input value={fMaLHP} required disabled placeholder="Tự động tạo khi chọn MH, HK, Năm học" className="input-disabled" />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Học kỳ <span className="required">*</span></label>
                                    <select value={fHocKy} onChange={e => setFHocKy(e.target.value)} required>
                                        <option value="">-- Chọn học kỳ --</option>
                                        <option value="1">HK1</option>
                                        <option value="2">HK2</option>
                                        <option value="3">Hè</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Năm học <span className="required">*</span></label>
                                    <select value={fNamHoc} onChange={e => setFNamHoc(e.target.value)} required>
                                        <option value="">-- Chọn năm học --</option>
                                        {yearsOptions.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Môn học <span className="required">*</span></label>
                                    <SearchableSelect
                                        value={fMaMH}
                                        onChange={setFMaMH}
                                        options={filteredMonHocs.map(m => ({ value: m.maMH, label: `${m.maMH} - ${m.tenMH}` }))}
                                        placeholder="-- Chọn môn học --"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Giảng viên <span className="required">*</span></label>
                                    <SearchableSelect
                                        value={fMaGV}
                                        onChange={setFMaGV}
                                        options={giangViens.map(g => ({ value: g.maGV, label: `${g.maGV} - ${g.hoTen}` }))}
                                        placeholder="-- Chọn giảng viên --"
                                    />
                                </div>
                            </div>
                            <div className="role-fields">
                                <div className="schedule-header">
                                    <h3 className="schedule-title">Lịch học</h3>
                                    {fHocKy && fNamHoc && (fMaGV || fPhong) && (
                                        <button
                                            type="button"
                                            className="btn-create btn-view-schedule"
                                            onClick={() => {
                                                if (fThu && fTietBD) {
                                                    setSelStart({ day: parseInt(fThu), period: parseInt(fTietBD) });
                                                } else {
                                                    setSelStart(null);
                                                }
                                                setHoveredCell(null);
                                                setShowGridModal(true);
                                            }}
                                        >
                                            <FiCalendar /> Xem lịch trùng
                                        </button>
                                    )}
                                </div>
                                <div className="form-row schedule-form-row">
                                    <div className="form-group">
                                        <label>Thứ <span className="required">*</span></label>
                                        <select value={fThu} onChange={e => setFThu(e.target.value)} className="input-compact" required>
                                            <option value="">--</option>
                                            {[2, 3, 4, 5, 6, 7].map(t => <option key={t} value={t}>Thứ {t}</option>)}
                                            <option value="8">CN</option>
                                        </select>
                                    </div>
                                    <div className="form-group"><label>Tiết BĐ <span className="required">*</span></label><input type="number" value={fTietBD} onChange={e => setFTietBD(e.target.value)} min="1" max="15" className="input-compact" required /></div>
                                    <div className="form-group"><label>Tiết KT <span className="required">*</span></label><input type="number" value={fTietKT} onChange={e => setFTietKT(e.target.value)} min="1" max="15" className="input-compact" required /></div>
                                    <div className="form-group"><label>Phòng <span className="required">*</span></label><input value={fPhong} onChange={e => setFPhong(e.target.value)} placeholder="VD: A2-301" required /></div>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Sĩ số tối đa <span className="required">*</span></label>
                                <input type="number" value={fSiSo} onChange={e => setFSiSo(e.target.value)} min="1" required />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Hủy</button>
                                <button type="submit" className="btn-submit" disabled={formLoading}>{formLoading ? "..." : editingLHP ? "Lưu" : "Tạo"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showGridModal && (
                <div className="modal-overlay" onClick={() => setShowGridModal(false)}>
                    <div className="modal-content modal-content-lg" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Xếp lịch & Kiểm tra lịch trùng (Học kỳ {fHocKy} - {fNamHoc})</h2>
                            <button className="modal-close" onClick={() => setShowGridModal(false)}><FiX /></button>
                        </div>
                        <div className="scheduler-info-bar">
                            {selStart ? (
                                <span className="scheduler-info-text">
                                    <FiClock className="scheduler-info-icon icon-clock" />
                                    Đang chọn: <b>Thứ {selStart.day === 8 ? 'CN' : selStart.day}</b>, từ <b>Tiết {selStart.period}</b>. Chọn thêm 1 tiết cùng ngày để lưu phạm vi tiết học.
                                </span>
                            ) : (
                                <span className="scheduler-info-text">
                                    <FiInfo className="scheduler-info-icon icon-info" />
                                    Click vào một ô trống để chọn tiết bắt đầu, sau đó click vào ô khác cùng ngày để chọn tiết kết thúc.
                                </span>
                            )}
                            {selStart && (
                                <button
                                    type="button"
                                    onClick={() => setSelStart(null)}
                                    className="btn-cancel-selection"
                                >
                                    Hủy chọn
                                </button>
                            )}
                        </div>
                        <div className="scheduler-body">
                            <div className="scheduler-legend">
                                <div className="scheduler-legend-item">
                                    <div className="scheduler-color-box color-box-teacher"></div>
                                    <span>Giảng viên bận (Màu đỏ)</span>
                                </div>
                                <div className="scheduler-legend-item">
                                    <div className="scheduler-color-box color-box-room"></div>
                                    <span>Trùng phòng học (Màu cam)</span>
                                </div>
                                <div className="scheduler-legend-item">
                                    <div className="scheduler-color-box color-box-free"></div>
                                    <span>Trống - Có thể chọn (Màu trắng)</span>
                                </div>
                            </div>

                            {(() => {
                                const semesterClasses = lopHPs.filter(c => c.hocKy === parseInt(fHocKy) && c.namHoc === fNamHoc);
                                const teacherClasses = fMaGV ? semesterClasses.filter(c => c.maGV === fMaGV && c.maLopHP !== fMaLHP) : [];
                                const roomClasses = fPhong ? semesterClasses.filter(c => c.phongHoc === fPhong && c.maLopHP !== fMaLHP) : [];

                                return (
                                    <table className="visual-schedule-table">
                                        <thead>
                                            <tr>
                                                <th className="visual-schedule-col-time">Tiết</th>
                                                {[2, 3, 4, 5, 6, 7].map(d => (
                                                    <th key={d} className="visual-schedule-col-day">Thứ {d}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.from({ length: 12 }, (_, i) => i + 1).map(p => (
                                                <tr key={p}>
                                                    <td className="visual-schedule-col-time">Tiết {p}</td>
                                                    {[2, 3, 4, 5, 6, 7].map(d => {
                                                        const tBusy = teacherClasses.find(c => c.thu === d && p >= c.tietBatDau && p <= c.tietKetThuc);
                                                        const rBusy = roomClasses.find(c => c.phongHoc === fPhong && c.thu === d && p >= c.tietBatDau && p <= c.tietKetThuc);

                                                        let cellClass = "visual-schedule-td";
                                                        let text = '';
                                                        let title = 'Trống - Click để chọn tiết bắt đầu';
                                                        let clickable = true;

                                                        if (tBusy) {
                                                            cellClass += " td-teacher-busy";
                                                            text = `${tBusy.maLopHP} (GV bận)`;
                                                            title = `GV bận dạy lớp ${tBusy.maLopHP} (${tBusy.tenMH || tBusy.maMH})`;
                                                            clickable = false;
                                                        } else if (rBusy) {
                                                            cellClass += " td-room-busy";
                                                            text = `${rBusy.maLopHP} (Trùng phòng)`;
                                                            title = `Phòng bận chứa lớp ${rBusy.maLopHP} (${rBusy.tenMH || rBusy.maMH})`;
                                                            clickable = false;
                                                        } else {
                                                            cellClass += " td-free";
                                                        }

                                                        const isSelectedStart = selStart && selStart.day === d && selStart.period === p;
                                                        const isHoveredRange = hoveredCell && selStart && selStart.day === d && hoveredCell.day === d &&
                                                            p >= Math.min(selStart.period, hoveredCell.period) && p <= Math.max(selStart.period, hoveredCell.period);

                                                        const checkRangeBusy = (startP, endP) => {
                                                            const minP = Math.min(startP, endP);
                                                            const maxP = Math.max(startP, endP);
                                                            for (let cellP = minP; cellP <= maxP; cellP++) {
                                                                if (teacherClasses.some(c => c.thu === d && cellP >= c.tietBatDau && cellP <= c.tietKetThuc) ||
                                                                    roomClasses.some(c => c.phongHoc === fPhong && c.thu === d && cellP >= c.tietBatDau && cellP <= c.tietKetThuc)) {
                                                                    return true;
                                                                }
                                                            }
                                                            return false;
                                                        };

                                                        const isRangeInvalid = isHoveredRange && checkRangeBusy(selStart.period, hoveredCell.period);

                                                        if (clickable) {
                                                            if (isSelectedStart) {
                                                                cellClass = "visual-schedule-td td-selected-start";
                                                                title = 'Điểm bắt đầu - Click lần nữa để lưu 1 tiết';
                                                            } else if (isHoveredRange) {
                                                                cellClass = isRangeInvalid
                                                                    ? "visual-schedule-td td-hovered-invalid"
                                                                    : "visual-schedule-td td-hovered-valid";
                                                                title = isRangeInvalid
                                                                    ? 'Phạm vi bị trùng lịch!'
                                                                    : `Chọn phạm vi từ Tiết ${Math.min(selStart.period, hoveredCell.period)} đến Tiết ${Math.max(selStart.period, hoveredCell.period)}`;
                                                            }
                                                        }

                                                        return (
                                                            <td
                                                                key={d}
                                                                title={title}
                                                                onClick={() => {
                                                                    if (clickable) {
                                                                        if (!selStart || selStart.day !== d) {
                                                                            setSelStart({ day: d, period: p });
                                                                        } else {
                                                                            const isBusy = checkRangeBusy(selStart.period, p);
                                                                            if (isBusy) {
                                                                                alert("❌ Không thể chọn phạm vi này do có tiết bị trùng lịch.");
                                                                                setSelStart({ day: d, period: p });
                                                                            } else {
                                                                                setFThu(String(d));
                                                                                setFTietBD(String(Math.min(selStart.period, p)));
                                                                                setFTietKT(String(Math.max(selStart.period, p)));
                                                                                setShowGridModal(false);
                                                                                setSelStart(null);
                                                                                setHoveredCell(null);
                                                                            }
                                                                        }
                                                                    }
                                                                }}
                                                                onMouseEnter={() => {
                                                                    if (clickable) {
                                                                        setHoveredCell({ day: d, period: p });
                                                                    }
                                                                }}
                                                                onMouseLeave={() => {
                                                                    if (clickable) {
                                                                        setHoveredCell(null);
                                                                    }
                                                                }}
                                                                className={`${cellClass} ${!clickable ? 'td-disabled' : ''}`}
                                                            >
                                                                {text ? <span className="busy-cell-text">{text}</span> : ""}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
