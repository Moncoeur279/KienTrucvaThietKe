const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const ChuongTrinhDaoTao = sequelize.define("ChuongTrinhDaoTao", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    maNganh: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: 'NganhHoc',
            key: 'maNganh'
        }
    },
    khoaApDung: {
        type: DataTypes.STRING(20),
        allowNull: false
    }
}, {
    tableName: "ChuongTrinhDaoTao",
    timestamps: false
});

module.exports = ChuongTrinhDaoTao;
