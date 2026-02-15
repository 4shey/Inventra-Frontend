import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logoInventra from "@/assets/logo/logo-inventra.png";
import LoginRepository from "@/repositories/LoginRepository";


export default function Login() {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [errors, setErrors] = useState({
        username: "",
        password: "",
    });

    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        let newErrors = { username: "", password: "" };

        if (!username) newErrors.username = "Username wajib diisi";
        if (!password) newErrors.password = "Password wajib diisi";

        setErrors(newErrors);
        if (newErrors.username || newErrors.password) return;

        setIsLoading(true);

        try {
            const res = await LoginRepository.login(username, password);

            const token = res.data.data.token;
            const user = res.data.data.user;

            localStorage.setItem("token", token);
            localStorage.setItem("role", user.role);

            console.log("Login berhasil:", user);

            switch (user.role) {
                case "Admin":
                    navigate("/admin/dashboard");
                    break;
                case "Petugas":
                    navigate("/petugas/dashboard");
                    break;
                case "Peminjam":
                    navigate("/peminjam/dashboard");
                    break;
                default:
                    setErrors(prev => ({ ...prev, password: "Role tidak dikenali" }));
            }

        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.message || "Login gagal";
            if (msg.toLowerCase().includes("username")) {
                setErrors(prev => ({ ...prev, username: msg }));
            } else {
                setErrors(prev => ({ ...prev, password: msg }));
            }
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="min-h-screen flex items-center justify-center bg-[color:var(--color-primary)]/10 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-4xl"
            >
                <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
                    <div className="flex flex-col md:flex-row">

                        {/* LEFT */}
                        <div className="w-full md:w-3/4 px-12 py-24">
                            <h1 className="text-2xl md:text-3xl font-bold text-center mb-8 text-[#2F4C6A]">
                                Login
                            </h1>

                            <form onSubmit={handleSubmit} className="space-y-6">

                                {/* USERNAME */}
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700">
                                        Username
                                    </label>

                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <svg
                                                className="w-5 h-5 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                />
                                            </svg>
                                        </div>

                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => {
                                                setUsername(e.target.value);
                                                if (errors.username) setErrors({ ...errors, username: "" });
                                            }}
                                            className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors
                        focus:outline-none focus:ring-2
                        ${errors.username
                                                    ? "border-red-500 focus:ring-red-300"
                                                    : "border-gray-300 focus:ring-[#2F4C6A]/30 focus:border-[#2F4C6A]"
                                                }`}
                                            placeholder="Masukkan username"
                                        />
                                    </div>

                                    {/* INLINE ERROR */}
                                    {errors.username && (
                                        <p className="text-sm text-red-500 mt-1 animate-pulse">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                {/* PASSWORD */}
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700">
                                        Password
                                    </label>

                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <svg
                                                className="w-5 h-5 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                                />
                                            </svg>
                                        </div>

                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                if (errors.password) setErrors({ ...errors, password: "" });
                                            }}
                                            className={`w-full pl-10 pr-12 py-3 rounded-lg border transition-colors
                        focus:outline-none focus:ring-2
                        ${errors.password
                                                    ? "border-red-500 focus:ring-red-300"
                                                    : "border-gray-300 focus:ring-[#2F4C6A]/30 focus:border-[#2F4C6A]"
                                                }`}
                                            placeholder="Masukkan password"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                {showPassword ? (
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />

                                                ) : (
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3 3l18 18"
                                                    />
                                                )}
                                            </svg>
                                        </button>

                                    </div>

                                    {/* INLINE ERROR */}
                                    {errors.password && (
                                        <p className="text-sm text-red-500 mt-1 animate-pulse">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-3 rounded-lg font-semibold text-white
                             bg-[#2F4C6A] hover:opacity-90 active:scale-95 transition disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                                >
                                    {isLoading ? (
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        "Masuk"
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* RIGHT */}
                        <div className="hidden md:flex md:w-1/2 bg-[#2F4C6A] text-white
                            flex-col justify-center items-center p-12">
                            <h2 className="text-lg mb-20 text-center leading-relaxed">
                                Silahkan masukkan<br />
                                username dan<br />
                                password anda
                            </h2>

                            <img
                                src={logoInventra}           // ← pakai variabel, bukan string
                                alt="Inventra"
                                className="h-36 object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                            />
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
