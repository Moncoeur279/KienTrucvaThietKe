const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const SinhVien = sequelize.define("SinhVien", {
    mssv: {
        type: DataTypes.STRING(20),
        primaryKey: true
    },
    hoTen: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    lop: {
        type: DataTypes.STRING(20)
    },
    khoaHoc: {
        type: DataTypes.STRING(20)
    },
    accountID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true 
    },
    maNganh: {
    type: DataTypes.STRING(20),
    allowNull: false
    }
}, { tableName: "SinhVien", timestamps: false });

module.exports = SinhVien;