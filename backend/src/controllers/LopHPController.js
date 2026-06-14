const LopHPService = require("../services/LopHPService");

class LopHPController {
    async getAll(req, res) {
        try {
            const list = await LopHPService.getAll(req.query);
            return res.json({ lopHPs: list });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async create(req, res) {
        try {
            const result = await LopHPService.create(req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Tạo lớp học phần",
                "LopHP",
                `Mở lớp học phần "${result.maLopHP}" cho môn "${result.maMH}"`
            );
            console.log(`🏫 [TẠO LỚP HP] Lớp: "${result.maLopHP}" | Môn: "${result.maMH}" | GV: "${result.maGV}" bởi Admin ID: ${req.user.id}`);
            return res.status(201).json({ message: "Tạo lớp HP thành công.", lopHP: result });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async update(req, res) {
        try {
            const result = await LopHPService.update(req.params.maLopHP, req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Sửa lớp học phần",
                "LopHP",
                `Cập nhật thông tin lớp học phần "${req.params.maLopHP}"`
            );
            console.log(`📝 [CẬP NHẬT LỚP HP] Lớp: "${req.params.maLopHP}" bởi Admin ID: ${req.user.id}`);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async delete(req, res) {
        try {
            const result = await LopHPService.delete(req.params.maLopHP);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa lớp học phần",
                "LopHP",
                `Xóa lớp học phần "${req.params.maLopHP}"`
            );
            console.log(`🗑️ [XÓA LỚP HP] Lớp: "${req.params.maLopHP}" bởi Admin ID: ${req.user.id}`);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async getAllGiangVien(req, res) {
        try {
            const list = await LopHPService.getAllGiangVien();
            return res.json({ giangViens: list });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getAllMonHoc(req, res) {
        try {
            const list = await LopHPService.getAllMonHoc();
            return res.json({ monHocs: list });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getNhatKy(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 50;
            const result = await LopHPService.getNhatKy(page, limit);
            return res.json(result);
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getStudentsInClass(req, res) {
        try {
            const TeacherService = require("../services/TeacherService");
            const result = await TeacherService.getStudentsInClass(req.params.maLopHP, null, false);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new LopHPController();
