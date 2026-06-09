class UserCreator {
    /**
     * Factory Method - Ghi đè bởi các Creator con để trả về đối tượng UserProfile tương ứng
     * @param {object} account 
     * @returns {UserProfile}
     */
    createUserProfile(account) {
        throw new Error("Method 'createUserProfile()' must be implemented by subclasses.");
    }
}

module.exports = UserCreator;
