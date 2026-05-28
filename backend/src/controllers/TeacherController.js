const TeacherService = require("../services/TeacherService");

class TeacherController {
    async getSubjects(req, res) {
        try {
            const { maGV } = req.params;
            const data = await TeacherService.getSubjects(maGV);
            console.log(JSON.stringify(data, null, 2));
            res.json(data);
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }

    async getClassesBySubject(req, res) {
        try {
            const { maGV, maMH } = req.params;
            const data = await TeacherService.getClassesBySubject(maGV, maMH);
            console.log(JSON.stringify(data, null, 2));
            res.json(data);
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }

    async getStudents(req, res) {
        try {
            const { maLopHP } = req.params;
            console.log(`>>> Gọi getStudents với maLopHP="${maLopHP}"`);
            const data = await TeacherService.getStudents(maLopHP);
            console.log(`>>> Tìm thấy ${data.length} sinh viên`);
            res.json(data);
        } catch (err) {
            console.error("[ERROR getStudents]", err);
            res.status(500).json({ message: err.message });
        }
    }

    async updateScore(req, res) {
        try {
            const { id } = req.params;
            const { diemCC, diemGK, diemCK } = req.body;
            const result = await TeacherService.updateScore(id, diemCC, diemGK, diemCK);
            res.json({ message: "Cập nhật điểm thành công", result });
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }

    async publish(req, res) {
        try {
            const { maLopHP } = req.params;
            const result = await TeacherService.publish(maLopHP);
            res.json({ message: "Công bố điểm thành công", result });
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    };

    async getTyle(req, res) {
        try {
            const { maMH } = req.params;
            const tyle = await TeacherService.getTyLeByMaMH(maMH);
            console.log(`tỷ lệ của môn ${maMH} là: ${tyle}`);
            res.json(tyle);
        } catch (err) {
            console.error("[ERROR getTyLe]", err);
            res.status(500).json({ message: "Lỗi lấy tỷ lệ điểm" });
        }
    };

    // DiemController methods merged:
    async getMyClasses(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const classes = await TeacherService.getMyClasses(maGV);
            return res.json({ classes });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getStudentsInClass(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await TeacherService.getStudentsInClass(req.params.maLopHP, maGV);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async updateScores(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const { scores } = req.body;
            if (!scores || !Array.isArray(scores)) return res.status(400).json({ message: "Dữ liệu điểm không hợp lệ." });
            const result = await TeacherService.updateScores(req.params.maLopHP, maGV, scores);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async publishScores(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await TeacherService.publishScores(req.params.maLopHP, maGV, true);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Công bố điểm",
                "LopHP",
                `Giảng viên ${maGV} công bố điểm lớp học phần "${req.params.maLopHP}"`
            );
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async unpublishScores(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await TeacherService.publishScores(req.params.maLopHP, maGV, false);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Hủy công bố điểm",
                "LopHP",
                `Giảng viên ${maGV} hủy công bố điểm lớp học phần "${req.params.maLopHP}"`
            );
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new TeacherController();
