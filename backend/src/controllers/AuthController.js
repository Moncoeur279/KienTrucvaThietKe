const AuthService = require("../services/AuthService");

class AuthController {
    /**
     * POST /api/auth/login
     * Body: { tenTaiKhoan, matKhau }
     */
    async login(req, res) {
        try {
            const { tenTaiKhoan, matKhau } = req.body;

            if (!tenTaiKhoan || !matKhau) {
                return res.status(400).json({
                    message: "Vui lòng nhập tên tài khoản và mật khẩu.",
                });
            }

            const result = await AuthService.login(tenTaiKhoan, matKhau);
            console.log(`🔑 [ĐĂNG NHẬP THÀNH CÔNG] Tài khoản: "${tenTaiKhoan}" | Vai trò: "${result.userData?.vaiTro || 'N/A'}"`);
            return res.json(result);
        } catch (err) {
            console.error("Lỗi đăng nhập:", err.message || err);
            const status = err.status || 500;
            return res.status(status).json({
                message: err.message || "Lỗi server khi đăng nhập.",
            });
        }
    }

    /**
     * GET /api/auth/me
     * Header: Authorization: Bearer <token>
     * Trả thông tin user hiện tại từ token
     */
    async getMe(req, res) {
        try {
            const userData = await AuthService.getMe(req.user);
            return res.json({ user: userData });
        } catch (err) {
            console.error("Lỗi lấy thông tin user:", err.message || err);
            return res.status(500).json({
                message: "Lỗi server khi lấy thông tin người dùng.",
            });
        }
    }

    async changePassword(req, res) {
        try {
            const { oldPassword, newPassword } = req.body;
            if (!oldPassword || !newPassword) return res.status(400).json({ message: "Thiếu mật khẩu cũ hoặc mới." });
            const result = await AuthService.changePassword(req.user.id, oldPassword, newPassword);
            return res.json(result);
        } catch (err) {
            return res.status(err.status || 500).json({ message: err.message || "Lỗi server." });
        }
    }

    async getDashboardStats(req, res) {
        try {
            const stats = await AuthService.getDashboardStats();
            return res.json(stats);
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server." });
        }
    }
}

module.exports = new AuthController();
