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
            order: [["maLopHP", "ASC"]],
        });
    }

    async findByMaLopHP(maLopHP) {
        return await db.LopHP.findByPk(maLopHP);
    }

    async create(data) {
        return await db.LopHP.create(data);
    }

    async update(maLopHP, data) {
        return await db.LopHP.update(data, { where: { maLopHP } });
    }

    async getAllGiangVien() {
        return await db.GiangVien.findAll({ attributes: ["maGV", "hoTen", "khoa"], order: [["hoTen", "ASC"]] });
    }

    async getAllMonHoc() {
        return await db.MonHoc.findAll({ attributes: ["maMH", "tenMH", "soTinChi"], order: [["tenMH", "ASC"]] });
    }

    async getNhatKy(limit = 100, offset = 0) {
        return await db.NhatKyHeThong.findAndCountAll({
            include: [{ model: db.Account, attributes: ["id", "tenTaiKhoan", "vaiTro"] }],
            order: [["thoiGian", "DESC"]],
            limit,
            offset,
        });
    }
}

module.exports = new LopHPRepository();
