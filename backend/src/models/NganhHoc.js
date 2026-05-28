const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const NganhHoc = sequelize.define("NganhHoc", {
    maNganh: {
        type: DataTypes.STRING(20),
        primaryKey: true
    },
    tenNganh: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, { 
    tableName: "NganhHoc", 
    timestamps: false 
});

module.exports = NganhHoc;