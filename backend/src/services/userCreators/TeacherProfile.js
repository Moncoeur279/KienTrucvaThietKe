const UserProfile = require("./UserProfile");
const UserRepository = require("../../repository/UserRepository");

class TeacherProfile extends UserProfile {
    constructor(account) {
        super(account);
        this.giangVien = null;
    }

    async loadDetails() {
        this.giangVien = await UserRepository.findTeacherByAccountID(this.account.id);
    }

    getUserData() {
        const data = super.getUserData();
        if (this.giangVien) {
            data.maGV = this.giangVien.maGV;
            data.hoTen = this.giangVien.hoTen;
            data.khoa = this.giangVien.khoa;
        }
        return data;
    }

    getTokenPayload() {
        const payload = super.getTokenPayload();
        if (this.giangVien) {
            payload.maGV = this.giangVien.maGV;
        }
        return payload;
    }
}

module.exports = TeacherProfile;
