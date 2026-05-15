import React, { useState, useEffect, useCallback } from "react";
import apiClient from "../services/apiClient";
import { FiSave, FiCheckCircle, FiXCircle, FiBookOpen } from "react-icons/fi";
import "../styles/TeacherPage.css";

// Client-side grade calculation
function calcFinal(cc, gk, ck, rCC, rGK, rCK) {
    if (cc == null || gk == null || ck == null) return null;
    return Math.round((cc * rCC + gk * rGK + ck * rCK) * 100) / 100;
}
function getLetterGrade(s) {
    if (s == null) return "-";
    if (s >= 8.5) return "A"; if (s >= 7.0) return "B+"; if (s >= 5.5) return "B";
    if (s >= 4.0) return "C+"; if (s >= 3.0) return "C"; if (s >= 2.0) return "D+";
    if (s >= 1.0) return "D"; return "F";
}
function getGPA4(l) {
    const m = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0 };
    return m[l] ?? "-";
}

export default function TeacherPage() {
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classInfo, setClassInfo] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);

    const fetchClasses = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/teacher/my-classes");
            const data = await res.json();
            setClasses(data.classes || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchClasses(); }, [fetchClasses]);

    const loadStudents = async (maLopHP) => {
        try {
            setLoading(true);
            setSelectedClass(maLopHP);
            const res = await apiClient.get(`/api/teacher/class/${maLopHP}/students`);
            const data = await res.json();
            setClassInfo(data.classInfo || null);
            setStudents(data.students || []);
            setDirty(false);
        } catch (err) {
            console.error(err);
            alert("❌ " + (err.message || "Lỗi tải dữ liệu."));
        }
        finally { setLoading(false); }
    };

    const handleScoreChange = (idx, field, value) => {
        const val = value === "" ? null : parseFloat(value);
        if (val !== null && (val < 0 || val > 10)) return;
        setStudents(prev => {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], [field]: val };
            // Recalculate
            const s = updated[idx];
            const tb = calcFinal(s.diemCC, s.diemGK, s.diemCK, classInfo.tyLeCC, classInfo.tyLeGK, classInfo.tyLeCK);
            const xl = getLetterGrade(tb);
            updated[idx].diemTB = tb;
            updated[idx].xepLoai = xl;
            updated[idx].diem4 = getGPA4(xl);
            return updated;
        });
        setDirty(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const scores = students.map(s => ({
                mssv: s.mssv, diemCC: s.diemCC, diemGK: s.diemGK, diemCK: s.diemCK,
            }));
            const res = await apiClient.put(`/api/teacher/class/${selectedClass}/scores`, { scores });
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); setDirty(false); }
            else alert("❌ " + (data.message || "Lỗi lưu điểm."));
        } catch (err) { alert("🚫 Lỗi."); }
        finally { setSaving(false); }
    };

    const handlePublish = async (publish) => {
        const action = publish ? "công bố" : "hủy công bố";
        if (!window.confirm(`Xác nhận ${action} điểm lớp này?`)) return;
        try {
            const endpoint = publish
                ? `/api/teacher/class/${selectedClass}/publish`
                : `/api/teacher/class/${selectedClass}/unpublish`;
            const res = await apiClient.put(endpoint, {});
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); loadStudents(selectedClass); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi."); }
    };

    const selectedCls = classes.find(c => c.maLopHP === selectedClass);

    return (
        <div className="teacher-page">
            <div className="teacher-header-bar">
                <h1><FiBookOpen /> Quản lý điểm</h1>
            </div>

            {/* Class selector */}
            <div className="class-selector">
                <label>Chọn lớp HP:</label>
                <select value={selectedClass || ""} onChange={e => e.target.value && loadStudents(e.target.value)}>
                    <option value="">-- Chọn lớp --</option>
                    {classes.map(c => (
                        <option key={c.maLopHP} value={c.maLopHP}>
                            {c.maLopHP} — {c.tenMH} (HK{c.hocKy} {c.namHoc})
                        </option>
                    ))}
                </select>
            </div>

            {/* Class info bar */}
            {classInfo && (
                <div className="class-info-bar">
                    <div className="info-chips">
                        <span className="info-chip">{classInfo.tenMH}</span>
                        <span className="info-chip">HK{classInfo.hocKy} — {classInfo.namHoc}</span>
                        <span className="info-chip">{classInfo.soTinChi} TC</span>
                        <span className="info-chip">CC:{Math.round((classInfo.tyLeCC||0)*100)}% | GK:{Math.round((classInfo.tyLeGK||0)*100)}% | CK:{Math.round((classInfo.tyLeCK||0)*100)}%</span>
                        <span className={`info-chip ${classInfo.published ? "chip-published" : "chip-draft"}`}>
                            {classInfo.published ? "✅ Đã công bố" : "📝 Chưa công bố"}
                        </span>
                    </div>
                    <div className="info-actions">
                        <button className="btn-save" onClick={handleSave} disabled={saving || !dirty}>
                            <FiSave /> {saving ? "Đang lưu..." : "Lưu điểm"}
                        </button>
                        {classInfo.published ? (
                            <button className="btn-unpublish" onClick={() => handlePublish(false)}>
                                <FiXCircle /> Hủy công bố
                            </button>
                        ) : (
                            <button className="btn-publish" onClick={() => handlePublish(true)}>
                                <FiCheckCircle /> Công bố
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Score table */}
            {selectedClass && (
                <div className="score-table-wrap">
                    {loading ? <p style={{ textAlign: "center", padding: 40, color: "#888" }}>Đang tải...</p> : (
                        <table className="score-table">
                            <thead>
                                <tr>
                                    <th>#</th><th>MSSV</th><th>Họ tên</th><th>Lớp</th>
                                    <th className="th-input">CC</th>
                                    <th className="th-input">GK</th>
                                    <th className="th-input">CK</th>
                                    <th>Tổng kết</th><th>Chữ</th><th>Hệ 4</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length > 0 ? students.map((s, idx) => (
                                    <tr key={s.mssv} className={s.xepLoai === "F" ? "row-fail" : ""}>
                                        <td>{idx + 1}</td>
                                        <td className="td-bold">{s.mssv}</td>
                                        <td>{s.hoTen}</td>
                                        <td>{s.lop || "-"}</td>
                                        <td>
                                            <input type="number" className="score-input" min="0" max="10" step="0.1"
                                                value={s.diemCC ?? ""} onChange={e => handleScoreChange(idx, "diemCC", e.target.value)} />
                                        </td>
                                        <td>
                                            <input type="number" className="score-input" min="0" max="10" step="0.1"
                                                value={s.diemGK ?? ""} onChange={e => handleScoreChange(idx, "diemGK", e.target.value)} />
                                        </td>
                                        <td>
                                            <input type="number" className="score-input" min="0" max="10" step="0.1"
                                                value={s.diemCK ?? ""} onChange={e => handleScoreChange(idx, "diemCK", e.target.value)} />
                                        </td>
                                        <td className="td-final">{s.diemTB != null ? s.diemTB.toFixed(2) : "-"}</td>
                                        <td><span className={`grade-badge grade-${(s.xepLoai||"").replace("+","p")}`}>{s.xepLoai || "-"}</span></td>
                                        <td>{s.diem4 != null && s.diem4 !== "-" ? s.diem4.toFixed(1) : "-"}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="10" style={{ textAlign: "center", padding: 30, color: "#999" }}>Chưa có sinh viên nào trong lớp.</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {!selectedClass && !loading && (
                <div className="empty-state">
                    <FiBookOpen size={48} />
                    <h2>Chọn lớp học phần</h2>
                    <p>Chọn một lớp HP ở dropdown trên để xem danh sách và nhập điểm.</p>
                </div>
            )}
        </div>
    );
}
