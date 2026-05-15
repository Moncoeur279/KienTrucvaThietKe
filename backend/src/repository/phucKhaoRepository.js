const db = require("../models");
const moment = require("moment");
const { Sequelize } = require("sequelize");

class PhucKhaoRepository {
    async createPhucKhao({ maDiem, mssv, phanDiem, lyDo }) {
        const formattedDate = moment().utcOffset(0).format("YYYY-MM-DD HH:mm:ss");

        return await db.PhucKhao.create({
            maDiem,
            mssv,
            ngayGui: Sequelize.literal(`'${formattedDate}'`),
            noiDung: `Phúc khảo ${phanDiem}: ${lyDo}`,
            TrangThai: "ChuaXuLy",
            NgayCapNhat: Sequelize.literal(`'${formattedDate}'`),
        });
    }

    async getPhucKhaoByTeacher(maGV) {
        return await db.PhucKhao.findAll({
            include: [
                {
                    model: db.Diem,
                    required: true,
                    include: [
                        {
                            model: db.LopHP,
                            required: true,
                            where: { maGV },
                            include: [
                                {
                                    model: db.MonHoc,
                                    attributes: ["tenMH"],
                                },
                            ],
                        },
                        {
                            model: db.SinhVien,
                            attributes: ["mssv", "hoTen"],
                        },
                    ],
                },
            ],
            order: [["ngayGui", "DESC"]],
        });
    }

    async updatePhucKhao(maDon, { TrangThai, PhanHoiGV }) {
        const formattedDate = moment().utcOffset(0).format("YYYY-MM-DD HH:mm:ss");

        const phucKhao = await db.PhucKhao.findByPk(maDon);
        if (!phucKhao) throw new Error("Không tìm thấy đơn phúc khảo!");

        phucKhao.TrangThai = TrangThai || phucKhao.TrangThai;
        phucKhao.PhanHoiGV = PhanHoiGV || phucKhao.PhanHoiGV;
        phucKhao.NgayCapNhat = Sequelize.literal(`'${formattedDate}'`);

        await phucKhao.save();
        return phucKhao;
    }

    async getPhucKhaoByStudent(mssv) {
        return await db.PhucKhao.findAll({
            where: { mssv },
            include: [
                {
                    model: db.Diem,
                    include: [
                        {
                            model: db.LopHP,
                            include: [
                                {
                                    model: db.MonHoc,
                                    attributes: ["tenMH"],
                                },
                            ],
                        },
                    ],
                },
            ],
            order: [["NgayCapNhat", "DESC"]],
        });
    }

}

module.exports = new PhucKhaoRepository();
