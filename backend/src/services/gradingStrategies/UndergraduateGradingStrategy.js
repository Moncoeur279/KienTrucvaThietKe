const GradingStrategy = require("./GradingStrategy");

class UndergraduateGradingStrategy extends GradingStrategy {
    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return Math.round((diemCC * tyLeCC + diemGK * tyLeGK + diemCK * tyLeCK) * 100) / 100;
    }

    getLetterGrade(score, detailGrades) {
        if (score == null) return null;
        if (score >= 9.0) return "A+";
        if (score >= 8.5) return "A";
        if (score >= 8.0) return "B+";
        if (score >= 7.0) return "B";
        if (score >= 6.5) return "C+";
        if (score >= 5.5) return "C";
        if (score >= 5.0) return "D+";
        if (score >= 4.0) return "D";
        return "F";
    }

    getGPA4(letterGrade) {
        if (!letterGrade) return null;
        const map = { "A+": 4.0, A: 3.7, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0.0 };
        return map[letterGrade] ?? null;
    }

    getGradeLabel(score) {
        if (score == null) return null;
        if (score >= 9.0) return "Xuất sắc";
        if (score >= 8.5) return "Giỏi";
        if (score >= 7.0) return "Khá";
        if (score >= 5.5) return "Trung bình";
        if (score >= 4.0) return "Yếu";
        return "Rớt";
    }
}

module.exports = UndergraduateGradingStrategy;
