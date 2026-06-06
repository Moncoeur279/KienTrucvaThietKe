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
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Tạo môn học",
                "MonHoc",
                `Tạo môn học "${result.tenMH}" (Mã MH: ${result.maMH})`
            );
            return res.status(201).json({ message: "Tạo môn học thành công.", monHoc: result });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async update(req, res) {
        try {
            const result = await MonHocService.update(req.params.maMH, req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Sửa môn học",
                "MonHoc",
                `Cập nhật môn học mã "${req.params.maMH}"`
            );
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
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Gán môn tiên quyết",
                "MonHocTienQuyet",
                `Gán môn tiên quyết "${maMHTienQuyet}" cho môn "${req.params.maMH}"`
            );
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async removePrerequisite(req, res) {
        try {
            const result = await MonHocService.removePrerequisite(req.params.maMH, req.params.maMHTQ);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa môn tiên quyết",
                "MonHocTienQuyet",
                `Xóa môn tiên quyết "${req.params.maMHTQ}" của môn "${req.params.maMH}"`
            );
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async delete(req, res) {
        try {
            const result = await MonHocService.delete(req.params.maMH);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa môn học",
                "MonHoc",
                `Xóa môn học mã "${req.params.maMH}"`
            );
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new MonHocController();
