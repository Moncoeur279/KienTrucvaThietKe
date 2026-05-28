const { sequelize } = require("../config/dbConfig");

const Account = require("./Account");
const SinhVien = require("./SinhVien");
const GiangVien = require("./GiangVien");
const MonHoc = require("./MonHoc");
const LopHP = require("./LopHP");
const DangKyHoc = require("./DangKyHoc");
const Diem = require("./Diem");
const MonHocTienQuyet = require("./MonHocTienQuyet"); 
const DotDangKy = require("./DotDangKy");
const NganhHoc = require("./NganhHoc");          
const NhatKyHeThong = require("./NhatKyHeThong");
const ChuongTrinhDaoTao = require("./ChuongTrinhDaoTao");
const ChiTietChuongTrinh = require("./ChiTietChuongTrinh");

//Quan hệ 1-1 giữa Account - SinhVien / GiangVien
Account.hasOne(SinhVien, { foreignKey: "accountID", onDelete: "NO ACTION" });
SinhVien.belongsTo(Account, { foreignKey: "accountID", onDelete: "NO ACTION" });

Account.hasOne(GiangVien, { foreignKey: "accountID", onDelete: "NO ACTION" });
GiangVien.belongsTo(Account, { foreignKey: "accountID", onDelete: "NO ACTION" });

//Giảng viên - Lớp học phần (1 - N)
GiangVien.hasMany(LopHP, { foreignKey: "maGV", onDelete: "NO ACTION" });
LopHP.belongsTo(GiangVien, { foreignKey: "maGV", onDelete: "NO ACTION" });

//Môn học - Lớp học phần (1 - N)
MonHoc.hasMany(LopHP, { foreignKey: "maMH", onDelete: "NO ACTION" });
LopHP.belongsTo(MonHoc, { foreignKey: "maMH", onDelete: "NO ACTION" });

//Sinh viên - Lớp học phần (N - N) thông qua DangKyHoc
SinhVien.belongsToMany(LopHP, { through: DangKyHoc, foreignKey: "mssv", onDelete: "NO ACTION" });
LopHP.belongsToMany(SinhVien, { through: DangKyHoc, foreignKey: "maLopHP", onDelete: "NO ACTION" });

DangKyHoc.belongsTo(SinhVien, { foreignKey: "mssv", onDelete: "NO ACTION" });
SinhVien.hasMany(DangKyHoc, { foreignKey: "mssv", onDelete: "NO ACTION" });

DangKyHoc.belongsTo(LopHP, { foreignKey: "maLopHP", onDelete: "NO ACTION" });
LopHP.hasMany(DangKyHoc, { foreignKey: "maLopHP", onDelete: "NO ACTION" });

//Sinh viên - Điểm (1 - N)
SinhVien.hasMany(Diem, { foreignKey: "mssv", onDelete: "NO ACTION" });
Diem.belongsTo(SinhVien, { foreignKey: "mssv", onDelete: "NO ACTION" });

//Lớp học phần - Điểm (1 - N)
LopHP.hasMany(Diem, { foreignKey: "maLopHP", onDelete: "NO ACTION" });
Diem.belongsTo(LopHP, { foreignKey: "maLopHP", onDelete: "NO ACTION" });

//DangKyHoc - Diem (1 - 1): mỗi lượt đăng ký có một bản ghi điểm
// Mỗi lượt đăng ký có đúng 1 bản ghi điểm tương ứng (theo cả maLopHP và mssv)
DangKyHoc.hasOne(Diem, {
    foreignKey: "mssv",
    sourceKey: "mssv",
    as: "DiemSinhVien",
    constraints: false,
});
Diem.belongsTo(DangKyHoc, {
    foreignKey: "mssv",
    targetKey: "mssv",
    as: "DangKyHoc",
    constraints: false,
});

// Quan hệ Đệ quy: Môn học tiên quyết
// Một môn học có nhiều môn tiên quyết, và một môn học có thể là môn tiên quyết của nhiều môn khác
MonHoc.belongsToMany(MonHoc, { 
    as: 'MHTienQuyet', 
    through: MonHocTienQuyet, 
    foreignKey: 'maMH', 
    otherKey: 'maMHTienQuyet' 
});

// Mối quan hệ giữa Ngành học và Sinh viên
NganhHoc.hasMany(SinhVien, { foreignKey: "maNganh" });
SinhVien.belongsTo(NganhHoc, { foreignKey: "maNganh", as: "nganhHoc" });

// Mối quan hệ giữa Ngành học và Môn học
NganhHoc.hasMany(MonHoc, { foreignKey: "maNganh" });
MonHoc.belongsTo(NganhHoc, { foreignKey: "maNganh", as: "nganhHoc" });

// Quan hệ 1-N: Nhật ký hệ thống
Account.hasMany(NhatKyHeThong, { foreignKey: "accountID", onDelete: "NO ACTION" });
NhatKyHeThong.belongsTo(Account, { foreignKey: "accountID", onDelete: "NO ACTION" });

// Ngành học - Chương trình đào tạo (1 - N)
NganhHoc.hasMany(ChuongTrinhDaoTao, { foreignKey: "maNganh", onDelete: "NO ACTION" });
ChuongTrinhDaoTao.belongsTo(NganhHoc, { foreignKey: "maNganh", onDelete: "NO ACTION" });

// Chương trình đào tạo - Chi tiết chương trình (1 - N)
ChuongTrinhDaoTao.hasMany(ChiTietChuongTrinh, { foreignKey: "chuongTrinhID", onDelete: "CASCADE" });
ChiTietChuongTrinh.belongsTo(ChuongTrinhDaoTao, { foreignKey: "chuongTrinhID", onDelete: "CASCADE" });

// Môn học - Chi tiết chương trình (1 - N)
MonHoc.hasMany(ChiTietChuongTrinh, { foreignKey: "maMH", onDelete: "NO ACTION" });
ChiTietChuongTrinh.belongsTo(MonHoc, { foreignKey: "maMH", onDelete: "NO ACTION" });


module.exports = {
    sequelize,
    Account,
    SinhVien,
    GiangVien,
    MonHoc,
    LopHP,
    DangKyHoc,
    Diem,
    MonHocTienQuyet,
    DotDangKy,
    NhatKyHeThong,
    ChuongTrinhDaoTao,
    ChiTietChuongTrinh,
};
