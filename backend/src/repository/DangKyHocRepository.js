const db = require("../models");
const { Op, TableHints } = require("sequelize");

class DangKyHocRepository {
    /**
     * Lấy đợt đăng ký đang mở (ngày hiện tại nằm trong khoảng ngayBatDau - ngayKetThuc)
     */
    async getActiveDot(user, transaction = null) {
        if (!user || user.vaiTro !== "SinhVien") {
            return await db.DotDangKy.findOne({
                where: {
                    ngayBatDau: { [Op.lte]: db.sequelize.literal('GETDATE()') },
                    ngayKetThuc: { [Op.gte]: db.sequelize.literal('GETDATE()') },
                },
                transaction,
            });
        }

        const sinhVien = await db.SinhVien.findOne({ where: { mssv: user.mssv }, transaction });
        if (!sinhVien) return null;

        const cohort = parseInt(sinhVien.khoaHoc);
        let cohortCondition = [String(sinhVien.khoaHoc)];
        
        const currentYear = new Date().getFullYear();
        const baseRetakeCohort = currentYear - 4; // e.g. 2022 when currentYear is 2026
        if (cohort <= baseRetakeCohort) {
            cohortCondition.push(`Trước ${baseRetakeCohort + 1}`);
            cohortCondition.push(`<${baseRetakeCohort + 1}`);
            // Also include older fallback values for backward-compatibility
            cohortCondition.push("Trước 2022");
            cohortCondition.push("<2022");
        }

        return await db.DotDangKy.findOne({
            where: {
                ngayBatDau: { [Op.lte]: db.sequelize.literal('GETDATE()') },
                ngayKetThuc: { [Op.gte]: db.sequelize.literal('GETDATE()') },
                khoaHoc: { [Op.in]: cohortCondition }
            },
            transaction,
        });
    }

    /**
     * Lấy tất cả đợt đăng ký
     */
    async getAllDots() {
        return await db.DotDangKy.findAll({ order: [["ngayBatDau", "DESC"], ["id", "DESC"]] });
    }

    /**
     * Tạo đợt đăng ký mới
     */
    async createDot(data) {
        return await db.DotDangKy.create(data);
    }

    /**
     * Cập nhật đợt đăng ký
     */
    async updateDot(id, data) {
        return await db.DotDangKy.update(data, { where: { id } });
    }

    /**
     * Xóa đợt đăng ký
     */
    async deleteDot(id) {
        return await db.DotDangKy.destroy({ where: { id } });
    }

    /**
     * Tìm đợt đăng ký theo ID
     */
    async findDotById(id, transaction = null) {
        return await db.DotDangKy.findByPk(id, { transaction });
    }

    /**
     * Lấy danh sách lớp HP có thể đăng ký (theo học kỳ/năm học, kèm MonHoc + GiangVien)
     */
    async getAvailableClasses(hocKy, namHoc) {
        return await db.LopHP.findAll({
            where: { hocKy, namHoc },
            include: [
                {
                    model: db.MonHoc,
                    attributes: ["maMH", "tenMH", "soTinChi"],
                },
                {
                    model: db.GiangVien,
                    attributes: ["maGV", "hoTen"],
                },
            ],
            order: [["maLopHP", "ASC"]],
        });
    }

    /**
     * Lấy danh sách môn đã đăng ký của sinh viên theo đợt
     */
    async getRegisteredClasses(mssv, hocKy, namHoc, transaction = null) {
        return await db.DangKyHoc.findAll({
            where: { mssv },
            include: [
                {
                    model: db.LopHP,
                    where: { hocKy, namHoc },
                    include: [
                        { model: db.MonHoc, attributes: ["maMH", "tenMH", "soTinChi"] },
                        { model: db.GiangVien, attributes: ["maGV", "hoTen"] },
                    ],
                },
            ],
            transaction,
        });
    }

    /**
     * Lấy tất cả đăng ký của sinh viên (dùng để check môn tiên quyết)
     */
    async getAllRegistrations(mssv) {
        return await db.DangKyHoc.findAll({
            where: { mssv },
            include: [
                {
                    model: db.LopHP,
                    include: [{ model: db.MonHoc, attributes: ["maMH", "tenMH"] }],
                },
            ],
        });
    }

    /**
     * Kiểm tra sinh viên đã đăng ký lớp HP này chưa
     */
    async checkRegistration(mssv, maLopHP, transaction = null) {
        return await db.DangKyHoc.findOne({ where: { mssv, maLopHP }, transaction });
    }

    /**
     * Kiểm tra sinh viên đã đăng ký môn này trong cùng kỳ chưa
     */
    async checkSameSubjectInSemester(mssv, maMH, hocKy, namHoc, transaction = null) {
        return await db.DangKyHoc.findOne({
            where: { mssv },
            include: [{
                model: db.LopHP,
                where: { maMH, hocKy, namHoc },
            }],
            transaction,
        });
    }

    /**
     * Đăng ký lớp HP
     */
    async register(mssv, maLopHP, transaction = null) {
        return await db.DangKyHoc.create({
            mssv,
            maLopHP,
            ngayDangKy: db.sequelize.literal('GETDATE()'),
            trangThai: "DaDangKy",
        }, { transaction });
    }

    /**
     * Hủy đăng ký
     */
    async unregister(mssv, maLopHP, transaction = null) {
        return await db.DangKyHoc.destroy({ where: { mssv, maLopHP }, transaction });
    }

    /**
     * Tìm lớp HP theo mã
     */
    async findClassByMaLopHP(maLopHP, transaction = null) {
        if (transaction) {
            // Query with lock but WITHOUT include to ensure SQL Server locks the row properly
            const lopHP = await db.LopHP.findByPk(maLopHP, { transaction, tableHint: TableHints.UPDLOCK });
            if (!lopHP) return null;

            // Fetch association separately
            const monHoc = await db.MonHoc.findByPk(lopHP.maMH, { transaction });
            lopHP.setDataValue("MonHoc", monHoc);
            return lopHP;
        }

        return await db.LopHP.findByPk(maLopHP, {
            include: [
                { model: db.MonHoc, attributes: ["maMH", "tenMH", "soTinChi"] },
            ],
        });
    }

    /**
     * Tăng sĩ số hiện tại
     */
    async incrementClassSize(maLopHP, transaction = null) {
        return await db.LopHP.increment("siSoHienTai", { by: 1, where: { maLopHP }, transaction });
    }

    /**
     * Giảm sĩ số hiện tại
     */
    async decrementClassSize(maLopHP, transaction = null) {
        return await db.LopHP.increment("siSoHienTai", { by: -1, where: { maLopHP }, transaction });
    }

    /**
     * Lấy điểm đã đậu của sinh viên (để check môn tiên quyết)
     */
    async getPassedSubjects(mssv, transaction = null) {
        return await db.Diem.findAll({
            where: {
                mssv,
                diemTB: { [Op.gte]: 4 },
            },
            include: [{
                model: db.LopHP,
                attributes: ["maMH"],
                include: [{ model: db.MonHoc, attributes: ["maMH", "tenMH"] }],
            }],
            transaction,
        });
    }

    /**
     * Lấy danh sách môn tiên quyết
     */
    async getPrerequisites(maMH, transaction = null) {
        return await db.MonHocTienQuyet.findAll({
            where: { maMH },
            transaction,
        });
    }

    /**
     * Tạo bản ghi điểm mặc định khi đăng ký
     */
    async createDefaultDiem(mssv, maLopHP, transaction = null) {
        return await db.Diem.create({
            mssv,
            maLopHP,
            diemCC: null,
            diemGK: null,
            diemCK: null,
            diemTB: null,
            TrangThai: "ChuaCongBo",
        }, { transaction });
    }

    /**
     * Xóa bản ghi điểm khi hủy đăng ký
     */
    async deleteDiem(mssv, maLopHP, transaction = null) {
        return await db.Diem.destroy({ where: { mssv, maLopHP }, transaction });
    }
}

module.exports = new DangKyHocRepository();
