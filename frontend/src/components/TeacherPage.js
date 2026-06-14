import React, { useState, useEffect, useCallback } from "react";
import apiClient from "../services/apiClient";
import { FiSave, FiCheckCircle, FiXCircle, FiBookOpen, FiCheck, FiFileText } from "react-icons/fi";
import "../styles/TeacherPage.css";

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
    const [selectedClass, setSelectedClass] = useState(() => {
        return sessionStorage.getItem("teacher_selectedClass") || null;
    });
    const [classInfo, setClassInfo] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [selectedSemester, setSelectedSemester] = useState(() => {
        return sessionStorage.getItem("teacher_selectedSemester") || "";
    });
    const [selectedSubject, setSelectedSubject] = useState(() => {
        return sessionStorage.getItem("teacher_selectedSubject") || "";
    });

    const loadStudents = useCallback(async (maLopHP) => {
        try {
            setLoading(true);
            setSelectedClass(maLopHP);
            sessionStorage.setItem("teacher_selectedClass", maLopHP);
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
    }, []);

    const fetchClasses = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/teacher/my-classes");
            const data = await res.json();
            const fetchedClasses = data.classes || [];
            setClasses(fetchedClasses);

            // Tự động chọn học kỳ mới nhất có lớp dạy hoặc phục hồi từ sessionStorage
            const savedSem = sessionStorage.getItem("teacher_selectedSemester");
            if (fetchedClasses.length > 0) {
                const uniqueSemesters = Array.from(
                    new Map(fetchedClasses.map(c => [`${c.namHoc}_${c.hocKy}`, { namHoc: c.namHoc, hocKy: c.hocKy }])).values()
                );
                const semExists = uniqueSemesters.some(s => `${s.namHoc}_${s.hocKy}` === savedSem);
                if (savedSem && semExists) {
                    setSelectedSemester(savedSem);
                } else {
                    const sortedSems = uniqueSemesters.sort((a, b) => {
                        if (a.namHoc !== b.namHoc) return b.namHoc.localeCompare(a.namHoc);
                        return b.hocKy - a.hocKy;
                    });
                    if (sortedSems.length > 0) {
                        const defaultSem = `${sortedSems[0].namHoc}_${sortedSems[0].hocKy}`;
                        setSelectedSemester(defaultSem);
                        sessionStorage.setItem("teacher_selectedSemester", defaultSem);
                    }
                }
            }

            // Phục hồi môn học từ sessionStorage
            const savedSubject = sessionStorage.getItem("teacher_selectedSubject");
            if (savedSubject && fetchedClasses.some(c => c.maMH === savedSubject)) {
                setSelectedSubject(savedSubject);
            } else {
                setSelectedSubject("");
                sessionStorage.removeItem("teacher_selectedSubject");
            }

            // Phục hồi lớp học phần từ sessionStorage
            const savedClass = sessionStorage.getItem("teacher_selectedClass");
            if (savedClass && fetchedClasses.some(c => c.maLopHP === savedClass)) {
                await loadStudents(savedClass);
            } else {
                setSelectedClass(null);
                sessionStorage.removeItem("teacher_selectedClass");
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [loadStudents]);

    useEffect(() => { fetchClasses(); }, [fetchClasses]);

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


    // Trích xuất danh sách học kỳ duy nhất của GV này, sắp xếp mới nhất lên đầu
    const semesters = Array.from(
        new Map(classes.map(c => [`${c.namHoc}_${c.hocKy}`, { namHoc: c.namHoc, hocKy: c.hocKy }])).values()
    ).sort((a, b) => {
        if (a.namHoc !== b.namHoc) return b.namHoc.localeCompare(a.namHoc);
        return b.hocKy - a.hocKy;
    });

    // Lọc lớp theo học kỳ trước
    const filteredBySemesterClasses = selectedSemester
        ? classes.filter(c => `${c.namHoc}_${c.hocKy}` === selectedSemester)
        : classes;

    // Trích xuất danh sách môn học duy nhất thuộc học kỳ đã chọn
    const subjects = Array.from(
        new Map(filteredBySemesterClasses.map(c => [c.maMH, { maMH: c.maMH, tenMH: c.tenMH }])).values()
    );

    // Lọc lớp HP dựa theo cả học kỳ và môn học đã chọn
    const filteredClasses = filteredBySemesterClasses.filter(c => {
        if (selectedSubject && c.maMH !== selectedSubject) return false;
        return true;
    });

    const handleSemesterChange = (sem) => {
        setSelectedSemester(sem);
        sessionStorage.setItem("teacher_selectedSemester", sem);
        setSelectedSubject(""); 
        sessionStorage.setItem("teacher_selectedSubject", "");
        setSelectedClass(null);
        sessionStorage.removeItem("teacher_selectedClass");
        setClassInfo(null);
        setStudents([]);
    };

    const handleSubjectChange = (subjectCode) => {
        setSelectedSubject(subjectCode);
        sessionStorage.setItem("teacher_selectedSubject", subjectCode);
        if (subjectCode) {
            const hasClassInSubject = filteredBySemesterClasses.some(
                c => c.maLopHP === selectedClass && c.maMH === subjectCode
            );
            if (!hasClassInSubject) {
                setSelectedClass(null);
                sessionStorage.removeItem("teacher_selectedClass");
                setClassInfo(null);
                setStudents([]);
            }
        }
    };

    return (
        <div className="teacher-page">
            <div className="teacher-header-bar">
                <h1><FiBookOpen /> Quản lý điểm</h1>
            </div>

            <div className="class-selector">
                <label>Học kỳ:</label>
                <select className="semester-select" value={selectedSemester} onChange={e => handleSemesterChange(e.target.value)}>
                    <option value="">-- Tất cả học kỳ --</option>
                    {semesters.map(s => (
                        <option key={`${s.namHoc}_${s.hocKy}`} value={`${s.namHoc}_${s.hocKy}`}>
                            HK{s.hocKy} ({s.namHoc})
                        </option>
                    ))}
                </select>

                <label className="class-label">Môn học:</label>
                <select className="subject-select" value={selectedSubject} onChange={e => handleSubjectChange(e.target.value)}>
                    <option value="">-- Tất cả môn học --</option>
                    {subjects.map(sub => (
                        <option key={sub.maMH} value={sub.maMH}>
                            {sub.maMH} — {sub.tenMH}
                        </option>
                    ))}
                </select>

                <label className="class-label">Lớp HP:</label>
                <select className="class-select" value={selectedClass || ""} onChange={e => e.target.value ? loadStudents(e.target.value) : (setSelectedClass(null), sessionStorage.removeItem("teacher_selectedClass"), setClassInfo(null), setStudents([]))}>
                    <option value="">-- Chọn lớp --</option>
                    {filteredClasses.map(c => (
                        <option key={c.maLopHP} value={c.maLopHP}>
                            {c.maLopHP} — {c.tenMH} (HK{c.hocKy} {c.namHoc})
                        </option>
                    ))}
                </select>
            </div>

            {classInfo && (
                <div className="class-info-bar">
                    <div className="info-chips">
                        <span className="info-chip">{classInfo.tenMH}</span>
                        <span className="info-chip">HK{classInfo.hocKy} — {classInfo.namHoc}</span>
                        <span className="info-chip">{classInfo.soTinChi} TC</span>
                        <span className="info-chip">CC:{Math.round((classInfo.tyLeCC || 0) * 100)}% | GK:{Math.round((classInfo.tyLeGK || 0) * 100)}% | CK:{Math.round((classInfo.tyLeCK || 0) * 100)}%</span>
                        <span className={`info-chip ${classInfo.published ? "chip-published" : "chip-draft"}`}>
                            {classInfo.published ? (
                                <>
                                    <FiCheck size={14} /> Đã công bố
                                </>
                            ) : (
                                <>
                                    <FiFileText size={14} /> Chưa công bố
                                </>
                            )}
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

            {selectedClass && (
                <div className="score-table-wrap">
                    {loading ? <p className="table-loading-text">Đang tải...</p> : (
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
                                        <td><span className={`grade-badge grade-${(s.xepLoai || "").replace("+", "p")}`}>{s.xepLoai || "-"}</span></td>
                                        <td>{s.diem4 != null && s.diem4 !== "-" ? s.diem4.toFixed(1) : "-"}</td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="10" className="table-empty-cell">Chưa có sinh viên nào trong lớp.</td></tr>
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
                    <p>Hãy chọn một lớp để xem danh sách và nhập điểm.</p>
                </div>
            )}
        </div>
    );
}
