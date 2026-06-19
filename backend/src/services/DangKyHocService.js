const db = require("../models");
const DangKyHocRepository = require("../repository/DangKyHocRepository");
const ActiveDotRule = require("./registrationRules/ActiveDotRule");
const ClassExistsRule = require("./registrationRules/ClassExistsRule");
const AlreadyRegisteredRule = require("./registrationRules/AlreadyRegisteredRule");
const ClassCapacityRule = require("./registrationRules/ClassCapacityRule");
const ScheduleConflictRule = require("./registrationRules/ScheduleConflictRule");
const PrerequisitesRule = require("./registrationRules/PrerequisitesRule");
const MaxCreditsRule = require("./registrationRules/MaxCreditsRule");

const registrationRules = [
    new ActiveDotRule(),
    new ClassExistsRule(),
    new AlreadyRegisteredRule(),
    new ClassCapacityRule(),
    new ScheduleConflictRule(),
    new PrerequisitesRule(),
    new MaxCreditsRule()
];

class DangKyHocService {
    /**
     * Lấy đợt đăng ký đang mở
     */
    async getActiveDot(user, transaction = null) {
        return await DangKyHocRepository.getActiveDot(user, transaction);
    }

    /**
     * Lấy tất cả đợt đăng ký (cho Admin)
     */
    async getAllDots() {
        return await DangKyHocRepository.getAllDots();
    }

    /**
     * Lấy danh sách khóa học từ DB (từ SinhVien)
     */
    async getCohorts() {
        const uniqueCohorts = await db.SinhVien.findAll({
            attributes: [[db.sequelize.fn('DISTINCT', db.sequelize.col('khoaHoc')), 'khoaHoc']],
            raw: true
        });
        const cohorts = uniqueCohorts.map(sv => sv.khoaHoc).filter(Boolean);
        cohorts.sort((a, b) => parseInt(b) - parseInt(a));
        return cohorts;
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
            const currentYear = new Date().getFullYear();
            if (y1 < currentYear - 1 || y1 > currentYear + 2) {
                throw { status: 400, message: `Năm học (${namHoc}) không hợp lệ. Chỉ được phép tạo đợt đăng ký từ năm học ${currentYear - 1}-${currentYear} đến ${currentYear + 2}-${currentYear + 3}.` };
            }
        }

        if (khoaHoc !== undefined) {
            const currentYear = new Date().getFullYear();
            const baseCohort = currentYear - 4;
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

        if (namHoc !== undefined) {
            const [y1, y2] = namHoc.split("-").map(Number);
            if (ngayBatDau !== undefined) {
                const startYear = new Date(ngayBatDau).getFullYear();
                if (startYear !== y1 && startYear !== y2) {
                    throw { status: 400, message: `Năm của ngày bắt đầu (${startYear}) không thuộc năm học ${namHoc}. Phải là năm ${y1} hoặc ${y2}.` };
                }
            }
            if (ngayKetThuc !== undefined) {
                const endYear = new Date(ngayKetThuc).getFullYear();
                if (endYear !== y1 && endYear !== y2) {
                    throw { status: 400, message: `Năm của ngày kết thúc (${endYear}) không thuộc năm học ${namHoc}. Phải là năm ${y1} hoặc ${y2}.` };
                }
            }
        } else {
            const currentYear = new Date().getFullYear();
            if (ngayBatDau !== undefined) {
                const startYear = new Date(ngayBatDau).getFullYear();
                if (startYear < currentYear - 1 || startYear > currentYear + 3) {
                    throw { status: 400, message: `Năm bắt đầu (${startYear}) không hợp lệ.` };
                }
            }
            if (ngayKetThuc !== undefined) {
                const endYear = new Date(ngayKetThuc).getFullYear();
                if (endYear < currentYear - 1 || endYear > currentYear + 3) {
                    throw { status: 400, message: `Năm kết thúc (${endYear}) không hợp lệ.` };
                }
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
        const dot = await DangKyHocRepository.findDotById(id);
        if (!dot) {
            throw { status: 404, message: "Không tìm thấy đợt đăng ký." };
        }
        await DangKyHocRepository.updateDot(id, data);
        return { 
            message: "Cập nhật đợt đăng ký thành công.",
            dotInfo: {
                hocKy: dot.hocKy,
                namHoc: dot.namHoc,
                khoaHoc: dot.khoaHoc
            }
        };
    }

    /**
     * Xóa đợt đăng ký (Admin)
     */
    async deleteDot(id) {
        const dot = await DangKyHocRepository.findDotById(id);
        if (!dot) {
            throw { status: 404, message: "Không tìm thấy đợt đăng ký." };
        }
        const now = new Date();
        const start = new Date(dot.ngayBatDau);
        const end = new Date(dot.ngayKetThuc);
        if (now >= start && now <= end) {
            throw { status: 400, message: "Không thể xóa đợt đăng ký đang trong thời gian mở." };
        }
        await DangKyHocRepository.deleteDot(id);
        return { 
            message: "Xóa đợt đăng ký thành công.",
            dotInfo: {
                hocKy: dot.hocKy,
                namHoc: dot.namHoc,
                khoaHoc: dot.khoaHoc
            }
        };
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
        return await db.sequelize.transaction(async (transaction) => {
            const context = { transaction };

            // Chạy qua tất cả các luật validation được cấu hình theo mẫu Strategy
            for (const rule of registrationRules) {
                await rule.validate(mssv, maLopHP, context);
            }

            // Thực hiện đăng ký
            await DangKyHocRepository.register(mssv, maLopHP, transaction);

            // Tăng sĩ số
            await DangKyHocRepository.incrementClassSize(maLopHP, transaction);

            // Tạo bản ghi điểm mặc định
            await DangKyHocRepository.createDefaultDiem(mssv, maLopHP, transaction);

            return { message: `Đăng ký lớp ${maLopHP} thành công.` };
        });
    }

    /**
     * Hủy đăng ký lớp HP
     */
    async unregister(mssv, maLopHP) {
        return await db.sequelize.transaction(async (transaction) => {
            // Kiểm tra đợt đăng ký đang mở
            const activeDot = await this.getActiveDot({ vaiTro: "SinhVien", mssv }, transaction);
            if (!activeDot) {
                throw { status: 400, message: "Không thể hủy đăng ký ngoài thời gian đăng ký." };
            }

            // Kiểm tra đã đăng ký chưa
            const existing = await DangKyHocRepository.checkRegistration(mssv, maLopHP, transaction);
            if (!existing) {
                throw { status: 400, message: "Bạn chưa đăng ký lớp này." };
            }

            // Hủy đăng ký
            await DangKyHocRepository.unregister(mssv, maLopHP, transaction);

            // Giảm sĩ số
            await DangKyHocRepository.decrementClassSize(maLopHP, transaction);

            // Xóa bản ghi điểm
            await DangKyHocRepository.deleteDiem(mssv, maLopHP, transaction);

            return { message: `Đã hủy đăng ký lớp ${maLopHP}.` };
        });
    }
}

module.exports = new DangKyHocService();
