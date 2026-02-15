import axios from "axios";

const API_URL = "http://localhost:8000/api";

const BorrowingRepository = {
    getAll: async (page = 1, status = "", search = "") => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/peminjaman?page=${page}&status=${status}&search=${search}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    create: async (data) => {
        const token = localStorage.getItem("token");
        return await axios.post(`${API_URL}/peminjaman`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    update: async (id, data) => {
        const token = localStorage.getItem("token");
        return await axios.put(`${API_URL}/peminjaman/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    delete: async (id) => {
        const token = localStorage.getItem("token");
        return await axios.delete(`${API_URL}/peminjaman/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    // Helper to just update status
    updateStatus: async (id, status, petugasId = null) => {
        const token = localStorage.getItem("token");
        const data = { Status: status };
        if (petugasId) data.Petugas_Id = petugasId;

        return await axios.put(`${API_URL}/peminjaman/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    }
};

export default BorrowingRepository;
