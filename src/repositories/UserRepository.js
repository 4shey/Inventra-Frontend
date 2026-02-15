import axios from "axios";

const API_URL = "http://localhost:8000/api";

const UserRepository = {
    getAll: async (page = 1, search = "") => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/users?page=${page}&search=${search}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    create: async (data) => {
        const token = localStorage.getItem("token");
        return await axios.post(`${API_URL}/users`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    update: async (id, data) => {
        const token = localStorage.getItem("token");
        return await axios.put(`${API_URL}/users/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    delete: async (id) => {
        const token = localStorage.getItem("token");
        return await axios.delete(`${API_URL}/users/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};

export default UserRepository;
