const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const MonHocTienQuyet = sequelize.define("MonHocTienQuyet", {
    maMH: {
        type: DataTypes.STRING(20),
        primaryKey: true, 
    },
    maMHTienQuyet: {
        type: DataTypes.STRING(20),
        primaryKey: true, 
    }
}, { tableName: "MonHocTienQuyet", timestamps: false });

module.exports = MonHocTienQuyet;