const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const Account = sequelize.define("Account", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    tenTaiKhoan: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    matKhau: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    vaiTro: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: { 
            isIn: [["SinhVien", "GiangVien", "Admin"]] 
        }
    },
    trangThai: {
        type: DataTypes.STRING(20),
        defaultValue: "HoatDong"
    }
}, { 
    tableName: "Account", 
    timestamps: false 
});

module.exports = Account;