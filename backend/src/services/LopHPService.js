const LopHPRepository = require("../repository/LopHPRepository");
const MonHocRepository = require("../repository/MonHocRepository");
const RoomConflictRule = require("./schedulingRules/RoomConflictRule");
const TeacherConflictRule = require("./schedulingRules/TeacherConflictRule");
const db = require("../models");

const schedulingRules = [
    new RoomConflictRule(),
    new TeacherConflictRule()
];

class LopHPService {
    async getAll(filters) {
        const list = await LopHPRepository.getAll(filters);
        return list.map(c => {
            const p = c.toJSON();
            return {
                maLopHP: p.maLopHP, maMH: p.maMH, maGV: p.maGV,
                tenMH: p.MonHoc?.tenMH, soTinChi: p.MonHoc?.soTinChi,
                giangVien: p.GiangVien?.hoTen,
                hocKy: p.hocKy, namHoc: p.namHoc, phongHoc: p.phongHoc,
                thu: p.thu, tietBatDau: p.tietBatDau, tietKetThuc: p.tietKetThuc,
                siSoToiDa: p.siSoToiDa, siSoHienTai: p.siSoHienTai,
            };
        });
    }

    async create(data) {
        const { maLopHP, maMH, maGV, hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, siSoToiDa } = data;
        if (!maLopHP || !maMH || !maGV || !hocKy || !namHoc || !phongHoc || !thu || !tietBatDau || !tietKetThuc || !siSoToiDa) {
            throw { status: 400, message: "Vui lòng điền đầy đủ thông tin bắt buộc: Môn học, Giảng viên, Học kỳ, Năm học, Thứ, Tiết học, Phòng học và Sĩ số tối đa." };
        }

        const maxCap = parseInt(siSoToiDa, 10);
        if (isNaN(maxCap) || maxCap <= 0) {
            throw { status: 400, message: "Sĩ số tối đa phải là số nguyên dương." };
        }

        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (existing) throw { status: 400, message: `Mã lớp HP "${maLopHP}" đã tồn tại.` };

        const mon = await MonHocRepository.findByMaMH(maMH);
        if (!mon) throw { status: 404, message: "Môn học không tồn tại." };

        // Bọc kiểm tra conflict + ghi trong transaction để tránh race condition
        return await db.sequelize.transaction(async (transaction) => {
            for (const rule of schedulingRules) {
                await rule.validate({ hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, maGV }, null, transaction);
            }

            return await LopHPRepository.create({
                maLopHP, maMH, maGV, hocKy: hocKy || null, namHoc: namHoc || null,
                phongHoc: phongHoc || null, thu: thu || null,
                tietBatDau: tietBatDau || null, tietKetThuc: tietKetThuc || null,
                siSoToiDa: siSoToiDa || 50, siSoHienTai: 0,
            }, transaction);
        });
    }

    async update(maLopHP, data) {
        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (!existing) throw { status: 404, message: "Không tìm thấy lớp HP." };
        const updateData = {};
        ["maMH", "maGV", "hocKy", "namHoc", "phongHoc", "thu", "tietBatDau", "tietKetThuc", "siSoToiDa"].forEach(k => {
            if (data[k] !== undefined) updateData[k] = data[k];
        });

        for (const k of ["maMH", "maGV", "hocKy", "namHoc", "phongHoc", "thu", "tietBatDau", "tietKetThuc", "siSoToiDa"]) {
            if (updateData[k] !== undefined && (updateData[k] === null || updateData[k] === "")) {
                throw { status: 400, message: "Vui lòng nhập đầy đủ thông tin, không được để trống." };
            }
        }

        if (updateData.siSoToiDa !== undefined) {
            const maxCap = parseInt(updateData.siSoToiDa, 10);
            if (isNaN(maxCap) || maxCap <= 0) {
                throw { status: 400, message: "Sĩ số tối đa phải là số nguyên dương." };
            }
            if (maxCap < existing.siSoHienTai) {
                throw { status: 400, message: `Sĩ số tối đa không được nhỏ hơn sĩ số hiện tại của lớp (${existing.siSoHienTai} SV).` };
            }
        }

        if (updateData.maMH !== undefined) {
            const mon = await MonHocRepository.findByMaMH(updateData.maMH);
            if (!mon) throw { status: 404, message: "Môn học không tồn tại." };
        }

        const merged = { ...existing.toJSON(), ...updateData };

        // Bọc kiểm tra conflict + ghi trong transaction để tránh race condition
        await db.sequelize.transaction(async (transaction) => {
            for (const rule of schedulingRules) {
                await rule.validate(merged, maLopHP, transaction);
            }

            await LopHPRepository.update(maLopHP, updateData, transaction);
        });

        return { message: "Cập nhật lớp HP thành công." };
    }

    async getAllGiangVien() {
        return await LopHPRepository.getAllGiangVien();
    }

    async getAllMonHoc() {
        return await LopHPRepository.getAllMonHoc();
    }

    async getNhatKy(page = 1, limit = 50) {
        const offset = (page - 1) * limit;
        const result = await LopHPRepository.getNhatKy(limit, offset);
        return {
            logs: result.rows.map(r => {
                const p = r.toJSON();
                return {
                    id: p.id, hanhDong: p.hanhDong, bangBiTacDong: p.bangBiTacDong,
                    thoiGian: p.thoiGian, moTa: p.moTa,
                    tenTaiKhoan: p.Account?.tenTaiKhoan, vaiTro: p.Account?.vaiTro,
                };
            }),
            total: result.count,
            page, limit,
        };
    }

    async delete(maLopHP) {
        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (!existing) throw { status: 404, message: "Không tìm thấy lớp học phần." };
        
        const db = require("../models");
        const countReg = await db.DangKyHoc.count({ where: { maLopHP } });
        const countDiem = await db.Diem.count({ where: { maLopHP } });

        if (existing.siSoHienTai > 0 || countReg > 0 || countDiem > 0) {
            throw { status: 400, message: "Không thể xóa lớp học phần đã có sinh viên đăng ký học." };
        }
        await LopHPRepository.delete(maLopHP);
        return { message: "Xóa lớp học phần thành công." };
    }
}

module.exports = new LopHPService();
