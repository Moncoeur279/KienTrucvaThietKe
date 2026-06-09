const UserProfile = require("./UserProfile");
const UserRepository = require("../../repository/UserRepository");

class StudentProfile extends UserProfile {
    constructor(account) {
        super(account);
        this.sinhVien = null;
    }

    async loadDetails() {
        this.sinhVien = await UserRepository.findStudentByAccountID(this.account.id);
    }

    getUserData() {
        const data = super.getUserData();
        if (this.sinhVien) {
            data.mssv = this.sinhVien.mssv;
            data.hoTen = this.sinhVien.hoTen;
            data.lop = this.sinhVien.lop;
            data.khoaHoc = this.sinhVien.khoaHoc;
            data.maNganh = this.sinhVien.maNganh;
        }
        return data;
    }

    getTokenPayload() {
        const payload = super.getTokenPayload();
        if (this.sinhVien) {
            payload.mssv = this.sinhVien.mssv;
        }
        return payload;
    }
}

module.exports = StudentProfile;
