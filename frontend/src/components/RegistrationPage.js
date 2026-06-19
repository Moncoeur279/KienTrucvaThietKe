import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiBookOpen, FiCheck, FiX, FiClock, FiAlertCircle, FiList } from "react-icons/fi";
import "../styles/RegistrationPage.css";


export default function RegistrationPage() {
    const userData = JSON.parse(localStorage.getItem("userData")) || {};
    const mssv = userData.mssv || "";
    const hoTen = userData.hoTen || "";
    const isFinishedCohort = (parseInt(userData.khoaHoc) || 2022) <= 2022;

    const [activeDot, setActiveDot] = useState(null);
    const [classes, setClasses] = useState([]);
    const [registered, setRegistered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAllClasses, setShowAllClasses] = useState(isFinishedCohort);
    const [curriculumSubjects, setCurriculumSubjects] = useState([]);

    let svSemester = 1;
    if (activeDot && activeDot.namHoc) {
        const startYear = parseInt(activeDot.namHoc.split("-")[0]);
        const studentCohort = parseInt(userData.khoaHoc) || 2022;
        if (!isNaN(startYear)) {
            svSemester = (startYear - studentCohort) * 2 + parseInt(activeDot.hocKy || 1);
        }
    }
    if (svSemester < 1) svSemester = 1;
    if (svSemester > 8) svSemester = 8;

    const fetchData = useCallback(async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            // Lấy chương trình đào tạo của SV
            const curRes = await apiClient.get("/api/student/curriculum");
            const curData = await curRes.json();
            if (curRes.ok) {
                setCurriculumSubjects(curData.subjects || []);
            }

            // Lấy đợt ĐK đang mở
            const dotRes = await apiClient.get("/api/dangkyhoc/dot/active");
            const dotData = await dotRes.json();
            setActiveDot(dotData.dot);

            if (dotData.dot) {
                const { hocKy, namHoc } = dotData.dot;
                // Lấy lớp HP có thể ĐK
                const clsRes = await apiClient.get(`/api/dangkyhoc/classes?hocKy=${hocKy}&namHoc=${namHoc}`);
                const clsData = await clsRes.json();
                setClasses(clsData.classes || []);

                // Lấy danh sách đã ĐK
                const regRes = await apiClient.get(`/api/dangkyhoc/registered/${mssv}?hocKy=${hocKy}&namHoc=${namHoc}`);
                const regData = await regRes.json();
                setRegistered(regData.registered || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    }, [mssv]);

    useEffect(() => { fetchData(false); }, [fetchData]);

    const registeredMaLopHP = registered.map(r => r.maLopHP);
    const totalCredits = registered.reduce((sum, r) => sum + (r.soTinChi || 0), 0);

    const handleRegister = async (maLopHP) => {
        try {
            const res = await apiClient.post("/api/dangkyhoc/register", { mssv, maLopHP });
            const data = await res.json();
            if (res.ok) {
                fetchData(true);
            } else {
                alert("❌ " + (data.message || "Lỗi đăng ký."));
            }
        } catch (err) {
            alert("🚫 " + (err.message || "Lỗi kết nối."));
        }
    };

    const handleUnregister = async (maLopHP) => {
        if (!window.confirm("Xác nhận hủy đăng ký lớp này?")) return;
        try {
            const res = await apiClient.delete("/api/dangkyhoc/unregister", { mssv, maLopHP });
            const data = await res.json();
            if (res.ok) {
                fetchData(true);
            } else {
                alert("❌ " + (data.message || "Lỗi hủy."));
            }
        } catch (err) {
            alert("🚫 " + (err.message || "Lỗi kết nối."));
        }
    };

    const getThuLabel = (thu) => {
        const days = { 2: "Thứ 2", 3: "Thứ 3", 4: "Thứ 4", 5: "Thứ 5", 6: "Thứ 6", 7: "Thứ 7", 8: "CN" };
        return days[thu] || `Thứ ${thu}`;
    };

    const semesterSubjects = curriculumSubjects
        .filter(s => s.hocKyGoiY === svSemester)
        .map(s => s.maMH);

    const filteredClasses = classes.filter(c => {
        const matchesSearch =
            (c.tenMH || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.maMH || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.maLopHP || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.giangVien || "").toLowerCase().includes(searchTerm.toLowerCase());

        if (!matchesSearch) return false;

        if (!showAllClasses) {
            return semesterSubjects.includes(c.maMH);
        }
        return true;
    });

    if (loading) return <p className="loading-centered">Đang tải...</p>;

    return (
        <div className="reg-page">
            <Header title="Đăng ký học phần" subtitle={`Sinh viên: ${hoTen} (${mssv})`} />

            {!activeDot ? (
                <div className="reg-no-dot">
                    <FiAlertCircle size={48} />
                    <h2>Chưa có đợt đăng ký nào đang mở</h2>
                    <p>Vui lòng quay lại khi có đợt đăng ký mới.</p>
                </div>
            ) : (
                <>
                    <div className="reg-info-bar">
                        <div className="reg-info-item">
                            <FiClock />
                            <span>Đợt ĐK: HK{activeDot.hocKy} - {activeDot.namHoc}</span>
                        </div>
                        <div className="reg-info-item">
                            <FiBookOpen />
                            <span>Đã ĐK: <b>{registered.length}</b> môn — <b>{totalCredits}</b>/{activeDot.soTinChiToiDa || "∞"} TC</span>
                        </div>
                    </div>

                    <div className="reg-section">
                        <div className="section-header classes-section-header">
                            <div className="header-title-container">
                                <h2 className="section-title title-no-margin">
                                    <FiBookOpen className="icon-margin" /> Danh sách lớp học phần
                                </h2>
                            </div>
                            <div className="header-actions-container">
                                {!isFinishedCohort && (
                                    <label className="show-all-label">
                                        <input
                                            type="checkbox"
                                            checked={showAllClasses}
                                            onChange={(e) => setShowAllClasses(e.target.checked)}
                                            className="show-all-checkbox"
                                        />
                                        Hiển thị toàn bộ lớp đang mở
                                    </label>
                                )}
                                <input
                                    className="reg-search"
                                    type="text"
                                    placeholder="Tìm môn, mã lớp, giảng viên..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="reg-table-wrap">
                            <table className="reg-table">
                                <thead>
                                    <tr>
                                        <th>Mã lớp HP</th>
                                        <th>Mã MH</th>
                                        <th>Tên môn học</th>
                                        <th>TC</th>
                                        <th>Giảng viên</th>
                                        <th>Lịch học</th>
                                        <th>Phòng</th>
                                        <th>Sĩ số</th>
                                        <th className="th-center">Chọn ĐK</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(() => {
                                        const registeredMaMH = registered.map(r => r.maMH);
                                        const sortedFilteredClasses = [...filteredClasses].sort((a, b) => {
                                            if (a.maMH !== b.maMH) {
                                                return a.maMH.localeCompare(b.maMH);
                                            }
                                            return a.maLopHP.localeCompare(b.maLopHP);
                                        });

                                        return sortedFilteredClasses.length > 0 ? sortedFilteredClasses.map((c) => {
                                            const isReg = registeredMaLopHP.includes(c.maLopHP);
                                            const isFull = c.conLai <= 0;
                                            const hasRegisteredOther = !isReg && registeredMaMH.includes(c.maMH);
                                            const isDisabled = (!isReg && isFull) || hasRegisteredOther;

                                            return (
                                                <tr key={c.maLopHP} className={isReg ? "row-registered" : isFull ? "row-full" : hasRegisteredOther ? "row-disabled" : ""}>
                                                    <td className="td-bold">{c.maLopHP}</td>
                                                    <td>{c.maMH}</td>
                                                    <td>{c.tenMH}</td>
                                                    <td>{c.soTinChi}</td>
                                                    <td>{c.giangVien}</td>
                                                    <td>{c.thu ? `${getThuLabel(c.thu)}, T${c.tietBatDau}-${c.tietKetThuc}` : "-"}</td>
                                                    <td>{c.phongHoc || "-"}</td>
                                                    <td>
                                                        <span className={`slot-badge ${isFull ? "slot-full" : "slot-open"}`}>
                                                            {c.siSoHienTai}/{c.siSoToiDa || "∞"}
                                                        </span>
                                                    </td>
                                                    <td className="td-center">
                                                        <div className="checkbox-cell-wrapper">
                                                            <label className={`checkbox-container ${isDisabled ? 'checkbox-disabled' : ''}`}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isReg}
                                                                    disabled={isDisabled}
                                                                    onChange={() => {
                                                                        if (isReg) {
                                                                            handleUnregister(c.maLopHP);
                                                                        } else {
                                                                            handleRegister(c.maLopHP);
                                                                        }
                                                                    }}
                                                                />
                                                                <span className="custom-checkbox">
                                                                    {isReg && <FiCheck size={14} className="checkbox-check-icon" />}
                                                                </span>
                                                            </label>
                                                            {isFull && !isReg && <span className="status-text-full">Hết chỗ</span>}
                                                            {hasRegisteredOther && <span className="status-text-disabled" style={{ color: "#777", fontSize: "11px", marginLeft: "8px" }}>Đã ĐK lớp khác</span>}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }) : (
                                            <tr>
                                                <td colSpan="9" className="no-classes-cell">
                                                    Không tìm thấy lớp HP nào.
                                                </td>
                                            </tr>
                                        );
                                    })()}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {registered.length > 0 && (
                        <div className="reg-section" style={{ marginTop: "24px" }}>
                            <h2 className="section-title">
                                <FiList className="icon-margin" /> Môn đã đăng ký
                            </h2>
                            <div className="reg-table-wrap">
                                <table className="reg-table">
                                    <thead>
                                        <tr>
                                            <th>Mã lớp HP</th>
                                            <th>Mã MH</th>
                                            <th>Tên môn học</th>
                                            <th>TC</th>
                                            <th>Giảng viên</th>
                                            <th>Lịch học</th>
                                            <th>Phòng</th>
                                            <th className="th-center">Hủy chọn</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {registered.map((r) => (
                                            <tr key={r.maLopHP}>
                                                <td className="td-bold">{r.maLopHP}</td>
                                                <td>{r.maMH}</td>
                                                <td>{r.tenMH}</td>
                                                <td>{r.soTinChi} TC</td>
                                                <td>{r.giangVien}</td>
                                                <td>{r.thu ? `${getThuLabel(r.thu)}, T${r.tietBatDau}-${r.tietKetThuc}` : "-"}</td>
                                                <td>{r.phongHoc || "-"}</td>
                                                <td className="td-center">
                                                    <button
                                                        className="btn-unreg-action"
                                                        onClick={() => handleUnregister(r.maLopHP)}
                                                        title="Hủy đăng ký"
                                                    >
                                                        <FiX />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr className="reg-table-summary">
                                            <td colSpan="3" className="summary-label">Tổng số tín chỉ đã đăng ký:</td>
                                            <td className="summary-value" colSpan="5">
                                                <strong>{totalCredits}</strong> / {activeDot.soTinChiToiDa || "25"} TC
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
