const UserCreator = require("./UserCreator");
const TeacherProfile = require("./TeacherProfile");

class TeacherCreator extends UserCreator {
    createUserProfile(account) {
        return new TeacherProfile(account);
    }
}

module.exports = TeacherCreator;
