import React, { useState } from "react";
import apiClient from "../services/apiClient";
import Header from "./Header";
import { FiUser, FiLock, FiMail, FiBook, FiHash } from "react-icons/fi";


export default function ProfilePage() {
    const userData = JSON.parse(localStorage.getItem("userData")) || {};
    const [oldPw, setOldPw] = useState("");
    const [newPw, setNewPw] = useState("");
    const [confirmPw, setConfirmPw] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChangePw = async (e) => {
        e.preventDefault();
        if (newPw !== confirmPw) { alert("❌ Mật khẩu mới không khớp."); return; }
        setLoading(true);
        try {
            const res = await apiClient.put("/api/auth/change-password", { oldPassword: oldPw, newPassword: newPw });
            const data = await res.json();
            if (res.ok) { alert("✅ " + data.message); setOldPw(""); setNewPw(""); setConfirmPw(""); }
            else alert("❌ " + (data.message || "Lỗi."));
        } catch (err) { alert("🚫 Lỗi kết nối."); }
        finally { setLoading(false); }
    };

    const roleLabel = { SinhVien: "Sinh viên", GiangVien: "Giảng viên", Admin: "Quản trị viên" };

    const infoItems = [
        { icon: <FiUser />, label: "Tên tài khoản", value: userData.tenTaiKhoan },
        { icon: <FiMail />, label: "Họ tên", value: userData.hoTen },
        { icon: <FiHash />, label: userData.vaiTro === "SinhVien" ? "MSSV" : userData.vaiTro === "GiangVien" ? "Mã GV" : "ID", value: userData.mssv || userData.maGV || userData.id },
        { icon: <FiBook />, label: "Vai trò", value: roleLabel[userData.vaiTro] || userData.vaiTro },
    ];

    const getKhoaFull = (code) => {
        const map = {
            KCB: "Khoa Cơ bản",
            CNTT: "Khoa Công nghệ thông tin",
            ATTT: "Khoa An toàn thông tin",
            DTVT: "Khoa Điện tử viễn thông",
            KT: "Khoa Kinh tế"
        };
        return map[code] || code;
    };

    if (userData.lop) infoItems.push({ icon: <FiBook />, label: "Lớp", value: userData.lop });
    if (userData.khoaHoc) infoItems.push({ icon: <FiBook />, label: "Khóa học", value: userData.khoaHoc });
    if (userData.khoa) infoItems.push({ icon: <FiBook />, label: "Khoa", value: userData.vaiTro === "GiangVien" ? getKhoaFull(userData.khoa) : userData.khoa });

    return (
        <div style={{ maxWidth: 850, padding: 24, margin: "auto" }}>
            <Header
                title={
                    <>
                    <FiUser style={{ marginRight: 8 }} /> Thông tin cá nhân
                    </>
                }
            />
            <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 24 }}>
                {infoItems.map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < infoItems.length - 1 ? "1px solid #f0f0f0" : "none" }}>
                        <span style={{ color: "#0056b3", fontSize: 18 }}>{item.icon}</span>
                        <span style={{ color: "#888", minWidth: 120, fontSize: 14 }}>{item.label}</span>
                        <span style={{ fontWeight: 600, color: "#333", fontSize: 15 }}>{item.value || "-"}</span>
                    </div>
                ))}
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <FiLock /> Đổi mật khẩu
                </h2>
                <form onSubmit={handleChangePw}>
                    <div className="form-group">
                        <label>Mật khẩu cũ <span className="required">*</span></label>
                        <input type="password" value={oldPw} onChange={e => setOldPw(e.target.value)} required placeholder="Nhập mật khẩu cũ" />
                    </div>
                    <div className="form-group">
                        <label>Mật khẩu mới <span className="required">*</span></label>
                        <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required placeholder="Nhập mật khẩu mới" />
                    </div>
                    <div className="form-group">
                        <label>Xác nhận mật khẩu mới <span className="required">*</span></label>
                        <input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} required placeholder="Nhập lại mật khẩu mới" />
                    </div>
                    <button type="submit" className="btn-submit" disabled={loading} style={{ marginTop: 8 }}>
                        {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
                    </button>
                </form>
            </div>
        </div>
    );
}
