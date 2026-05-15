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

// ROUTE
const authRoutes = require("./routes/AuthRoutes");
const teacherRoutes = require("./routes/TeacherRoutes");
const phucKhaoRoutes = require("./routes/phucKhaoRoutes");
const studentRoutes = require("./routes/StudentRoutes");
const adminRoutes = require("./routes/AdminRoutes");
const dangKyHocRoutes = require("./routes/DangKyHocRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/phuckhao", phucKhaoRoutes);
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
startServer();