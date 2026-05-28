import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiUser, FiLock, FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import { GraduationCap } from "lucide-react"
import apiClient from "../services/apiClient";
import "../styles/RolePage.css";

export default function RolePage() {
    const [tenTaiKhoan, setTenTaiKhoan] = useState("");
    const [matKhau, setMatKhau] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await apiClient.post("/api/auth/login", {
                tenTaiKhoan,
                matKhau,
            });

            const data = await res.json();

            if (res.ok) {
                // Lưu token và thông tin user
                localStorage.setItem("token", data.token);
                localStorage.setItem("userData", JSON.stringify(data.user));

                // Redirect theo vai trò
                const vaiTro = data.user.vaiTro;
                if (vaiTro === "GiangVien") {
                    navigate("/teacher");
                } else if (vaiTro === "SinhVien") {
                    navigate("/student");
                } else if (vaiTro === "Admin") {
                    navigate("/admin/dashboard");
                }
            } else {
                setError(data.message || "Đăng nhập thất bại.");
            }
        } catch (err) {
            console.error("Lỗi đăng nhập:", err);
            setError(err.message || "Không thể kết nối tới server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-icon">
                        <GraduationCap size={30}/>
                    </div>
                    <h1>Hệ thống quản lý điểm sinh viên</h1>
                    <p className="login-subtitle">Đăng nhập để tiếp tục</p>
                </div>

                {error && (
                    <div className="login-error">
                        <FiAlertCircle className="error-icon" /> {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-section">
                        <label htmlFor="tenTaiKhoan">
                            <FiUser className="input-icon" />
                            Tên tài khoản
                        </label>
                        <input
                            id="tenTaiKhoan"
                            type="text"
                            placeholder="Nhập tên tài khoản..."
                            value={tenTaiKhoan}
                            onChange={(e) => setTenTaiKhoan(e.target.value)}
                            required
                            autoFocus
                            autoComplete="username"
                        />
                    </div>

                    <div className="input-section">
                        <label htmlFor="matKhau">
                            <FiLock className="input-icon" />
                            Mật khẩu
                        </label>
                        <div className="password-wrapper">
                            <input
                                id="matKhau"
                                type={showPassword ? "text" : "password"}
                                placeholder="Nhập mật khẩu..."
                                value={matKhau}
                                onChange={(e) => setMatKhau(e.target.value)}
                                required
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex={-1}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={loading}
                    >
                        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                    </button>
                </form>
            </div>
        </div>
    );
}
