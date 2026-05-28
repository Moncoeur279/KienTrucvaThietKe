const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbConfig");

const NhatKyHeThong = sequelize.define("NhatKyHeThong", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    accountID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Account',
            key: 'id'
        }
    },
    hanhDong: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    bangBiTacDong: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    thoiGian: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal('GETDATE()')
    },
    moTa: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, { 
    tableName: "NhatKyHeThong", 
    timestamps: false 
});

module.exports = NhatKyHeThong;