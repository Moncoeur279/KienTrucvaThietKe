const db = require("../models");

class LopHPRepository {
    async getAll(filters = {}) {
        const where = {};
        if (filters.hocKy) where.hocKy = filters.hocKy;
        if (filters.namHoc) where.namHoc = filters.namHoc;

        return await db.LopHP.findAll({
            where,
            include: [
                { model: db.MonHoc, attributes: ["maMH", "tenMH", "soTinChi"] },
                { model: db.GiangVien, attributes: ["maGV", "hoTen"] },
            ],
            order: [
                ["namHoc", "DESC"],
                ["hocKy", "DESC"],
                ["maLopHP", "DESC"]
            ],
        });
    }

    async findByMaLopHP(maLopHP) {
        return await db.LopHP.findByPk(maLopHP);
    }

    async create(data, transaction = null) {
        return await db.LopHP.create(data, { transaction });
    }

    async update(maLopHP, data, transaction = null) {
        return await db.LopHP.update(data, { where: { maLopHP }, transaction });
    }

    async getAllGiangVien() {
        return await db.GiangVien.findAll({ attributes: ["maGV", "hoTen", "khoa"], order: [["hoTen", "ASC"]] });
    }

    async getAllMonHoc() {
        return await db.MonHoc.findAll({ attributes: ["maMH", "tenMH", "soTinChi", "maNganh"], order: [["tenMH", "ASC"]] });
    }

    async getNhatKy(limit = 100, offset = 0) {
        const { Op } = require("sequelize");
        return await db.NhatKyHeThong.findAndCountAll({
            include: [{ model: db.Account, attributes: ["id", "tenTaiKhoan", "vaiTro"] }],
            where: {
                [Op.or]: [
                    { "$Account.vaiTro$": "Admin" },
                    {
                        [Op.and]: [
                            { "$Account.vaiTro$": "GiangVien" },
                            { hanhDong: { [Op.in]: ["Công bố điểm", "Hủy công bố điểm"] } }
                        ]
                    }
                ]
            },
            order: [["thoiGian", "DESC"]],
            limit,
            offset,
        });
    }

    async findConflictRoom(params, transaction = null) {
        const { Op } = require("sequelize");
        const { hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, excludeMaLopHP } = params;
        const where = {
            hocKy,
            namHoc,
            phongHoc,
            thu,
            tietBatDau: { [Op.lte]: tietKetThuc },
            tietKetThuc: { [Op.gte]: tietBatDau }
        };
        if (excludeMaLopHP) {
            where.maLopHP = { [Op.ne]: excludeMaLopHP };
        }
        return await db.LopHP.findOne({ where, transaction });
    }

    async findConflictTeacher(params, transaction = null) {
        const { Op } = require("sequelize");
        const { hocKy, namHoc, maGV, thu, tietBatDau, tietKetThuc, excludeMaLopHP } = params;
        const where = {
            hocKy,
            namHoc,
            maGV,
            thu,
            tietBatDau: { [Op.lte]: tietKetThuc },
            tietKetThuc: { [Op.gte]: tietBatDau }
        };
        if (excludeMaLopHP) {
            where.maLopHP = { [Op.ne]: excludeMaLopHP };
        }
        return await db.LopHP.findOne({ where, transaction });
    }

    async delete(maLopHP, transaction = null) {
        return await db.LopHP.destroy({ where: { maLopHP }, transaction });
    }
}

module.exports = new LopHPRepository();
