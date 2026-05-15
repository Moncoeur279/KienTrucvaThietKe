const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const GiangVien = sequelize.define("GiangVien", {
    maGV: {
        type: DataTypes.STRING(20),
        primaryKey: true
    },
    hoTen: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    accountID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true // Quan hệ 1-1 với Account
    },
    khoa: {
        type: DataTypes.STRING(50)
    }
}, { tableName: "GiangVien", timestamps: false });

module.exports = GiangVien;