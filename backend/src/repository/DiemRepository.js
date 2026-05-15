const db = require("../models");

class DiemRepository {
    async getClassesByTeacher(maGV) {
        return await db.LopHP.findAll({
            where: { maGV },
            include: [{ model: db.MonHoc, attributes: ["maMH", "tenMH", "soTinChi", "tyLeCC", "tyLeGK", "tyLeCK"] }],
            order: [["namHoc", "DESC"], ["hocKy", "DESC"], ["maLopHP", "ASC"]],
        });
    }

    async getStudentsInClass(maLopHP) {
        return await db.Diem.findAll({
            where: { maLopHP },
            include: [{ model: db.SinhVien, attributes: ["mssv", "hoTen", "lop"] }],
            order: [[db.SinhVien, "hoTen", "ASC"]],
        });
    }

    async getClassInfo(maLopHP) {
        return await db.LopHP.findByPk(maLopHP, {
            include: [
                { model: db.MonHoc, attributes: ["maMH", "tenMH", "soTinChi", "tyLeCC", "tyLeGK", "tyLeCK"] },
                { model: db.GiangVien, attributes: ["maGV", "hoTen"] },
            ],
        });
    }

    async updateScore(mssv, maLopHP, data) {
        return await db.Diem.update(data, { where: { mssv, maLopHP } });
    }

    async updatePublishStatus(maLopHP, trangThai) {
        return await db.Diem.update(
            { TrangThai: trangThai },
            { where: { maLopHP } }
        );
    }
}

module.exports = new DiemRepository();
