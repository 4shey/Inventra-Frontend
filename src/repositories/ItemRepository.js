import axios from "axios";

const API_URL = "http://localhost:8000/api";

const ItemRepository = {
    getAll: async (page = 1, search = "") => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/alat?page=${page}&search=${search}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    create: async (data) => {
        const token = localStorage.getItem("token");
        return await axios.post(`${API_URL}/alat`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    update: async (id, data) => {
        const token = localStorage.getItem("token");
        return await axios.put(`${API_URL}/alat/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    delete: async (id) => {
        const token = localStorage.getItem("token");
        return await axios.delete(`${API_URL}/alat/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};

export default ItemRepository;
