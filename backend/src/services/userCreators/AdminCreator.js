const UserCreator = require("./UserCreator");
const AdminProfile = require("./AdminProfile");

class AdminCreator extends UserCreator {
    createUserProfile(account) {
        return new AdminProfile(account);
    }
}

module.exports = AdminCreator;
