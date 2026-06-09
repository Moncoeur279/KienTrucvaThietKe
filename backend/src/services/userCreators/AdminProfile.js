const UserProfile = require("./UserProfile");

class AdminProfile extends UserProfile {
    getUserData() {
        const data = super.getUserData();
        data.hoTen = "Quản trị viên";
        return data;
    }
}

module.exports = AdminProfile;
