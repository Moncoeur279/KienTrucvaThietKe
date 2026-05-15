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
            return res.status(201).json({ message: "Tạo lớp HP thành công.", lopHP: result });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async update(req, res) {
        try {
            const result = await LopHPService.update(req.params.maLopHP, req.body);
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
}

module.exports = new LopHPController();
