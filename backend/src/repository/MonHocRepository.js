const db = require("../models");

class MonHocRepository {
    async getAll() {
        return await db.MonHoc.findAll({
            include: [
                { model: db.LopHP, attributes: ["maLopHP"] },
                { model: db.MonHoc, as: "MHTienQuyet", attributes: ["maMH", "tenMH"], through: { attributes: [] } },
            ],
            order: [["maMH", "ASC"]],
        });
    }

    async findByMaMH(maMH) {
        return await db.MonHoc.findByPk(maMH);
    }

    async create(data) {
        return await db.MonHoc.create(data);
    }

    async update(maMH, data) {
        return await db.MonHoc.update(data, { where: { maMH } });
    }

    async addPrerequisite(maMH, maMHTienQuyet) {
        return await db.MonHocTienQuyet.create({ maMH, maMHTienQuyet });
    }

    async removePrerequisite(maMH, maMHTienQuyet) {
        return await db.MonHocTienQuyet.destroy({ where: { maMH, maMHTienQuyet } });
    }

    async findPrerequisite(maMH, maMHTienQuyet) {
        return await db.MonHocTienQuyet.findOne({ where: { maMH, maMHTienQuyet } });
    }

    async delete(maMH, transaction = null) {
        return await db.MonHoc.destroy({ where: { maMH }, transaction });
    }
}

module.exports = new MonHocRepository();
