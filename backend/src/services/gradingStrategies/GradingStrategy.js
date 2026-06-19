class GradingStrategy {
    /**
     * Tính điểm trung bình dựa trên điểm thành phần và tỷ lệ trọng số
     */
    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        throw new Error("Method 'calculateAverage()' must be implemented.");
    }

    /**
     * Quy đổi điểm trung bình sang điểm chữ
     */
    getLetterGrade(score, detailGrades) {
        throw new Error("Method 'getLetterGrade()' must be implemented.");
    }

    /**
     * Quy đổi điểm chữ sang điểm hệ 4
     */
    getGPA4(letterGrade) {
        throw new Error("Method 'getGPA4()' must be implemented.");
    }

    /**
     * Quy đổi điểm trung bình sang xếp loại học tập (Giỏi, Khá, Trung bình...)
     */
    getGradeLabel(score) {
        throw new Error("Method 'getGradeLabel()' must be implemented.");
    }
}

module.exports = GradingStrategy;
