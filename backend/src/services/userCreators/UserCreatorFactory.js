const StudentCreator = require("./StudentCreator");
const TeacherCreator = require("./TeacherCreator");
const AdminCreator = require("./AdminCreator");

class UserCreatorFactory {
    /**
     * Lấy đối tượng Creator phù hợp với vai trò của tài khoản
     * @param {string} vaiTro
     * @returns {UserCreator}
     */
    static getCreator(vaiTro) {
        switch (vaiTro) {
            case "SinhVien":
                return new StudentCreator();
            case "GiangVien":
                return new TeacherCreator();
            case "Admin":
                return new AdminCreator();
            default:
                throw new Error(`Unsupported role: ${vaiTro}`);
        }
    }
}

module.exports = UserCreatorFactory;
