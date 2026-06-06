const MonHocRepository = require("../repository/MonHocRepository");

class MonHocService {
    async getAll() {
        const list = await MonHocRepository.getAll();
        return list.map(m => {
            const p = m.toJSON();
            return {
                maMH: p.maMH, tenMH: p.tenMH, soTinChi: p.soTinChi,
                tyLeCC: p.tyLeCC, tyLeGK: p.tyLeGK, tyLeCK: p.tyLeCK,
                soLopHP: (p.LopHPs || []).length,
                monTienQuyet: (p.MHTienQuyet || []).map(tq => ({ maMH: tq.maMH, tenMH: tq.tenMH })),
            };
        });
    }

    async create(data) {
        const { maMH, tenMH, soTinChi, tyLeCC, tyLeGK, tyLeCK, maNganh } = data;
        if (!maMH || !tenMH || !soTinChi) throw { status: 400, message: "Thiếu mã MH, tên MH hoặc số tín chỉ." };
        const existing = await MonHocRepository.findByMaMH(maMH);
        if (existing) throw { status: 400, message: `Mã môn học "${maMH}" đã tồn tại.` };
        return await MonHocRepository.create({ 
            maMH, 
            tenMH, 
            soTinChi, 
            tyLeCC: tyLeCC || 0, 
            tyLeGK: tyLeGK || 0, 
            tyLeCK: tyLeCK || 0,
            maNganh: maNganh || "CNTT"
        });
    }

    async update(maMH, data) {
        const existing = await MonHocRepository.findByMaMH(maMH);
        if (!existing) throw { status: 404, message: "Không tìm thấy môn học." };
        const updateData = {};
        if (data.tenMH !== undefined) updateData.tenMH = data.tenMH;
        if (data.soTinChi !== undefined) updateData.soTinChi = data.soTinChi;
        if (data.tyLeCC !== undefined) updateData.tyLeCC = data.tyLeCC;
        if (data.tyLeGK !== undefined) updateData.tyLeGK = data.tyLeGK;
        if (data.tyLeCK !== undefined) updateData.tyLeCK = data.tyLeCK;
        await MonHocRepository.update(maMH, updateData);
        return { message: "Cập nhật môn học thành công." };
    }

    async addPrerequisite(maMH, maMHTienQuyet) {
        if (maMH === maMHTienQuyet) throw { status: 400, message: "Không thể gán môn tiên quyết cho chính nó." };
        const mon = await MonHocRepository.findByMaMH(maMH);
        if (!mon) throw { status: 404, message: "Không tìm thấy môn học." };
        const tq = await MonHocRepository.findByMaMH(maMHTienQuyet);
        if (!tq) throw { status: 404, message: "Không tìm thấy môn tiên quyết." };
        const exists = await MonHocRepository.findPrerequisite(maMH, maMHTienQuyet);
        if (exists) throw { status: 400, message: "Môn tiên quyết này đã được gán." };
        await MonHocRepository.addPrerequisite(maMH, maMHTienQuyet);
        return { message: `Đã gán "${tq.tenMH}" làm môn tiên quyết của "${mon.tenMH}".` };
    }

    async removePrerequisite(maMH, maMHTienQuyet) {
        await MonHocRepository.removePrerequisite(maMH, maMHTienQuyet);
        return { message: "Đã xóa môn tiên quyết." };
    }

    async delete(maMH) {
        const existing = await MonHocRepository.findByMaMH(maMH);
        if (!existing) throw { status: 404, message: "Không tìm thấy môn học." };

        const db = require("../models");

        // Ràng buộc 1: Chưa có lớp học phần của môn đó
        const lopHP = await db.LopHP.findOne({ where: { maMH } });
        if (lopHP) throw { status: 400, message: "Môn học đã có lớp học phần được mở, không thể xóa!" };

        // Ràng buộc 2: Chưa có sinh viên đăng ký (qua lớp HP)
        const registered = await db.DangKyHoc.findOne({
            include: [{ model: db.LopHP, where: { maMH } }]
        });
        if (registered) throw { status: 400, message: "Môn học đã có sinh viên đăng ký học tập, không thể xóa!" };

        // Ràng buộc 3: Chưa có dữ liệu điểm sinh viên
        const scoreExists = await db.Diem.findOne({
            include: [{ model: db.LopHP, where: { maMH } }]
        });
        if (scoreExists) throw { status: 400, message: "Môn học đã có dữ liệu điểm thi của sinh viên, không thể xóa!" };

        // Ràng buộc phụ: Môn học tiên quyết của môn khác
        const isPrereq = await db.MonHocTienQuyet.findOne({ where: { maMHTienQuyet: maMH } });
        if (isPrereq) throw { status: 400, message: "Môn học đang là điều kiện tiên quyết của môn học khác, không thể xóa!" };

        // Ràng buộc phụ: Thuộc chương trình đào tạo
        const inCtdt = await db.ChiTietChuongTrinh.findOne({ where: { maMH } });
        if (inCtdt) throw { status: 400, message: "Môn học đang nằm trong khung chương trình đào tạo, không thể xóa trước khi loại bỏ khỏi CTĐT!" };

        // Xóa các liên kết tiên quyết mà môn học này tự gán
        await db.MonHocTienQuyet.destroy({ where: { maMH } });

        // Thực hiện xóa môn học
        await MonHocRepository.delete(maMH);
        return { message: "Xóa môn học thành công." };
    }
}

module.exports = new MonHocService();
