const db = require("../models");
const { Sequelize } = require("sequelize");
const moment = require("moment");

class TeacherRepository {
    async getStudentsByClass(maLopHP) {
        const trimmed = maLopHP.trim();

        return await db.DangKyHoc.findAll({
            where: { maLopHP: trimmed },
            include: [
                {
                    model: db.SinhVien,
                    as: "SinhVien",
                    attributes: ["mssv", "hoTen", "lop", "khoaHoc"]
                },
                {
                    model: db.Diem,
                    as: "DiemSinhVien",
                    required: false,
                    where: { maLopHP: trimmed },
                    attributes: [
                        "id",
                        "diemCC",
                        "diemGK",
                        "diemCK",
                        "diemTB",
                        "XepLoai",
                        "TrangThai",
                        "NgayCapNhat"
                    ]
                }
            ]
        });
    }

    async getTyLeByMaMH(maMH) {
        return await db.MonHoc.findOne({
            where: { maMH },
            attributes: ["tyLeCC", "tyLeGK", "tyLeCK"]
        });
    }

    async updateScoreById(id, diemCC, diemGK, diemCK, diemTB, xepLoai) {
        const formattedDate = moment().utcOffset(0).format("YYYY-MM-DD HH:mm:ss");
        return await db.Diem.update(
            { diemCC, diemGK, diemCK, diemTB, XepLoai: xepLoai, NgayCapNhat: Sequelize.literal(`'${formattedDate}'`) },
            { where: { id } }
        );
    }

    async publishScores(maLopHP) {
        const formattedDate = moment().utcOffset(0).format("YYYY-MM-DD HH:mm:ss");
        return await db.Diem.update(
            { TrangThai: "DaCongBo", NgayCapNhat: Sequelize.literal(`'${formattedDate}'`) },
            { where: { maLopHP } }
        );
    }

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
            order: [["mssv", "ASC"]],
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

    async updateScoreByCompositeKey(mssv, maLopHP, data, transaction = null) {
        return await db.Diem.update(data, { where: { mssv, maLopHP }, transaction });
    }

    async updatePublishStatus(maLopHP, trangThai) {
        return await db.Diem.update(
            { TrangThai: trangThai, NgayCapNhat: Sequelize.literal('CURRENT_TIMESTAMP') },
            { where: { maLopHP } }
        );
    }
}

module.exports = new TeacherRepository();
