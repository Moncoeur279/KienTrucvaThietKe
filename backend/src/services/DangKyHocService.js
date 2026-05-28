const DangKyHocRepository = require("../repository/DangKyHocRepository");

class DangKyHocService {
    /**
     * Lấy đợt đăng ký đang mở
     */
    async getActiveDot(user) {
        return await DangKyHocRepository.getActiveDot(user);
    }

    /**
     * Lấy tất cả đợt đăng ký (cho Admin)
     */
    async getAllDots() {
        return await DangKyHocRepository.getAllDots();
    }

    validateDotData(data, isUpdate = false) {
        const { hocKy, namHoc, khoaHoc, ngayBatDau, ngayKetThuc } = data;

        if (!isUpdate) {
            if (!hocKy || !namHoc || !khoaHoc || !ngayBatDau || !ngayKetThuc) {
                throw { status: 400, message: "Vui lòng nhập đầy đủ thông tin đợt đăng ký." };
            }
        }

        if (hocKy !== undefined && (hocKy < 1 || hocKy > 3)) {
            throw { status: 400, message: "Học kỳ không hợp lệ (chỉ được chọn từ 1 đến 3)." };
        }

        if (namHoc !== undefined) {
            const regex = /^(\d{4})-(\d{4})$/;
            if (!regex.test(namHoc)) {
                throw { status: 400, message: "Năm học không đúng định dạng YYYY-YYYY (VD: 2025-2026)." };
            }
            const [, y1, y2] = namHoc.match(regex).map(Number);
            if (y2 - y1 !== 1) {
                throw { status: 400, message: "Năm học kết thúc phải bằng năm học bắt đầu cộng 1." };
            }
        }

        if (khoaHoc !== undefined) {
            const currentYear = new Date().getFullYear();
            const baseCohort = currentYear - 3;
            if (khoaHoc.startsWith("Trước ")) {
                const limitYear = parseInt(khoaHoc.split(" ")[1]);
                if (isNaN(limitYear) || limitYear < 2010 || limitYear > currentYear) {
                    throw { status: 400, message: `Khóa học cũ không hợp lệ.` };
                }
            } else {
                const yearNum = parseInt(khoaHoc);
                if (isNaN(yearNum) || yearNum < baseCohort || yearNum > currentYear + 2) {
                    throw { status: 400, message: `Khóa học không hợp lệ. Phải từ ${baseCohort} đến ${currentYear + 2} hoặc có dạng "Trước ${baseCohort}".` };
                }
            }
        }

        if (ngayBatDau !== undefined && ngayKetThuc !== undefined) {
            if (new Date(ngayBatDau) >= new Date(ngayKetThuc)) {
                throw { status: 400, message: "Ngày bắt đầu phải trước ngày kết thúc." };
            }
        }

        const currentYear = new Date().getFullYear();
        if (ngayBatDau !== undefined) {
            const startYear = new Date(ngayBatDau).getFullYear();
            if (startYear < currentYear - 1 || startYear > currentYear + 1) {
                throw { status: 400, message: `Năm bắt đầu (${startYear}) không hợp lệ. Phải nằm trong khoảng từ ${currentYear - 1} đến ${currentYear + 1}.` };
            }
        }
        if (ngayKetThuc !== undefined) {
            const endYear = new Date(ngayKetThuc).getFullYear();
            if (endYear < currentYear - 1 || endYear > currentYear + 1) {
                throw { status: 400, message: `Năm kết thúc (${endYear}) không hợp lệ. Phải nằm trong khoảng từ ${currentYear - 1} đến ${currentYear + 1}.` };
            }
        }
    }

    /**
     * Tạo đợt đăng ký (Admin)
     */
    async createDot(data) {
        this.validateDotData(data, false);
        const { hocKy, namHoc, khoaHoc, ngayBatDau, ngayKetThuc, soTinChiToiDa } = data;

        return await DangKyHocRepository.createDot({
            hocKy,
            namHoc,
            khoaHoc,
            ngayBatDau,
            ngayKetThuc,
            soTinChiToiDa: soTinChiToiDa || 25,
        });
    }

    /**
     * Cập nhật đợt đăng ký (Admin)
     */
    async updateDot(id, data) {
        this.validateDotData(data, true);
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
        const activeDot = await this.getActiveDot({ vaiTro: "SinhVien", mssv });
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

        // 7.5. Kiểm tra trùng thời khóa biểu
        if (lopHP.thu && lopHP.tietBatDau && lopHP.tietKetThuc) {
            for (const reg of registered) {
                const regLHP = reg.LopHP;
                if (regLHP && regLHP.thu === lopHP.thu && regLHP.tietBatDau && regLHP.tietKetThuc) {
                    if (lopHP.tietBatDau <= regLHP.tietKetThuc && lopHP.tietKetThuc >= regLHP.tietBatDau) {
                        throw {
                            status: 400,
                            message: `Trùng lịch học: Lớp này trùng lịch với lớp ${regLHP.maLopHP} (${regLHP.MonHoc?.tenMH || regLHP.maMH}) vào Thứ ${lopHP.thu}, Tiết ${regLHP.tietBatDau}-${regLHP.tietKetThuc}.`
                        };
                    }
                }
            }
        }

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
        const activeDot = await this.getActiveDot({ vaiTro: "SinhVien", mssv });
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
