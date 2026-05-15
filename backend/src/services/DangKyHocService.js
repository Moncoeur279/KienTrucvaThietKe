const DangKyHocRepository = require("../repository/DangKyHocRepository");

class DangKyHocService {
    /**
     * Lấy đợt đăng ký đang mở
     */
    async getActiveDot() {
        return await DangKyHocRepository.getActiveDot();
    }

    /**
     * Lấy tất cả đợt đăng ký (cho Admin)
     */
    async getAllDots() {
        return await DangKyHocRepository.getAllDots();
    }

    /**
     * Tạo đợt đăng ký (Admin)
     */
    async createDot(data) {
        const { hocKy, namHoc, ngayBatDau, ngayKetThuc, soTinChiToiDa } = data;

        if (!hocKy || !namHoc || !ngayBatDau || !ngayKetThuc) {
            throw { status: 400, message: "Vui lòng nhập đầy đủ thông tin đợt đăng ký." };
        }

        if (new Date(ngayBatDau) >= new Date(ngayKetThuc)) {
            throw { status: 400, message: "Ngày bắt đầu phải trước ngày kết thúc." };
        }

        return await DangKyHocRepository.createDot({
            hocKy,
            namHoc,
            ngayBatDau: new Date(ngayBatDau),
            ngayKetThuc: new Date(ngayKetThuc),
            soTinChiToiDa: soTinChiToiDa || 25,
        });
    }

    /**
     * Cập nhật đợt đăng ký (Admin)
     */
    async updateDot(id, data) {
        await DangKyHocRepository.updateDot(id, data);
        return { message: "Cập nhật đợt đăng ký thành công." };
    }

    /**
     * Xóa đợt đăng ký (Admin)
     */
    async deleteDot(id) {
        await DangKyHocRepository.deleteDot(id);
        return { message: "Xóa đợt đăng ký thành công." };
    }

    /**
     * Lấy danh sách lớp HP có thể đăng ký
     */
    async getAvailableClasses(hocKy, namHoc) {
        const classes = await DangKyHocRepository.getAvailableClasses(hocKy, namHoc);
        return classes.map((cls) => {
            const plain = cls.toJSON();
            return {
                maLopHP: plain.maLopHP,
                maMH: plain.maMH,
                tenMH: plain.MonHoc?.tenMH,
                soTinChi: plain.MonHoc?.soTinChi,
                giangVien: plain.GiangVien?.hoTen,
                maGV: plain.maGV,
                hocKy: plain.hocKy,
                namHoc: plain.namHoc,
                phongHoc: plain.phongHoc,
                thu: plain.thu,
                tietBatDau: plain.tietBatDau,
                tietKetThuc: plain.tietKetThuc,
                siSoToiDa: plain.siSoToiDa,
                siSoHienTai: plain.siSoHienTai,
                conLai: (plain.siSoToiDa || 0) - (plain.siSoHienTai || 0),
            };
        });
    }

    /**
     * Lấy danh sách môn đã đăng ký của sinh viên
     */
    async getRegisteredClasses(mssv, hocKy, namHoc) {
        const regs = await DangKyHocRepository.getRegisteredClasses(mssv, hocKy, namHoc);
        return regs.map((r) => {
            const plain = r.toJSON();
            return {
                maLopHP: plain.maLopHP,
                maMH: plain.LopHP?.maMH,
                tenMH: plain.LopHP?.MonHoc?.tenMH,
                soTinChi: plain.LopHP?.MonHoc?.soTinChi,
                giangVien: plain.LopHP?.GiangVien?.hoTen,
                phongHoc: plain.LopHP?.phongHoc,
                thu: plain.LopHP?.thu,
                tietBatDau: plain.LopHP?.tietBatDau,
                tietKetThuc: plain.LopHP?.tietKetThuc,
                ngayDangKy: plain.ngayDangKy,
                trangThai: plain.trangThai,
            };
        });
    }

    /**
     * Đăng ký lớp HP
     */
    async register(mssv, maLopHP) {
        // 1. Kiểm tra đợt đăng ký đang mở
        const activeDot = await DangKyHocRepository.getActiveDot();
        if (!activeDot) {
            throw { status: 400, message: "Hiện không có đợt đăng ký nào đang mở." };
        }

        // 2. Kiểm tra lớp HP tồn tại
        const lopHP = await DangKyHocRepository.findClassByMaLopHP(maLopHP);
        if (!lopHP) {
            throw { status: 404, message: "Không tìm thấy lớp học phần." };
        }

        // 3. Kiểm tra lớp HP thuộc đợt đăng ký hiện tại
        if (lopHP.hocKy !== activeDot.hocKy || lopHP.namHoc !== activeDot.namHoc) {
            throw { status: 400, message: "Lớp học phần không thuộc đợt đăng ký hiện tại." };
        }

        // 4. Kiểm tra đã đăng ký chưa
        const existing = await DangKyHocRepository.checkRegistration(mssv, maLopHP);
        if (existing) {
            throw { status: 400, message: "Bạn đã đăng ký lớp này rồi." };
        }

        // 5. Kiểm tra đã đăng ký cùng môn trong cùng kỳ chưa
        const sameSubject = await DangKyHocRepository.checkSameSubjectInSemester(
            mssv, lopHP.maMH, lopHP.hocKy, lopHP.namHoc
        );
        if (sameSubject) {
            throw { status: 400, message: "Bạn đã đăng ký môn này trong học kỳ này rồi (lớp khác)." };
        }

        // 6. Kiểm tra sĩ số
        if (lopHP.siSoToiDa && lopHP.siSoHienTai >= lopHP.siSoToiDa) {
            throw { status: 400, message: "Lớp học phần đã đủ sĩ số." };
        }

        // 7. Kiểm tra tổng tín chỉ đăng ký không vượt quá giới hạn
        const registered = await DangKyHocRepository.getRegisteredClasses(
            mssv, activeDot.hocKy, activeDot.namHoc
        );
        const currentCredits = registered.reduce((sum, r) => {
            const plain = r.toJSON();
            return sum + (plain.LopHP?.MonHoc?.soTinChi || 0);
        }, 0);
        const newCredits = lopHP.MonHoc?.soTinChi || 0;

        if (activeDot.soTinChiToiDa && (currentCredits + newCredits) > activeDot.soTinChiToiDa) {
            throw {
                status: 400,
                message: `Vượt quá số tín chỉ tối đa (${activeDot.soTinChiToiDa}). Bạn đang có ${currentCredits} TC, môn này ${newCredits} TC.`,
            };
        }

        // 8. Kiểm tra môn tiên quyết
        const prerequisites = await DangKyHocRepository.getPrerequisites(lopHP.maMH);
        if (prerequisites.length > 0) {
            const passedSubjects = await DangKyHocRepository.getPassedSubjects(mssv);
            const passedMaMH = passedSubjects.map(d => d.LopHP?.maMH).filter(Boolean);

            for (const prereq of prerequisites) {
                if (!passedMaMH.includes(prereq.maMHTienQuyet)) {
                    throw {
                        status: 400,
                        message: `Chưa đạt môn tiên quyết: ${prereq.maMHTienQuyet}. Vui lòng hoàn thành trước khi đăng ký.`,
                    };
                }
            }
        }

        // 9. Thực hiện đăng ký
        await DangKyHocRepository.register(mssv, maLopHP);

        // 10. Tăng sĩ số
        await DangKyHocRepository.incrementClassSize(maLopHP);

        // 11. Tạo bản ghi điểm mặc định
        await DangKyHocRepository.createDefaultDiem(mssv, maLopHP);

        return { message: `Đăng ký lớp ${maLopHP} thành công.` };
    }

    /**
     * Hủy đăng ký lớp HP
     */
    async unregister(mssv, maLopHP) {
        // Kiểm tra đợt đăng ký đang mở
        const activeDot = await DangKyHocRepository.getActiveDot();
        if (!activeDot) {
            throw { status: 400, message: "Không thể hủy đăng ký ngoài thời gian đăng ký." };
        }

        // Kiểm tra đã đăng ký chưa
        const existing = await DangKyHocRepository.checkRegistration(mssv, maLopHP);
        if (!existing) {
            throw { status: 400, message: "Bạn chưa đăng ký lớp này." };
        }

        // Hủy đăng ký
        await DangKyHocRepository.unregister(mssv, maLopHP);

        // Giảm sĩ số
        await DangKyHocRepository.decrementClassSize(maLopHP);

        // Xóa bản ghi điểm
        await DangKyHocRepository.deleteDiem(mssv, maLopHP);

        return { message: `Đã hủy đăng ký lớp ${maLopHP}.` };
    }
}

module.exports = new DangKyHocService();
