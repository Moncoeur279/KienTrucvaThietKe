const AdminService = require("../services/AdminService");

class AdminController {
    /**
     * GET /api/admin/accounts
     * Lấy danh sách tất cả tài khoản
     */
    async getAllAccounts(req, res) {
        try {
            const accounts = await AdminService.getAllAccounts();
            return res.json({ accounts });
        } catch (err) {
            console.error("Lỗi lấy danh sách tài khoản:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * POST /api/admin/accounts
     * Tạo tài khoản mới
     * Body: { tenTaiKhoan, matKhau, vaiTro, sinhVien?, giangVien? }
     */
    async createAccount(req, res) {
        try {
            const result = await AdminService.createAccount(req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Tạo tài khoản",
                "Account",
                `Tạo tài khoản "${result.tenTaiKhoan}" với vai trò ${result.vaiTro}`
            );
            return res.status(201).json({
                message: "Tạo tài khoản thành công.",
                account: result,
            });
        } catch (err) {
            console.error("Lỗi tạo tài khoản:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server khi tạo tài khoản.",
            });
        }
    }

    /**
     * PUT /api/admin/accounts/:id
     * Sửa thông tin tài khoản
     */
    async updateAccount(req, res) {
        try {
            const { id } = req.params;
            const result = await AdminService.updateAccount(parseInt(id), req.body);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Sửa tài khoản",
                "Account",
                `Cập nhật tài khoản "${result.tenTaiKhoan}" (ID: ${id})`
            );
            return res.json({
                message: "Cập nhật tài khoản thành công.",
                account: result,
            });
        } catch (err) {
            console.error("Lỗi cập nhật tài khoản:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server khi cập nhật.",
            });
        }
    }

    /**
     * PUT /api/admin/accounts/:id/status
     * Khóa/Mở khóa tài khoản
     */
    async toggleStatus(req, res) {
        try {
            const { id } = req.params;
            const result = await AdminService.toggleAccountStatus(parseInt(id));
            const action = result.trangThai === "BiKhoa" ? "khóa" : "mở khóa";
            const actionLabel = result.trangThai === "BiKhoa" ? "Khóa tài khoản" : "Mở khóa tài khoản";
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                actionLabel,
                "Account",
                `Đã ${action} tài khoản "${result.tenTaiKhoan}"`
            );
            return res.json({
                message: `Đã ${action} tài khoản "${result.tenTaiKhoan}".`,
                account: result,
            });
        } catch (err) {
            console.error("Lỗi đổi trạng thái:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server.",
            });
        }
    }

    /**
     * PUT /api/admin/accounts/:id/reset-password
     * Reset mật khẩu
     * Body: { newPassword? } — nếu không truyền thì reset về "123456"
     */
    async resetPassword(req, res) {
        try {
            const { id } = req.params;
            const { newPassword } = req.body || {};
            const result = await AdminService.resetPassword(parseInt(id), newPassword);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Reset mật khẩu",
                "Account",
                `Reset mật khẩu tài khoản "${result.tenTaiKhoan}"`
            );
            return res.json(result);
        } catch (err) {
            console.error("Lỗi reset mật khẩu:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server.",
            });
        }
    }

    /**
     * DELETE /api/admin/accounts/:id
     * Xóa tài khoản
     */
    async deleteAccount(req, res) {
        try {
            const { id } = req.params;
            const currentUserId = req.user.id;
            const result = await AdminService.deleteAccount(parseInt(id), currentUserId);
            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                currentUserId,
                "Xóa tài khoản",
                "Account",
                `Đã xóa tài khoản "${result.tenTaiKhoan}" (ID: ${id})`
            );
            return res.json({
                message: `Xóa tài khoản "${result.tenTaiKhoan}" thành công.`,
                id: result.id,
            });
        } catch (err) {
            console.error("Lỗi xóa tài khoản:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server khi xóa tài khoản.",
            });
        }
    }

    async getClasses(req, res) {
        try {
            const classes = await AdminService.getClasses();
            return res.json({ classes });
        } catch (err) {
            console.error("Lỗi lấy danh sách lớp học:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    async getFaculties(req, res) {
        try {
            const faculties = await AdminService.getFaculties();
            return res.json({ faculties });
        } catch (err) {
            console.error("Lỗi lấy danh sách khoa:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }
}

module.exports = new AdminController();
