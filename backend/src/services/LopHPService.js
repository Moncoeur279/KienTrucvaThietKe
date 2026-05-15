const LopHPRepository = require("../repository/LopHPRepository");
const MonHocRepository = require("../repository/MonHocRepository");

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
        if (!maLopHP || !maMH || !maGV) throw { status: 400, message: "Thiếu mã lớp HP, mã MH hoặc mã GV." };
        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (existing) throw { status: 400, message: `Mã lớp HP "${maLopHP}" đã tồn tại.` };
        const mon = await MonHocRepository.findByMaMH(maMH);
        if (!mon) throw { status: 404, message: "Môn học không tồn tại." };
        return await LopHPRepository.create({
            maLopHP, maMH, maGV, hocKy: hocKy || null, namHoc: namHoc || null,
            phongHoc: phongHoc || null, thu: thu || null,
            tietBatDau: tietBatDau || null, tietKetThuc: tietKetThuc || null,
            siSoToiDa: siSoToiDa || 50, siSoHienTai: 0,
        });
    }

    async update(maLopHP, data) {
        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (!existing) throw { status: 404, message: "Không tìm thấy lớp HP." };
        const updateData = {};
        ["maMH", "maGV", "hocKy", "namHoc", "phongHoc", "thu", "tietBatDau", "tietKetThuc", "siSoToiDa"].forEach(k => {
            if (data[k] !== undefined) updateData[k] = data[k];
        });
        await LopHPRepository.update(maLopHP, updateData);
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
}

module.exports = new LopHPService();
