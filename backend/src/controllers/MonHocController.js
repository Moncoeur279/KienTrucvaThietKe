const MonHocService = require("../services/MonHocService");

class MonHocController {
    async getAll(req, res) {
        try {
            const list = await MonHocService.getAll();
            return res.json({ monHocs: list });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async create(req, res) {
        try {
            const result = await MonHocService.create(req.body);
            return res.status(201).json({ message: "Tạo môn học thành công.", monHoc: result });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async update(req, res) {
        try {
            const result = await MonHocService.update(req.params.maMH, req.body);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async addPrerequisite(req, res) {
        try {
            const { maMHTienQuyet } = req.body;
            if (!maMHTienQuyet) return res.status(400).json({ message: "Thiếu mã MH tiên quyết." });
            const result = await MonHocService.addPrerequisite(req.params.maMH, maMHTienQuyet);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async removePrerequisite(req, res) {
        try {
            const result = await MonHocService.removePrerequisite(req.params.maMH, req.params.maMHTQ);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new MonHocController();
