import { useState, useEffect } from "react";
import DashboardRepository from "@/repositories/DashboardRepository";
import StatCard from "@/components/StatCard";
import { ClipboardList, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function PeminjamDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await DashboardRepository.getStats();
                setStats(res.data.stats);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Memuat Dashboard...</div>;

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-[#2f4c6b]">Halo, Peminjam!</h1>
                <p className="text-gray-500">Lihat status peminjamanmu di sini.</p>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
                <StatCard
                    title="Barang Sedang Dipinjam"
                    value={stats?.my_active_borrowings || 0}
                    icon={ClipboardList}
                    color="blue"
                />
                <StatCard
                    title="Menunggu Persetujuan"
                    value={stats?.my_pending_requests || 0}
                    icon={Clock}
                    color="amber"
                />
                <div className="bg-gradient-to-br from-[#2f4c6b] to-[#1a2c3f] rounded-2xl p-6 text-white shadow-lg flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold mb-1">Ingin Meminjam?</h3>
                        <p className="text-white/70 text-sm">Cari barang yang kamu butuhkan di katalog kami.</p>
                    </div>
                    <Link
                        to="/peminjam/catalog"
                        className="mt-4 inline-flex items-center justify-center px-4 py-2 bg-white text-[#2f4c6b] font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        Lihat Katalog
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
