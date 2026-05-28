const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const Diem = sequelize.define("Diem", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    mssv: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: "SinhVien",
            key: "mssv"
        }
    },
    maLopHP: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: "LopHP",
            key: "maLopHP"
        }
    },
    diemCC: {
        type: DataTypes.FLOAT
    },
    diemGK: {
        type: DataTypes.FLOAT
    },
    diemCK: {
        type: DataTypes.FLOAT
    },
    diemTB: {
        type: DataTypes.FLOAT
    },
    XepLoai: {
        type: DataTypes.STRING(20)
    },
    TrangThai: {
        type: DataTypes.STRING(20),
        defaultValue: "ChuaCongBo",
        validate: { isIn: [["ChuaCongBo", "DaCongBo"]] }
    },
    NgayCapNhat: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('GETDATE()')
    }
}, { tableName: "Diem", timestamps: false });

module.exports = Diem;
