import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiPlus, FiTrash2, FiX, FiSearch, FiBookOpen } from "react-icons/fi";
import "../styles/AdminPage.css";

export default function CurriculumPage() {
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProgram, setSelectedProgram] = useState(null);
    const [programDetail, setProgramDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    
    // Dropdown filters
    const [selectedNganh, setSelectedNganh] = useState("CNTT");
    const [selectedKhoa, setSelectedKhoa] = useState("");

    // Modal Create state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newNganh, setNewNganh] = useState("CNTT");
    const [newKhoa, setNewKhoa] = useState("");
    const [cloneFromID, setCloneFromID] = useState("");

    // Modal Add Subject state
    const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
    const [addSemesterTarget, setAddSemesterTarget] = useState(1);
    const [allSubjects, setAllSubjects] = useState([]);
    const [searchSubject, setSearchSubject] = useState("");
    const [selectedSubjectCode, setSelectedSubjectCode] = useState("");

    const fetchPrograms = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/admin/ctdt");
            const data = await res.json();
            if (res.ok) {
                const list = data.list || [];
                setPrograms(list);
                
                // Select a default program version based on filter
                let matching = list.find(p => p.maNganh === selectedNganh);
                if (matching) {
                    setSelectedProgram(matching);
                    setSelectedNganh(matching.maNganh);
                    setSelectedKhoa(matching.khoaApDung);
                } else if (list.length > 0) {
                    setSelectedProgram(list[0]);
                    setSelectedNganh(list[0].maNganh);
                    setSelectedKhoa(list[0].khoaApDung);
                }
            }
        } catch (err) {
            console.error("Lỗi lấy danh sách chương trình đào tạo:", err);
        } finally {
            setLoading(false);
        }
    }, [selectedNganh]);

    const fetchProgramDetail = useCallback(async (id) => {
        if (!id) return;
        try {
            setLoadingDetail(true);
            const res = await apiClient.get(`/api/admin/ctdt/${id}`);
            const data = await res.json();
            if (res.ok) {
                setProgramDetail(data);
            }
        } catch (err) {
            console.error("Lỗi lấy chi tiết chương trình:", err);
        } finally {
            setLoadingDetail(false);
        }
    }, []);

    const fetchAllSubjects = useCallback(async () => {
        try {
            const res = await apiClient.get("/api/admin/monhoc");
            const data = await res.json();
            if (res.ok) {
                setAllSubjects(data.monHocs || []);
            }
        } catch (err) {
            console.error("Lỗi lấy danh sách môn học:", err);
        }
    }, []);

    useEffect(() => {
        fetchPrograms();
        fetchAllSubjects();
    }, [fetchPrograms, fetchAllSubjects]);

    useEffect(() => {
        if (selectedProgram) {
            fetchProgramDetail(selectedProgram.id);
        } else {
            setProgramDetail(null);
        }
    }, [selectedProgram, fetchProgramDetail]);

    const handleProgramChange = (e) => {
        const id = parseInt(e.target.value);
        const prog = programs.find(p => p.id === id);
        if (prog) {
            setSelectedProgram(prog);
            setSelectedNganh(prog.maNganh);
            setSelectedKhoa(prog.khoaApDung);
        }
    };

    const handleCreateProgram = async (e) => {
        e.preventDefault();
        if (!newKhoa.trim()) return;

        try {
            const res = await apiClient.post("/api/admin/ctdt", {
                maNganh: newNganh,
                khoaApDung: newKhoa.trim(),
                cloneFromID: cloneFromID ? parseInt(cloneFromID) : null
            });
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                setShowCreateModal(false);
                setNewKhoa("");
                setCloneFromID("");
                // Refresh list and select the new program
                const listRes = await apiClient.get("/api/admin/ctdt");
                const listData = await listRes.json();
                if (listRes.ok) {
                    const list = listData.list || [];
                    setPrograms(list);
                    const newlyCreated = list.find(p => p.maNganh === newNganh && p.khoaApDung === newKhoa.trim());
                    if (newlyCreated) {
                        setSelectedProgram(newlyCreated);
                    }
                }
            } else {
                alert("❌ " + (data.message || "Lỗi tạo chương trình."));
            }
        } catch (err) {
            alert("🚫 Lỗi kết nối.");
        }
    };

    const handleDeleteProgram = async () => {
        if (!selectedProgram) return;
        if (!window.confirm(`Bạn có chắc chắn muốn xóa chương trình đào tạo của ngành ${selectedProgram.maNganh} khóa ${selectedProgram.khoaApDung}? Hành động này không thể hoàn tác!`)) return;

        try {
            const res = await apiClient.delete(`/api/admin/ctdt/${selectedProgram.id}`);
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                setSelectedProgram(null);
                fetchPrograms();
            } else {
                alert("❌ " + (data.message || "Lỗi xóa chương trình."));
            }
        } catch (err) {
            alert("🚫 Lỗi kết nối.");
        }
    };

    const openAddSubject = (semester) => {
        setAddSemesterTarget(semester);
        setSearchSubject("");
        setSelectedSubjectCode("");
        setShowAddSubjectModal(true);
    };

    const handleAddSubject = async () => {
        if (!selectedSubjectCode) return;
        try {
            const res = await apiClient.post(`/api/admin/ctdt/${selectedProgram.id}/monhoc`, {
                maMH: selectedSubjectCode,
                hocKyGoiY: addSemesterTarget
            });
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                setShowAddSubjectModal(false);
                fetchProgramDetail(selectedProgram.id);
            } else {
                alert("❌ " + (data.message || "Lỗi thêm môn học."));
            }
        } catch (err) {
            alert("🚫 Lỗi kết nối.");
        }
    };

    const handleRemoveSubject = async (maMH) => {
        if (!window.confirm(`Xóa môn học "${maMH}" khỏi chương trình đào tạo hiện tại?`)) return;
        try {
            const res = await apiClient.delete(`/api/admin/ctdt/${selectedProgram.id}/monhoc/${maMH}`);
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                fetchProgramDetail(selectedProgram.id);
            } else {
                alert("❌ " + (data.message || "Lỗi xóa môn học."));
            }
        } catch (err) {
            alert("🚫 Lỗi kết nối.");
        }
    };

    const getSemestersData = () => {
        const sems = {};
        for (let i = 1; i <= 8; i++) sems[i] = [];
        if (programDetail && programDetail.subjects) {
            programDetail.subjects.forEach(sub => {
                if (sems[sub.hocKyGoiY]) {
                    sems[sub.hocKyGoiY].push(sub);
                }
            });
        }
        return sems;
    };

    const semesters = getSemestersData();

    const filteredSubjectsToSelect = allSubjects.filter(sub => {
        const matchesSearch =
            (sub.maMH || "").toLowerCase().includes(searchSubject.toLowerCase()) ||
            (sub.tenMH || "").toLowerCase().includes(searchSubject.toLowerCase());
        
        // Exclude subjects already in this program
        const alreadyInCtdt = programDetail?.subjects?.some(s => s.maMH === sub.maMH);
        return matchesSearch && !alreadyInCtdt;
    });

    return (
        <div className="admin-page">
            <Header title="Chương Trình Đào Tạo" subtitle="Quản lý khung chương trình đào tạo cho các khóa" />

            <div className="admin-toolbar">
                <div className="toolbar-left">
                    <div className="filter-box" style={{ width: "auto" }}>
                        <select 
                            value={selectedProgram?.id || ""} 
                            onChange={handleProgramChange}
                            style={{ minWidth: "280px" }}
                        >
                            <option value="" disabled>-- Chọn chương trình đào tạo --</option>
                            {programs.map(p => (
                                <option key={p.id} value={p.id}>
                                    Ngành {p.maNganh} — Khóa áp dụng từ {p.khoaApDung} trở đi
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedProgram && (
                        <button className="btn-cancel" onClick={handleDeleteProgram} style={{ borderColor: "#ef4444", color: "#ef4444" }}>
                            <FiTrash2 /> Xóa chương trình
                        </button>
                    )}
                </div>

                <button className="btn-create" onClick={() => setShowCreateModal(true)}>
                    <FiPlus /> Tạo chương trình mới
                </button>
            </div>

            {loading ? (
                <div className="admin-table-wrapper">
                    <p className="loading-text">Đang tải danh sách chương trình đào tạo...</p>
                </div>
            ) : !selectedProgram ? (
                <div className="admin-table-wrapper" style={{ padding: "40px" }}>
                    <div className="dash-reg-empty">
                        <FiBookOpen size={48} style={{ color: "#94a3b8", marginBottom: "12px" }} />
                        <p>Chưa có chương trình đào tạo nào được chọn hoặc tạo lập.</p>
                        <button className="btn-create" onClick={() => setShowCreateModal(true)} style={{ marginTop: "12px", display: "inline-flex" }}>
                            Tạo chương trình đầu tiên
                        </button>
                    </div>
                </div>
            ) : (
                <div className="admin-table-wrapper">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#1a1a2e" }}>
                            Lộ trình ngành <span style={{ color: "#10b981" }}>{selectedProgram.maNganh}</span> — Khóa <span style={{ color: "#10b981" }}>{selectedProgram.khoaApDung} trở đi</span>
                        </h2>
                        <span className="role-badge badge-student" style={{ padding: "6px 14px", fontWeight: "600" }}>
                            Tổng số: {programDetail?.subjects?.length || 0} môn học
                        </span>
                    </div>

                    {loadingDetail ? (
                        <p className="loading-text">Đang tải lộ trình chi tiết...</p>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
                            {Object.keys(semesters).map(sem => {
                                const semNum = parseInt(sem);
                                const list = semesters[semNum];
                                const totalTC = list.reduce((sum, item) => sum + (item.soTinChi || 0), 0);

                                return (
                                    <div key={semNum} style={{ background: "#ffffff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)", border: "1px solid #f0f0f0", display: "flex", flexDirection: "column", minHeight: "260px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid #f0f0f0", paddingBottom: "10px", marginBottom: "12px" }}>
                                            <h3 style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#1e293b" }}>Học kỳ {semNum}</h3>
                                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: "6px" }}>{totalTC} TC</span>
                                        </div>

                                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                                            {list.length > 0 ? (
                                                list.map(sub => (
                                                    <div key={sub.maMH} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                                                        <div style={{ flex: 1, marginRight: "8px", minWidth: 0 }}>
                                                            <div style={{ fontWeight: "600", fontSize: "12px", color: "#1e293b" }}>{sub.maMH}</div>
                                                            <div style={{ fontSize: "12px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={sub.tenMH}>{sub.tenMH}</div>
                                                        </div>
                                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                                            <span style={{ fontSize: "11px", fontWeight: "600", color: "#10b981", background: "#ecfdf5", padding: "2px 6px", borderRadius: "4px" }}>{sub.soTinChi}TC</span>
                                                            <button 
                                                                onClick={() => handleRemoveSubject(sub.maMH)}
                                                                style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "12px", padding: "4px" }}
                                                                title="Xóa khỏi học kỳ"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p style={{ margin: "auto", fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>Trống</p>
                                            )}
                                        </div>

                                        <button 
                                            className="btn-create" 
                                            onClick={() => openAddSubject(semNum)}
                                            style={{ marginTop: "14px", width: "100%", padding: "8px", justifyContent: "center", fontSize: "12px", height: "auto" }}
                                        >
                                            <FiPlus /> Thêm môn học
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Modal tạo chương trình */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "440px" }}>
                        <div className="modal-header">
                            <h2>Tạo chương trình đào tạo mới</h2>
                            <button className="modal-close" onClick={() => setShowCreateModal(false)}><FiX /></button>
                        </div>
                        <form onSubmit={handleCreateProgram} className="modal-form">
                            <div className="form-group">
                                <label>Chọn ngành học <span className="required">*</span></label>
                                <select value={newNganh} onChange={e => setNewNganh(e.target.value)}>
                                    <option value="CNTT">Công nghệ thông tin</option>
                                    <option value="ATTT">An toàn thông tin</option>
                                    <option value="DTVT">Điện tử viễn thông</option>
                                    <option value="KT">Kinh tế</option>
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label>Khóa áp dụng (Kể từ khóa này trở đi) <span className="required">*</span></label>
                                <input 
                                    type="text" 
                                    value={newKhoa} 
                                    onChange={e => setNewKhoa(e.target.value)} 
                                    placeholder="VD: 2026" 
                                    required 
                                />
                            </div>

                            <div className="form-group">
                                <label>Sao chép dữ liệu môn học từ cựu chương trình (Tùy chọn)</label>
                                <select value={cloneFromID} onChange={e => setCloneFromID(e.target.value)}>
                                    <option value="">-- Không sao chép (tạo khung trống) --</option>
                                    {programs.map(p => (
                                        <option key={p.id} value={p.id}>
                                            Ngành {p.maNganh} — Khóa {p.khoaApDung} trở đi
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowCreateModal(false)}>Hủy</button>
                                <button type="submit" className="btn-submit">Tạo</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal thêm môn học vào học kỳ */}
            {showAddSubjectModal && (
                <div className="modal-overlay" onClick={() => setShowAddSubjectModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "440px" }}>
                        <div className="modal-header">
                            <h2>Thêm môn học vào Học kỳ {addSemesterTarget}</h2>
                            <button className="modal-close" onClick={() => setShowAddSubjectModal(false)}><FiX /></button>
                        </div>
                        <div className="modal-form">
                            <div className="log-modal-search" style={{ marginBottom: "16px" }}>
                                <FiSearch className="log-modal-search-icon" />
                                <input 
                                    type="text" 
                                    placeholder="Tìm mã MH, tên môn học..." 
                                    value={searchSubject} 
                                    onChange={e => setSearchSubject(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "10px 14px 10px 38px",
                                        border: "1.5px solid #d9d9d9",
                                        borderRadius: "10px",
                                        boxSizing: "border-box"
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "2px", fontWeight: "600", fontSize: "14px", color: "#1e293b" }}>Chọn môn học ({filteredSubjectsToSelect.length} môn tìm thấy)</label>
                                <span style={{ fontSize: "11px", color: "#64748b", display: "block", marginBottom: "8px" }}>* Chỉ hiển thị môn chưa được gán vào chương trình hiện tại</span>
                                <div style={{
                                    maxHeight: "180px",
                                    overflowY: "auto",
                                    border: "1.5px solid #e2e8f0",
                                    borderRadius: "10px",
                                    background: "#fff",
                                    boxShadow: "inset 0 1px 2px rgba(0,0,0,0.05)"
                                }}>
                                    {filteredSubjectsToSelect.length > 0 ? (
                                        filteredSubjectsToSelect.map(sub => {
                                            const isSelected = selectedSubjectCode === sub.maMH;
                                            return (
                                                <div 
                                                    key={sub.maMH} 
                                                    onClick={() => setSelectedSubjectCode(sub.maMH)}
                                                    style={{
                                                        padding: "10px 14px",
                                                        cursor: "pointer",
                                                        borderBottom: "1px solid #f1f5f9",
                                                        background: isSelected ? "#eef2ff" : "none",
                                                        color: isSelected ? "#4f46e5" : "#334155",
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "center",
                                                        transition: "all 0.15s ease"
                                                    }}
                                                    className="curriculum-subject-item"
                                                >
                                                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                                        <span style={{ fontWeight: "700", fontSize: "13px" }}>[{sub.maMH}]</span>
                                                        <span style={{ fontSize: "13px" }}>{sub.tenMH}</span>
                                                    </div>
                                                    <span style={{ 
                                                        fontSize: "11px", 
                                                        fontWeight: "600", 
                                                        color: isSelected ? "#4f46e5" : "#64748b", 
                                                        background: isSelected ? "#e0e7ff" : "#f1f5f9", 
                                                        padding: "2px 8px", 
                                                        borderRadius: "6px" 
                                                    }}>
                                                        {sub.soTinChi} TC
                                                    </span>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div style={{ padding: "20px 14px", textAlign: "center", color: "#94a3b8", fontSize: "13px", fontStyle: "italic" }}>
                                            Không tìm thấy môn học nào phù hợp
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="modal-actions" style={{ marginTop: "24px" }}>
                                <button className="btn-cancel" onClick={() => setShowAddSubjectModal(false)}>Hủy</button>
                                <button className="btn-submit" onClick={handleAddSubject} disabled={!selectedSubjectCode}>Thêm</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
