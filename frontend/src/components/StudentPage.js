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
        let totalCreditsInSemester = 0;   
        let totalCreditsPassed = 0;        
        let totalCreditsGraded = 0;       
        let totalWeighted10 = 0;   

        list.forEach((c) => {
            const { soTinChi, diemTB } = c;
            const credit = soTinChi || 0;
            totalCreditsInSemester += credit;

            if (diemTB !== null && diemTB !== undefined && diemTB !== "" && !isNaN(diemTB)) {
                const score10 = parseFloat(diemTB);
                totalWeighted10 += score10 * credit;
                totalCreditsGraded += credit; 

                if (score10 >= 4.0) {
                    totalCreditsPassed += credit; 
                }
            }
        });

        if (totalCreditsGraded === 0) {
            return { 
                avg10: "-", 
                avg4: "-", 
                totalCredits: totalCreditsInSemester, 
                hasGrades: false,
                weightedSum: 0,
                gradedCredits: 0
            };
        }

        const avg10 = totalWeighted10 / totalCreditsGraded;
        const avg4 = (avg10 / 10) * 4;

        return {
            avg10: parseFloat(avg10.toFixed(2)),
            avg4: parseFloat(avg4.toFixed(2)),
            totalCredits: totalCreditsInSemester, 
            passedCredits: totalCreditsPassed,     
            hasGrades: true,
            weightedSum: totalWeighted10,
            gradedCredits: totalCreditsGraded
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
        if (numA !== numB) return numB - numA;

        const hkA = parseInt(semesterA.replace(/\D/g, "")) || 1;
        const hkB = parseInt(semesterB.replace(/\D/g, "")) || 1;
        return hkB - hkA;
    });

    let cumulativeTotalPassedCredits = 0; 
    let cumulativeWeighted10 = 0;      
    let cumulativeGradedCredits = 0;

    const renderedSemesters = [...groupedData]
        .reverse()
        .map(([key, list]) => {
            const summary = calcSummary(list);

            if (summary.hasGrades && summary.gradedCredits > 0) {
                cumulativeTotalPassedCredits += summary.passedCredits;
                cumulativeWeighted10 += summary.weightedSum;
                cumulativeGradedCredits += summary.gradedCredits;
            }

            let cumulativeAvg10 = "-";
            let cumulativeAvg4 = "-";

            if (cumulativeGradedCredits > 0) {
                const avg10Num = cumulativeWeighted10 / cumulativeGradedCredits;
                cumulativeAvg10 = parseFloat(avg10Num.toFixed(2));
                cumulativeAvg4 = parseFloat(((avg10Num / 10) * 4).toFixed(2));
            }

            const cumulativeLabel = typeof cumulativeAvg10 === "number" 
                ? getGradeLabel(cumulativeAvg10) 
                : "-";

            return {
                key,
                list,
                summary,
                cumulativeCredits: cumulativeTotalPassedCredits,
                cumulativeAvg10,
                cumulativeAvg4,
                cumulativeLabel
            };
        })
        .reverse();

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
                    renderedSemesters.map(({ key, list, summary, cumulativeCredits, cumulativeAvg10, cumulativeAvg4, cumulativeLabel }, idx) => {
                        const [namHoc, hocKi] = key.split(" - ");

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
                                            <th>STT</th>
                                            <th>Mã môn</th>
                                            <th>Tên môn học</th>
                                            <th>Tín chỉ</th>
                                            <th>Điểm CC</th>
                                            <th>Điểm GK</th>
                                            <th>Điểm CK</th>
                                            <th>Điểm TB (10)</th>
                                            <th>Điểm TB (4)</th>
                                            <th>Điểm chữ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map((c, i) => (
                                            <tr key={i}>
                                                <td>{i + 1}</td>
                                                <td>{c.maMH}</td>
                                                <td>{c.tenMH}</td>
                                                <td>{c.soTinChi}</td>
                                                <td>{formatScore(c.diemCC)}</td>
                                                <td>{formatScore(c.diemGK)}</td>
                                                <td>{formatScore(c.diemCK)}</td>
                                                <td>{formatScore(c.diemTB)}</td>
                                                <td>
                                                    {c.diemTB !== null && !isNaN(c.diemTB)
                                                    ? ((c.diemTB / 10) * 4).toFixed(2)
                                                    : "-"}
                                                </td>
                                                <td><b style={{ color: c.diemTB !== null && parseFloat(c.diemTB) < 4.0 ? "#d32f2f" : "#333" }}>{c.xepLoai || "-"}</b></td>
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
                                        - Số tín chỉ đạt học kỳ: <b>{summary.passedCredits}</b>
                                    </p>
                                    <p>
                                        - Xếp loại: <b style={{ color: "#333" }}>
                                            {typeof summary.avg10 === "number" ? getGradeLabel(summary.avg10) : "-"}
                                        </b>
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
                                    <p>
                                        - Xếp loại: <b style={{ color: "#333" }}>
                                            {cumulativeLabel}
                                        </b>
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