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
    ngayBatDau: { 
        type: DataTypes.DATE 
    },
    ngayKetThuc: { 
        type: DataTypes.DATE 
    },
    soTinChiToiDa: { 
        type: DataTypes.INTEGER
    }
}, { tableName: "DotDangKy", timestamps: false });

module.exports = DotDangKy;