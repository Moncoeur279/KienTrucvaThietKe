const UndergraduateGradingStrategy = require("../src/services/gradingStrategies/UndergraduateGradingStrategy");
const GradingStrategyFactory = require("../src/services/gradingStrategies/GradingStrategyFactory");

describe("UNIT TEST: UndergraduateGradingStrategy (Chiến lược tính điểm Đại học)", () => {
    let strategy;

    beforeAll(() => {
        strategy = new UndergraduateGradingStrategy();
    });

    describe("calculateAverage - Tính điểm trung bình theo trọng số", () => {
        test("Tính đúng điểm trung bình với trọng số CC=0.1, GK=0.3, CK=0.6", () => {
            // 9.0*0.1 + 8.5*0.3 + 8.0*0.6 = 0.9 + 2.55 + 4.8 = 8.25
            const result = strategy.calculateAverage(9.0, 8.5, 8.0, 0.1, 0.3, 0.6);
            expect(result).toBe(8.25);
            console.log("   ✅ [PASS] UNIT - GRADE01: Tính điểm trung bình theo trọng số chính xác (8.25)");
        });

        test("Làm tròn đến 2 chữ số thập phân", () => {
            // 7.333*0.3 + 7.333*0.3 + 7.333*0.4 = 7.333 -> 7.33
            const result = strategy.calculateAverage(7.333, 7.333, 7.333, 0.3, 0.3, 0.4);
            expect(result).toBe(7.33);
            console.log("   ✅ [PASS] UNIT - GRADE02: Làm tròn điểm đến 2 chữ số thập phân");
        });

        test("Trả về null khi thiếu điểm chuyên cần (diemCC = null)", () => {
            expect(strategy.calculateAverage(null, 8.5, 8.0, 0.1, 0.3, 0.6)).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE03: Trả về null khi thiếu điểm CC");
        });

        test("Trả về null khi thiếu điểm giữa kỳ (diemGK = null)", () => {
            expect(strategy.calculateAverage(9.0, null, 8.0, 0.1, 0.3, 0.6)).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE04: Trả về null khi thiếu điểm GK");
        });

        test("Trả về null khi thiếu điểm cuối kỳ (diemCK = null)", () => {
            expect(strategy.calculateAverage(9.0, 8.5, null, 0.1, 0.3, 0.6)).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE05: Trả về null khi thiếu điểm CK");
        });

        test("Xử lý đúng khi điểm bằng 0 (không nhầm với null)", () => {
            // 0*0.1 + 0*0.3 + 0*0.6 = 0
            expect(strategy.calculateAverage(0, 0, 0, 0.1, 0.3, 0.6)).toBe(0);
            console.log("   ✅ [PASS] UNIT - GRADE06: Điểm 0 được tính đúng (khác null)");
        });
    });

    describe("getLetterGrade - Quy đổi điểm số sang điểm chữ", () => {
        const cases = [
            [9.5, "A+"], [9.0, "A+"],
            [8.9, "A"], [8.5, "A"],
            [8.4, "B+"], [8.0, "B+"],
            [7.9, "B"], [7.0, "B"],
            [6.9, "C+"], [6.5, "C+"],
            [6.4, "C"], [5.5, "C"],
            [5.4, "D+"], [5.0, "D+"],
            [4.9, "D"], [4.0, "D"],
            [3.9, "F"], [0, "F"],
        ];

        test.each(cases)("Điểm %p quy đổi thành điểm chữ %p", (score, expected) => {
            expect(strategy.getLetterGrade(score)).toBe(expected);
        });

        test("Trả về null khi điểm là null", () => {
            expect(strategy.getLetterGrade(null)).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE07: Quy đổi điểm chữ theo ngưỡng và xử lý null");
        });
    });

    describe("getGPA4 - Quy đổi điểm chữ sang hệ 4", () => {
        const cases = [
            ["A+", 4.0], ["A", 3.7], ["B+", 3.5], ["B", 3.0], ["C+", 2.5],
            ["C", 2.0], ["D+", 1.5], ["D", 1.0], ["F", 0.0],
        ];

        test.each(cases)("Điểm chữ %p quy đổi hệ 4 thành %p", (letter, expected) => {
            expect(strategy.getGPA4(letter)).toBe(expected);
        });

        test("Trả về null khi điểm chữ rỗng/null", () => {
            expect(strategy.getGPA4(null)).toBeNull();
            expect(strategy.getGPA4("")).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE08: Quy đổi hệ 4 và xử lý giá trị rỗng");
        });

        test("Trả về null với điểm chữ không hợp lệ", () => {
            expect(strategy.getGPA4("Z")).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE09: Trả về null với điểm chữ không tồn tại");
        });
    });

    describe("getGradeLabel - Xếp loại học lực học phần", () => {
        const labelCases = [
            [9.5, "Xuất sắc"], [9.0, "Xuất sắc"],
            [8.9, "Giỏi"], [8.5, "Giỏi"],
            [8.4, "Khá"], [7.0, "Khá"],
            [6.9, "Trung bình"], [5.5, "Trung bình"],
            [5.4, "Yếu"], [4.0, "Yếu"],
            [3.9, "Rớt"], [0, "Rớt"]
        ];

        test.each(labelCases)("Điểm %p xếp loại thành %p", (score, expected) => {
            expect(strategy.getGradeLabel(score)).toBe(expected);
        });

        test("Trả về null khi điểm là null", () => {
            expect(strategy.getGradeLabel(null)).toBeNull();
            console.log("   ✅ [PASS] UNIT - GRADE09b: Xếp loại học lực theo chiến lược và xử lý null");
        });
    });

    describe("GradingStrategyFactory - Factory chọn chiến lược", () => {
        test("Trả về một instance của UndergraduateGradingStrategy", () => {
            const s = GradingStrategyFactory.getStrategy("BAS1301", "CNTT");
            expect(s).toBeInstanceOf(UndergraduateGradingStrategy);
            console.log("   ✅ [PASS] UNIT - GRADE10: Factory trả về đúng chiến lược Đại học");
        });

        test("Tái sử dụng cùng một instance (singleton)", () => {
            const s1 = GradingStrategyFactory.getStrategy();
            const s2 = GradingStrategyFactory.getStrategy("X", "Y");
            expect(s1).toBe(s2);
            console.log("   ✅ [PASS] UNIT - GRADE11: Factory dùng chung 1 instance (singleton)");
        });
    });
});
