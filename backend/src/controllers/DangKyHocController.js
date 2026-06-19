const DangKyHocService = require("../services/DangKyHocService");

class DangKyHocController {
    async getActiveDot(req, res) {
        try {
            const dot = await DangKyHocService.getActiveDot(req.user);
            return res.json({ dot });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getAllDots(req, res) {
        try {
            const dots = await DangKyHocService.getAllDots();
            return res.json({ dots });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getCohorts(req, res) {
        try {
            const cohorts = await DangKyHocService.getCohorts();
            return res.json({ cohorts });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async createDot(req, res) {
        try {
            const dot = await DangKyHocService.createDot(req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Tạo đợt đăng ký",
                "DotDangKy",
                `Tạo đợt đăng ký Học kỳ ${dot.hocKy} - Năm học ${dot.namHoc}`
            );
            console.log(`[TẠO ĐỢT ĐĂNG KÝ] HK${dot.hocKy} (${dot.namHoc}) | Khóa: "${dot.khoaHoc}" bởi Admin ID: ${req.user.id}`);
            return res.status(201).json({ message: "Tạo đợt đăng ký thành công.", dot });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async updateDot(req, res) {
        try {
            const result = await DangKyHocService.updateDot(parseInt(req.params.id), req.body);
            const { dotInfo } = result;
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Sửa đợt đăng ký",
                "DotDangKy",
                `Cập nhật đợt đăng ký Học kỳ ${dotInfo.hocKy} - Năm học ${dotInfo.namHoc} (Khóa ${dotInfo.khoaHoc})`
            );
            return res.json({ message: result.message });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async deleteDot(req, res) {
        try {
            const result = await DangKyHocService.deleteDot(parseInt(req.params.id));
            const { dotInfo } = result;
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa đợt đăng ký",
                "DotDangKy",
                `Xóa đợt đăng ký Học kỳ ${dotInfo.hocKy} - Năm học ${dotInfo.namHoc} (Khóa ${dotInfo.khoaHoc})`
            );
            return res.json({ message: result.message });
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async getAvailableClasses(req, res) {
        try {
            const { hocKy, namHoc } = req.query;
            if (!hocKy || !namHoc) return res.status(400).json({ message: "Thiếu hocKy/namHoc." });
            const classes = await DangKyHocService.getAvailableClasses(parseInt(hocKy), namHoc);
            return res.json({ classes });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getRegisteredClasses(req, res) {
        try {
            const { mssv } = req.params;
            if (req.user && req.user.vaiTro === "SinhVien" && req.user.mssv !== mssv) {
                return res.status(403).json({ message: "Bạn không có quyền xem thông tin của sinh viên khác." });
            }
            const { hocKy, namHoc } = req.query;
            if (!hocKy || !namHoc) return res.status(400).json({ message: "Thiếu hocKy/namHoc." });
            const registered = await DangKyHocService.getRegisteredClasses(mssv, parseInt(hocKy), namHoc);
            return res.json({ registered });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async register(req, res) {
        try {
            const { mssv, maLopHP } = req.body;
            if (req.user && req.user.vaiTro === "SinhVien" && req.user.mssv !== mssv) {
                return res.status(403).json({ message: "Bạn không có quyền đăng ký học cho sinh viên khác." });
            }
            if (!mssv || !maLopHP) return res.status(400).json({ message: "Thiếu thông tin." });
            const result = await DangKyHocService.register(mssv, maLopHP);
            console.log(`✍️ [ĐĂNG KÝ HỌC] SV: "${mssv}" đăng ký lớp: "${maLopHP}" thành công`);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async unregister(req, res) {
        try {
            const { mssv, maLopHP } = req.body;
            if (req.user && req.user.vaiTro === "SinhVien" && req.user.mssv !== mssv) {
                return res.status(403).json({ message: "Bạn không có quyền hủy đăng ký học cho sinh viên khác." });
            }
            if (!mssv || !maLopHP) return res.status(400).json({ message: "Thiếu thông tin." });
            const result = await DangKyHocService.unregister(mssv, maLopHP);
            console.log(`❌ [HỦY ĐĂNG KÝ HỌC] SV: "${mssv}" hủy đăng ký lớp: "${maLopHP}" thành công`);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }
}

module.exports = new DangKyHocController();
