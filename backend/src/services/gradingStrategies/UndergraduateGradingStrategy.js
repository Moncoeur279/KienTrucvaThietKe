const GradingStrategy = require("./GradingStrategy");

class UndergraduateGradingStrategy extends GradingStrategy {
    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return Math.round((diemCC * tyLeCC + diemGK * tyLeGK + diemCK * tyLeCK) * 100) / 100;
    }

    getLetterGrade(score, detailGrades) {
        if (score == null) return null;
        if (score >= 8.5) return "A";
        if (score >= 7.0) return "B+";
        if (score >= 5.5) return "B";
        if (score >= 4.0) return "C+";
        if (score >= 3.0) return "C";
        if (score >= 2.0) return "D+";
        if (score >= 1.0) return "D";
        return "F";
    }

    getGPA4(letterGrade) {
        if (!letterGrade) return null;
        const map = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0 };
        return map[letterGrade] ?? null;
    }
}

module.exports = UndergraduateGradingStrategy;
