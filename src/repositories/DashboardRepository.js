import axios from "axios";

const API_URL = "http://localhost:8000/api";

const DashboardRepository = {
    getStats: async () => {
        const token = localStorage.getItem("token");
        return await axios.get(`${API_URL}/dashboard`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    },
};

export default DashboardRepository;
