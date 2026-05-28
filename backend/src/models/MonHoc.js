const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const MonHoc = sequelize.define("MonHoc", {
    maMH: {
        type: DataTypes.STRING(10),
        primaryKey: true
    },
    tenMH: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    soTinChi: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    tyLeCC: {
        type: DataTypes.FLOAT
    },
    tyLeGK: {
        type: DataTypes.FLOAT
    },
    tyLeCK: {
        type: DataTypes.FLOAT
    },
    maNganh: {
    type: DataTypes.STRING(20),
    allowNull: false
    }
}, { tableName: "MonHoc", timestamps: false });

module.exports = MonHoc;
