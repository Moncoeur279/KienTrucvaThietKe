const DiemService = require("../services/DiemService");

class DiemController {
    async getMyClasses(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const classes = await DiemService.getMyClasses(maGV);
            return res.json({ classes });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getStudentsInClass(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await DiemService.getStudentsInClass(req.params.maLopHP, maGV);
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
            const result = await DiemService.updateScores(req.params.maLopHP, maGV, scores);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async publishScores(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await DiemService.publishScores(req.params.maLopHP, maGV, true);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async unpublishScores(req, res) {
        try {
            const maGV = req.user.maGV;
            if (!maGV) return res.status(400).json({ message: "Không tìm thấy mã GV." });
            const result = await DiemService.publishScores(req.params.maLopHP, maGV, false);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new DiemController();
