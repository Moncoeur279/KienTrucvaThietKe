const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const LopHP = sequelize.define("LopHP", {
    maLopHP: {
        type: DataTypes.STRING(20),
        primaryKey: true
    },
    maMH: {
        type: DataTypes.STRING(20),
        allowNull: false // FK từ MonHoc
    },
    maGV: {
        type: DataTypes.STRING(20),
        allowNull: false // FK từ GiangVien
    },
    hocKy: { 
        type: DataTypes.INTEGER 
    },
    namHoc: { 
        type: DataTypes.STRING(20) 
    },
    phongHoc: { 
        type: DataTypes.STRING(20) 
    },
    thu: { 
        type: DataTypes.INTEGER 
    },
    tietBatDau: { 
        type: DataTypes.INTEGER 
    },
    tietKetThuc: { 
        type: DataTypes.INTEGER 
    },
    siSoToiDa: { 
        type: DataTypes.INTEGER 
    },
    siSoHienTai: { 
        type: DataTypes.INTEGER, defaultValue: 0 
    }
}, { tableName: "LopHP", timestamps: false });

module.exports = LopHP;