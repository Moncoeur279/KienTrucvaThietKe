const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const DangKyHoc = sequelize.define("DangKyHoc", {
    maLopHP: {
        type: DataTypes.STRING(20),
        primaryKey: true, // PK_FK
    },
    mssv: {
        type: DataTypes.STRING(20),
        primaryKey: true, // PK_FK
    },
    ngayDangKy: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    trangThai: {
        type: DataTypes.STRING(20)
    }
}, { tableName: "DangKyHoc", timestamps: false });

module.exports = DangKyHoc;