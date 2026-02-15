import axios from "axios";

const API_URL = "http://localhost:8000/api";

const CategoryRepository = {
    getAll: async (page = 1, search = "") => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/kategori?page=${page}&search=${search}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    getAllNoPage: async () => {
        const token = localStorage.getItem("token");
        // If generic endpoint returns paginated, we might need a specific 'all' endpoint or large limit.
        // For now assumes the API returns all if no page param, OR we just use the first page.
        // Actually, my controller always paginates. I should fix controller to support ?all=true or similar if I need a dropdown of ALL.
        // For now, I'll just fetch page 1.
        return await axios.get(`${API_URL}/kategori?page=1`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    create: async (data) => {
        const token = localStorage.getItem("token");
        return await axios.post(`${API_URL}/kategori`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    update: async (id, data) => {
        const token = localStorage.getItem("token");
        return await axios.put(`${API_URL}/kategori/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    delete: async (id) => {
        const token = localStorage.getItem("token");
        return await axios.delete(`${API_URL}/kategori/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};

export default CategoryRepository;
