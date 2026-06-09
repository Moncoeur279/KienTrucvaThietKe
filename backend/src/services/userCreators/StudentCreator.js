const UserCreator = require("./UserCreator");
const StudentProfile = require("./StudentProfile");

class StudentCreator extends UserCreator {
    createUserProfile(account) {
        return new StudentProfile(account);
    }
}

module.exports = StudentCreator;
