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
        if (!maLopHP || !maMH || !maGV || !hocKy || !namHoc || !phongHoc || !thu || !tietBatDau || !tietKetThuc || !siSoToiDa) {
            throw { status: 400, message: "Vui lòng điền đầy đủ thông tin bắt buộc: Môn học, Giảng viên, Học kỳ, Năm học, Thứ, Tiết học, Phòng học và Sĩ số tối đa." };
        }
        
        const maxCap = parseInt(siSoToiDa, 10);
        if (isNaN(maxCap) || maxCap <= 0) {
            throw { status: 400, message: "Sĩ số tối đa phải là số nguyên dương." };
        }

        const existing = await LopHPRepository.findByMaLopHP(maLopHP);
        if (existing) throw { status: 400, message: `Mã lớp HP "${maLopHP}" đã tồn tại.` };
        
        // Validate subject validity
        const mon = await MonHocRepository.findByMaMH(maMH);
        if (!mon) throw { status: 404, message: "Môn học không tồn tại." };

        // Validate room scheduling conflict
        if (phongHoc && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictRoom = await LopHPRepository.findConflictRoom({
                hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc
            });
            if (conflictRoom) {
                throw {
                    status: 400,
                    message: `Trùng lịch phòng học: Phòng ${phongHoc} đã được xếp cho lớp ${conflictRoom.maLopHP} (${conflictRoom.maMH}) vào Thứ ${thu}, Tiết ${conflictRoom.tietBatDau}-${conflictRoom.tietKetThuc} cùng học kỳ.`
                };
            }
        }

        // Validate teacher scheduling conflict
        if (maGV && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictTeacher = await LopHPRepository.findConflictTeacher({
                hocKy, namHoc, maGV, thu, tietBatDau, tietKetThuc
            });
            if (conflictTeacher) {
                throw {
                    status: 400,
                    message: `Trùng lịch giảng viên: Giảng viên đã được xếp cho lớp ${conflictTeacher.maLopHP} (${conflictTeacher.maMH}) vào Thứ ${thu}, Tiết ${conflictTeacher.tietBatDau}-${conflictTeacher.tietKetThuc} cùng học kỳ.`
                };
            }
        }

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

        // Validate subject validity if it is being changed
        if (updateData.maMH !== undefined) {
            const mon = await MonHocRepository.findByMaMH(updateData.maMH);
            if (!mon) throw { status: 404, message: "Môn học không tồn tại." };
        }

        // Merge existing values with updates for conflict checks
        const merged = { ...existing.toJSON(), ...updateData };
        const { hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, maGV } = merged;

        // Validate room scheduling conflict
        if (phongHoc && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictRoom = await LopHPRepository.findConflictRoom({
                hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, excludeMaLopHP: maLopHP
            });
            if (conflictRoom) {
                throw {
                    status: 400,
                    message: `Trùng lịch phòng học: Phòng ${phongHoc} đã được xếp cho lớp ${conflictRoom.maLopHP} (${conflictRoom.maMH}) vào Thứ ${thu}, Tiết ${conflictRoom.tietBatDau}-${conflictRoom.tietKetThuc} cùng học kỳ.`
                };
            }
        }

        // Validate teacher scheduling conflict
        if (maGV && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictTeacher = await LopHPRepository.findConflictTeacher({
                hocKy, namHoc, maGV, thu, tietBatDau, tietKetThuc, excludeMaLopHP: maLopHP
            });
            if (conflictTeacher) {
                throw {
                    status: 400,
                    message: `Trùng lịch giảng viên: Giảng viên đã được xếp cho lớp ${conflictTeacher.maLopHP} (${conflictTeacher.maMH}) vào Thứ ${thu}, Tiết ${conflictTeacher.tietBatDau}-${conflictTeacher.tietKetThuc} cùng học kỳ.`
                };
            }
        }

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
