import React, { useState, useEffect, useCallback } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import { FiBookOpen, FiCheck, FiX, FiClock, FiAlertCircle } from "react-icons/fi";
import "../styles/RegistrationPage.css";

export default function RegistrationPage() {
    const userData = JSON.parse(localStorage.getItem("userData")) || {};
    const mssv = userData.mssv || "";
    const hoTen = userData.hoTen || "";

    const [activeDot, setActiveDot] = useState(null);
    const [classes, setClasses] = useState([]);
    const [registered, setRegistered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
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
            setLoading(false);
        }
    }, [mssv]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const registeredMaLopHP = registered.map(r => r.maLopHP);
    const totalCredits = registered.reduce((sum, r) => sum + (r.soTinChi || 0), 0);

    const handleRegister = async (maLopHP) => {
        try {
            const res = await apiClient.post("/api/dangkyhoc/register", { mssv, maLopHP });
            const data = await res.json();
            if (res.ok) {
                alert("✅ " + data.message);
                fetchData();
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
            const response = await fetch("http://localhost:3030/api/dangkyhoc/unregister", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({ mssv, maLopHP }),
            });
            const data = await response.json();
            if (response.ok) {
                alert("✅ " + data.message);
                fetchData();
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

    const filteredClasses = classes.filter(c =>
        (c.tenMH || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.maMH || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.maLopHP || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.giangVien || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <p style={{ textAlign: "center", padding: 40 }}>Đang tải...</p>;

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
                    {/* Info bar */}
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

                    {/* Registered section */}
                    {registered.length > 0 && (
                        <div className="reg-section">
                            <h2 className="section-title">📋 Môn đã đăng ký</h2>
                            <div className="reg-cards">
                                {registered.map((r) => (
                                    <div key={r.maLopHP} className="reg-card registered-card">
                                        <div className="reg-card-top">
                                            <span className="reg-card-code">{r.maLopHP}</span>
                                            <button className="btn-unreg" onClick={() => handleUnregister(r.maLopHP)} title="Hủy ĐK">
                                                <FiX />
                                            </button>
                                        </div>
                                        <h3>{r.tenMH}</h3>
                                        <div className="reg-card-details">
                                            <span>{r.soTinChi} TC</span>
                                            <span>{r.giangVien}</span>
                                            {r.thu && <span>{getThuLabel(r.thu)}, Tiết {r.tietBatDau}-{r.tietKetThuc}</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Available classes */}
                    <div className="reg-section">
                        <div className="section-header">
                            <h2 className="section-title">📚 Danh sách lớp học phần</h2>
                            <input
                                className="reg-search"
                                type="text"
                                placeholder="Tìm môn, mã lớp, giảng viên..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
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
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredClasses.length > 0 ? filteredClasses.map((c) => {
                                        const isReg = registeredMaLopHP.includes(c.maLopHP);
                                        const isFull = c.conLai <= 0;
                                        return (
                                            <tr key={c.maLopHP} className={isReg ? "row-registered" : isFull ? "row-full" : ""}>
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
                                                <td>
                                                    {isReg ? (
                                                        <span className="status-registered"><FiCheck /> Đã ĐK</span>
                                                    ) : isFull ? (
                                                        <span className="status-full">Hết chỗ</span>
                                                    ) : (
                                                        <button className="btn-reg" onClick={() => handleRegister(c.maLopHP)}>
                                                            Đăng ký
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr><td colSpan="9" style={{ textAlign: "center", padding: 30, color: "#999" }}>Không tìm thấy lớp HP nào.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
