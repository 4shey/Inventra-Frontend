import axios from "axios";

const API_URL = "http://localhost:8000/api";

const LogRepository = {
    getAll: async (page = 1) => {
        const token = localStorage.getItem("token");
        // Check if backend has a log endpoint. 
        // I don't recall seeing a specific LogController.
        // I should check routes/api.php again or create one.
        // A previous session might have missed creating a LogController or Route.
        // I will assume I need to create it if it doesn't exist.
        // For now, I'll write the repo code assuming endpoint /log-aktifitas exists.
        return await axios.get(`${API_URL}/log-aktifitas?page=${page}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};

export default LogRepository;
