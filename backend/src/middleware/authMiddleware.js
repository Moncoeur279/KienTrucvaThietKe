const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * Middleware xác thực JWT token
 * - Đọc token từ header Authorization: Bearer <token>
 * - Verify và gắn payload vào req.user
 */
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Không tìm thấy token xác thực. Vui lòng đăng nhập.",
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Gắn thông tin user vào request
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Token đã hết hạn. Vui lòng đăng nhập lại.",
            });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                message: "Token không hợp lệ.",
            });
        }
        return res.status(500).json({ message: "Lỗi xác thực token." });
    }
};

/**
 * Middleware phân quyền theo vai trò
 * @param  {...string} roles - Danh sách vai trò được phép (VD: "Admin", "GiangVien", "SinhVien")
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Chưa xác thực. Vui lòng đăng nhập.",
            });
        }

        if (!roles.includes(req.user.vaiTro)) {
            return res.status(403).json({
                message: `Bạn không có quyền truy cập. Yêu cầu vai trò: ${roles.join(" hoặc ")}.`,
            });
        }

        next();
    };
};

module.exports = { verifyToken, requireRole };
