import api from "@/api/axios";

/**
 * Repository khusus AUTH / LOGIN
 * TIDAK ADA LOGIC UI di sini
 */
const LoginRepository = {
    /**
     * Request login ke backend
     * @param {string} username
     * @param {string} password
     */
    login(username, password) {
        return api.post("/login", {
            username,
            password
        });
    },
    /**
     * Request logout ke backend
     */
    logout: async () => {
        const token = localStorage.getItem("token");
        return await api.post("/logout", {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
    }
};

export default LoginRepository;
