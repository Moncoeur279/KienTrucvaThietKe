const express = require("express");
const dotenv = require("dotenv");
const corsConfig = require("./config/corsConfig");
const { connectDB } = require("./config/dbConfig");

require("./models");

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3030;

// MIDDLEWARE
app.use(corsConfig);
app.use(express.json());

// REQUEST LOGGING MIDDLEWARE
app.use((req, res, next) => {
    const start = Date.now();
    const { method, url, ip } = req;
    res.on("finish", () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        
        let statusColor = "\x1b[32m"; // Xanh lá cho 2xx (Thành công)
        if (status >= 300 && status < 400) {
            statusColor = "\x1b[36m"; // Xanh dương cho 3xx (Chuyển hướng - Redirection)
        } else if (status >= 400 && status < 500) {
            statusColor = "\x1b[33m"; // Vàng cho 4xx (Lỗi từ Client, vd: 404 Not Found, 401 Unauthorized)
        } else if (status >= 500) {
            statusColor = "\x1b[31m"; // Đỏ cho 5xx (Lỗi từ Server, vd: 500 Internal Server Error)
        }
        const resetColor = "\x1b[0m";
        const timestamp = new Date().toLocaleString("vi-VN");
        
        console.log(`[${timestamp}] IP: ${ip} | Hoạt động: ${method} ${url} | Trạng thái: ${statusColor}${status}${resetColor} | Phản hồi: ${duration}ms`);
    });
    next();
});

// ROUTE
const authRoutes = require("./routes/AuthRoutes");
const teacherRoutes = require("./routes/TeacherRoutes");
const studentRoutes = require("./routes/StudentRoutes");
const adminRoutes = require("./routes/AdminRoutes");
const dangKyHocRoutes = require("./routes/DangKyHocRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/dangkyhoc", dangKyHocRoutes);

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Backend server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = app;