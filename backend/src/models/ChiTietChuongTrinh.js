const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const ChiTietChuongTrinh = sequelize.define("ChiTietChuongTrinh", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    chuongTrinhID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'ChuongTrinhDaoTao',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    maMH: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: 'MonHoc',
            key: 'maMH'
        }
    },
    hocKyGoiY: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: "ChiTietChuongTrinh",
    timestamps: false
});

module.exports = ChiTietChuongTrinh;
