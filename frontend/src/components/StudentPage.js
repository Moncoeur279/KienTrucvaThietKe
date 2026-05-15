import React, { useState, useEffect } from "react";
import Header from "./Header";
import apiClient from "../services/apiClient";
import "../styles/StudentPage.css";

export default function StudentPage() {
    const userData = JSON.parse(localStorage.getItem("userData")) || {};
    const studentName = userData.hoTen || "Chưa xác định";
    const studentId = userData.mssv || "";

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [selectedHocKy, setSelectedHocKy] = useState("");
    const [selectedNamHoc, setSelectedNamHoc] = useState("");
    const [availableCourses, setAvailableCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [selectedPart, setSelectedPart] = useState("");
    const [reason, setReason] = useState("");

    useEffect(() => {
        if (!studentId) return;

        apiClient.get(`/api/student/${studentId}/scores`)
            .then((res) => {
                if (!res.ok) throw new Error("Lỗi tải dữ liệu điểm");
                return res.json();
            })
            .then((data) => {
                setCourses(data.scores || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setError("Không thể tải điểm. Vui lòng thử lại sau.");
                setLoading(false);
            });
    }, [studentId]);

    const getGradeLabel = (score) => {
        if (score >= 8.5) return "Giỏi";
        if (score >= 7) return "Khá";
        if (score >= 5.5) return "Trung bình";
        if (score >= 4) return "Yếu";
        return "Rớt";
    };

    const formatScore = (score) => {
        if (score === null || score === undefined || isNaN(score)) return "-";
        return parseFloat(score).toFixed(2);
    };

    const calcSummary = (list) => {
        let totalCredits = 0;
        let totalWeighted10 = 0;

        list.forEach((c) => {
            const { soTinChi, diemTB } = c;
            if (diemTB !== null && diemTB !== undefined && !isNaN(diemTB)) {
                totalWeighted10 += diemTB * soTinChi;
                totalCredits += soTinChi;
            }
        });

        if (totalCredits === 0)
            return { avg10: "-", avg4: "-", totalCredits: 0, totalWeighted10: 0 };

        const avg10 = totalWeighted10 / totalCredits;
        const avg4 = (avg10 / 10) * 4;

        return {
            avg10: parseFloat(avg10.toFixed(2)),
            avg4: parseFloat(avg4.toFixed(2)),
            totalCredits,
            totalWeighted10,
        };
    };

    const groupedData = Object.entries(
        courses.reduce((acc, course) => {
            const key = `${course.namHoc} - ${course.hocKi}`;
            if (!acc[key]) acc[key] = [];
            acc[key].push(course);
            return acc;
        }, {})
    ).sort(([a], [b]) => {
        const [yearA, semesterA] = a.split(" - ");
        const [yearB, semesterB] = b.split(" - ");

        const numA = parseInt(yearA.split("-")[0]);
        const numB = parseInt(yearB.split("-")[0]);
        if (numA !== numB) return numA - numB;

        const hkA = parseInt(semesterA.replace(/\D/g, "")) || 1;
        const hkB = parseInt(semesterB.replace(/\D/g, "")) || 1;
        return hkA - hkB;
    });

    let cumulativeCredits = 0;
    let cumulativeWeighted10 = 0;

    const handleRecheck = (semesterKey, coursesInSemester) => {
        const [namHoc, hocKy] = semesterKey.split(" - ");
        setSelectedHocKy(hocKy);
        setSelectedNamHoc(namHoc);
        setAvailableCourses(coursesInSemester);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedCourse("");
        setSelectedPart("");
        setReason("");
    };

    const handleSubmitRecheck = async () => {
        if (!selectedCourse || !selectedPart || !reason.trim()) {
            alert("⚠️ Vui lòng điền đầy đủ thông tin trước khi gửi!");
            return;
        }

        const payload = {
            mssv: studentId,
            hocKy: selectedHocKy,
            namHoc: selectedNamHoc,
            monHoc: selectedCourse,
            phanDiem: selectedPart,
            lyDo: reason,
        };

        try {
            const res = await apiClient.post("/api/phuckhao", payload);
            const data = await res.json();
            if (res.ok) alert("Gửi yêu cầu phúc khảo thành công!");
            else alert("❌ " + (data.message || "Gửi thất bại."));
        } catch (err) {
            console.error(err);
            alert("🚫 Lỗi kết nối server.");
        }

        handleCloseModal();
    };

    if (loading) return <p className="loading">Đang tải dữ liệu...</p>;
    if (error) return <p className="error">{error}</p>;

    return (
        <div className="student-page">
            <Header
                title="Kết quả học tập"
                subtitle={`Sinh viên: ${studentName} (${studentId})`}
                role="grade"
            />

            <section className="table-card">
                {groupedData.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "20px" }}>
                        Chưa có dữ liệu điểm
                    </p>
                ) : (
                    groupedData.map(([key, list], idx) => {
                        const [namHoc, hocKi] = key.split(" - ");
                        const summary = calcSummary(list);

                        cumulativeCredits += summary.totalCredits;
                        cumulativeWeighted10 += summary.totalWeighted10;

                        let cumulativeAvg10 = "-";
                        let cumulativeAvg4 = "-";
                        if (cumulativeCredits > 0 && cumulativeWeighted10 > 0) {
                            const avg10Num = cumulativeWeighted10 / cumulativeCredits;
                            cumulativeAvg10 = parseFloat(avg10Num.toFixed(2));
                            cumulativeAvg4 = parseFloat(((avg10Num / 10) * 4).toFixed(2));
                        }

                        return (
                            <div key={idx} className="semester-section">
                                <div className="semester-header">
                                    <h2 className="semester-title">
                                        Học kỳ {hocKi.replace("Học kỳ ", "")} - Năm học {namHoc}
                                    </h2>
                                </div>

                                <table className="grades-table">
                                    <thead>
                                        <tr>
                                            <th>Mã lớp HP</th>
                                            <th>Mã môn</th>
                                            <th>Tên môn học</th>
                                            <th>Tín chỉ</th>
                                            <th>Điểm CC</th>
                                            <th>Điểm GK</th>
                                            <th>Điểm CK</th>
                                            <th>Điểm TB</th>
                                            <th>Xếp loại</th>
                                            <th>Điểm chữ</th>
                                            <th>Hệ 4</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map((c, i) => (
                                            <tr key={i}>
                                                <td>{c.maLopHP}</td>
                                                <td>{c.maMH}</td>
                                                <td>{c.tenMH}</td>
                                                <td>{c.soTinChi}</td>
                                                <td>{formatScore(c.diemCC)}</td>
                                                <td>{formatScore(c.diemGK)}</td>
                                                <td>{formatScore(c.diemCK)}</td>
                                                <td>{formatScore(c.diemTB)}</td>
                                                <td>
                                                    {c.diemTB !== null && !isNaN(c.diemTB)
                                                        ? getGradeLabel(c.diemTB)
                                                        : "-"}
                                                </td>
                                                <td><b>{c.xepLoai || "-"}</b></td>
                                                <td>{c.diem4 != null ? c.diem4.toFixed(1) : "-"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="semester-summary">
                                    <p>
                                        - Điểm trung bình học kỳ hệ 4:{" "}
                                        <b>{formatScore(summary.avg4)}</b>
                                    </p>
                                    <p>
                                        - Điểm trung bình học kỳ hệ 10:{" "}
                                        <b>{formatScore(summary.avg10)}</b>
                                    </p>
                                    <p>
                                        - Số tín chỉ đạt học kỳ: <b>{summary.totalCredits}</b>
                                    </p>
                                </div>

                                <div className="cumulative-summary">
                                    <p>
                                        - Điểm trung bình tích lũy hệ 4:{" "}
                                        <b>{formatScore(cumulativeAvg4)}</b>
                                    </p>
                                    <p>
                                        - Điểm trung bình tích lũy hệ 10:{" "}
                                        <b>{formatScore(cumulativeAvg10)}</b>
                                    </p>
                                    <p>
                                        - Số tín chỉ tích lũy: <b>{cumulativeCredits}</b>
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </section>
        </div>
    );
}