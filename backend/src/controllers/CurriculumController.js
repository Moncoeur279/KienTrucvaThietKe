const db = require("../models");
const { Op } = require("sequelize");

class CurriculumController {
    /**
     * GET /api/admin/ctdt
     * Lấy tất cả chương trình đào tạo
     */
    async getAll(req, res) {
        try {
            const list = await db.ChuongTrinhDaoTao.findAll({
                order: [["maNganh", "ASC"], ["khoaApDung", "DESC"]]
            });
            return res.json({ list });
        } catch (err) {
            console.error("Lỗi lấy danh sách CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * GET /api/admin/ctdt/:id
     * Lấy chi tiết một chương trình đào tạo (kèm danh sách môn học)
     */
    async getDetail(req, res) {
        try {
            const { id } = req.params;
            const ctdt = await db.ChuongTrinhDaoTao.findByPk(id);
            if (!ctdt) return res.status(404).json({ message: "Không tìm thấy chương trình đào tạo." });

            const details = await db.ChiTietChuongTrinh.findAll({
                where: { chuongTrinhID: id },
                include: [{ model: db.MonHoc, attributes: ["tenMH", "soTinChi"] }],
                order: [["hocKyGoiY", "ASC"]]
            });

            return res.json({
                id: ctdt.id,
                maNganh: ctdt.maNganh,
                khoaApDung: ctdt.khoaApDung,
                subjects: details.map(d => ({
                    maMH: d.maMH,
                    tenMH: d.MonHoc?.tenMH || "",
                    soTinChi: d.MonHoc?.soTinChi || 0,
                    hocKyGoiY: d.hocKyGoiY
                }))
            });
        } catch (err) {
            console.error("Lỗi lấy chi tiết CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * POST /api/admin/ctdt
     * Tạo một chương trình đào tạo mới (có thể clone từ chương trình cũ)
     */
    async create(req, res) {
        try {
            const { maNganh, khoaApDung, cloneFromID } = req.body;
            if (!maNganh || !khoaApDung) {
                return res.status(400).json({ message: "Thiếu maNganh hoặc khoaApDung." });
            }

            const existing = await db.ChuongTrinhDaoTao.findOne({ where: { maNganh, khoaApDung } });
            if (existing) {
                return res.status(400).json({ message: `Chương trình đào tạo cho ngành ${maNganh} khóa ${khoaApDung} đã tồn tại.` });
            }

            // Lấy danh sách môn clone trước transaction (chỉ đọc)
            let sourceDetails = [];
            if (cloneFromID) {
                sourceDetails = await db.ChiTietChuongTrinh.findAll({ where: { chuongTrinhID: cloneFromID } });
            }

            // Bọc tạo CTDT + clone chi tiết trong transaction
            const { ctdt, count } = await db.sequelize.transaction(async (transaction) => {
                const ctdt = await db.ChuongTrinhDaoTao.create({ maNganh, khoaApDung }, { transaction });
                let count = 0;
                for (const sd of sourceDetails) {
                    await db.ChiTietChuongTrinh.create({
                        chuongTrinhID: ctdt.id,
                        maMH: sd.maMH,
                        hocKyGoiY: sd.hocKyGoiY
                    }, { transaction });
                    count++;
                }
                return { ctdt, count };
            });

            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Tạo chương trình đào tạo",
                "ChuongTrinhDaoTao",
                `Tạo CTDT ngành ${maNganh} khóa ${khoaApDung}${cloneFromID ? ` (sao chép ${count} môn từ ID: ${cloneFromID})` : ""}`
            );

            return res.status(201).json({
                message: "Tạo chương trình đào tạo thành công.",
                ctdt
            });
        } catch (err) {
            console.error("Lỗi tạo CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * DELETE /api/admin/ctdt/:id
     * Xóa một chương trình đào tạo
     */
    async delete(req, res) {
        try {
            const { id } = req.params;
            const ctdt = await db.ChuongTrinhDaoTao.findByPk(id);
            if (!ctdt) return res.status(404).json({ message: "Không tìm thấy chương trình đào tạo." });

            // Lấy tất cả CTDT của ngành này để xác định phạm vi ảnh hưởng
            const allCtdts = await db.ChuongTrinhDaoTao.findAll({
                where: { maNganh: ctdt.maNganh },
                order: [["khoaApDung", "ASC"]]
            });

            const idx = allCtdts.findIndex(c => c.id === ctdt.id);
            let inUse = false;

            if (allCtdts.length === 1) {
                // Đây là CTDT duy nhất của ngành này
                const studentCount = await db.SinhVien.count({
                    where: { maNganh: ctdt.maNganh }
                });
                if (studentCount > 0) inUse = true;
            } else if (idx !== -1) {
                if (idx === 0) {
                    // CTDT đầu tiên, ảnh hưởng các sinh viên có khóa học < K_next
                    const nextCtdt = allCtdts[1];
                    const studentCount = await db.SinhVien.count({
                        where: {
                            maNganh: ctdt.maNganh,
                            khoaHoc: { [Op.lt]: nextCtdt.khoaApDung }
                        }
                    });
                    if (studentCount > 0) inUse = true;
                } else {
                    const currKhoa = ctdt.khoaApDung;
                    if (idx === allCtdts.length - 1) {
                        // CTDT cuối cùng, ảnh hưởng các sinh viên có khóa học >= currKhoa
                        const studentCount = await db.SinhVien.count({
                            where: {
                                maNganh: ctdt.maNganh,
                                khoaHoc: { [Op.gte]: currKhoa }
                            }
                        });
                        if (studentCount > 0) inUse = true;
                    } else {
                        // CTDT ở giữa, ảnh hưởng các sinh viên có khóa học từ currKhoa đến < K_next
                        const nextCtdt = allCtdts[idx + 1];
                        const studentCount = await db.SinhVien.count({
                            where: {
                                maNganh: ctdt.maNganh,
                                khoaHoc: {
                                    [Op.and]: [
                                        { [Op.gte]: currKhoa },
                                        { [Op.lt]: nextCtdt.khoaApDung }
                                    ]
                                }
                            }
                        });
                        if (studentCount > 0) inUse = true;
                    }
                }
            }

            if (inUse) {
                return res.status(400).json({
                    message: `Không thể xóa chương trình đào tạo duy nhất của ngành ${ctdt.maNganh} khóa ${ctdt.khoaApDung} vì đang có sinh viên theo học.`
                });
            }

            await db.ChuongTrinhDaoTao.destroy({ where: { id } });

            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa chương trình đào tạo",
                "ChuongTrinhDaoTao",
                `Xóa CTDT ID: ${id} của ngành ${ctdt.maNganh} khóa ${ctdt.khoaApDung}`
            );

            return res.json({ message: "Xóa chương trình đào tạo thành công." });
        } catch (err) {
            console.error("Lỗi xóa CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * POST /api/admin/ctdt/:id/monhoc
     * Thêm môn học vào một học kỳ gợi ý của CTDT
     */
    async addSubject(req, res) {
        try {
            const { id } = req.params;
            const { maMH, hocKyGoiY } = req.body;
            if (!maMH || !hocKyGoiY) return res.status(400).json({ message: "Thiếu thông tin maMH hoặc hocKyGoiY." });

            const ctdt = await db.ChuongTrinhDaoTao.findByPk(id);
            if (!ctdt) return res.status(404).json({ message: "Không tìm thấy chương trình đào tạo." });

            const existing = await db.ChiTietChuongTrinh.findOne({ where: { chuongTrinhID: id, maMH } });
            if (existing) {
                return res.status(400).json({ message: `Môn học ${maMH} đã tồn tại trong chương trình này.` });
            }

            const subject = await db.MonHoc.findByPk(maMH);
            if (!subject) return res.status(404).json({ message: `Không tìm thấy môn học có mã ${maMH}.` });

            await db.ChiTietChuongTrinh.create({ chuongTrinhID: id, maMH, hocKyGoiY: parseInt(hocKyGoiY) });

            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Thêm môn vào CTDT",
                "ChuongTrinhDaoTao",
                `Thêm môn ${maMH} vào HK ${hocKyGoiY} của CTDT ${ctdt.maNganh} khóa ${ctdt.khoaApDung}`
            );

            return res.json({ message: "Thêm môn học vào chương trình thành công." });
        } catch (err) {
            console.error("Lỗi thêm môn vào CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * DELETE /api/admin/ctdt/:id/monhoc/:maMH
     * Xóa môn học khỏi CTDT
     */
    async removeSubject(req, res) {
        try {
            const { id, maMH } = req.params;

            const ctdt = await db.ChuongTrinhDaoTao.findByPk(id);
            if (!ctdt) return res.status(404).json({ message: "Không tìm thấy chương trình đào tạo." });

            const deleted = await db.ChiTietChuongTrinh.destroy({ where: { chuongTrinhID: id, maMH } });
            if (!deleted) return res.status(404).json({ message: "Không tìm thấy môn học trong chương trình." });

            const NhatKyRepository = require("../repository/NhatKyRepository");
            await NhatKyRepository.log(
                req.user.id,
                "Xóa môn khỏi CTDT",
                "ChuongTrinhDaoTao",
                `Xóa môn ${maMH} khỏi CTDT ${ctdt.maNganh} khóa ${ctdt.khoaApDung}`
            );

            return res.json({ message: "Xóa môn học khỏi chương trình thành công." });
        } catch (err) {
            console.error("Lỗi xóa môn khỏi CTDT:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * GET /api/admin/ctdt/subject-semesters
     * Lấy bản đồ học kỳ gợi ý của tất cả các môn học
     */
    async getSubjectSemesters(req, res) {
        try {
            const details = await db.ChiTietChuongTrinh.findAll({
                attributes: ["maMH", "hocKyGoiY"]
            });
            const semesters = {};
            details.forEach(d => {
                // If there are duplicates, we keep the one mapped to it
                semesters[d.maMH] = d.hocKyGoiY;
            });
            return res.json({ semesters });
        } catch (err) {
            console.error("Lỗi lấy semesters của môn học:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }

    /**
     * GET /api/student/curriculum
     * Lấy chương trình đào tạo áp dụng cho sinh viên hiện tại
     */
    async getStudentCurriculum(req, res) {
        try {
            const student = await db.SinhVien.findOne({ where: { accountID: req.user.id } });
            if (!student) return res.status(404).json({ message: "Không tìm thấy thông tin sinh viên." });

            // Tìm chương trình đào tạo phù hợp nhất (khóaApDung <= student.khoaHoc)
            const ctdt = await db.ChuongTrinhDaoTao.findOne({
                where: {
                    maNganh: student.maNganh,
                    khoaApDung: { [Op.lte]: student.khoaHoc }
                },
                order: [["khoaApDung", "DESC"]]
            });

            if (!ctdt) {
                // Fallback lấy ctdt đầu tiên của ngành đó
                const fallback = await db.ChuongTrinhDaoTao.findOne({
                    where: { maNganh: student.maNganh },
                    order: [["khoaApDung", "ASC"]]
                });
                if (!fallback) return res.json({ subjects: [] });

                const details = await db.ChiTietChuongTrinh.findAll({
                    where: { chuongTrinhID: fallback.id },
                    include: [{ model: db.MonHoc, attributes: ["tenMH", "soTinChi"] }]
                });
                return res.json({
                    ctdtID: fallback.id,
                    maNganh: fallback.maNganh,
                    khoaApDung: fallback.khoaApDung,
                    subjects: details.map(d => ({
                        maMH: d.maMH,
                        tenMH: d.MonHoc?.tenMH || "",
                        soTinChi: d.MonHoc?.soTinChi || 0,
                        hocKyGoiY: d.hocKyGoiY
                    }))
                });
            }

            const details = await db.ChiTietChuongTrinh.findAll({
                where: { chuongTrinhID: ctdt.id },
                include: [{ model: db.MonHoc, attributes: ["tenMH", "soTinChi"] }]
            });

            return res.json({
                ctdtID: ctdt.id,
                maNganh: ctdt.maNganh,
                khoaApDung: ctdt.khoaApDung,
                subjects: details.map(d => ({
                    maMH: d.maMH,
                    tenMH: d.MonHoc?.tenMH || "",
                    soTinChi: d.MonHoc?.soTinChi || 0,
                    hocKyGoiY: d.hocKyGoiY
                }))
            });
        } catch (err) {
            console.error("Lỗi lấy CTDT của SV:", err);
            return res.status(500).json({ message: "Lỗi server." });
        }
    }
}

module.exports = new CurriculumController();
