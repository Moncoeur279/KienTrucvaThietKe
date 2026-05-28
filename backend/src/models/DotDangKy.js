const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const DotDangKy = sequelize.define("DotDangKy", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    hocKy: { 
        type: DataTypes.INTEGER 
    },
    namHoc: { 
        type: DataTypes.STRING(20) 
    },
    khoaHoc: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    ngayBatDau: { 
        type: DataTypes.DATEONLY 
    },
    ngayKetThuc: { 
        type: DataTypes.DATEONLY 
    },
    soTinChiToiDa: { 
        type: DataTypes.INTEGER
    }
}, { tableName: "DotDangKy", timestamps: false });

module.exports = DotDangKy;