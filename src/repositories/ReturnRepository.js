import axios from "axios";

const API_URL = "http://localhost:8000/api";

const ReturnRepository = {
    getAll: async (page = 1, search = "") => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/pengembalian?page=${page}&search=${search}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    create: async (data) => {
        const token = localStorage.getItem("token");
        return await axios.post(`${API_URL}/pengembalian`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    // ... update/delete if needed
};

export default ReturnRepository;
