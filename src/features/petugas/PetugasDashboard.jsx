import { useState, useEffect } from "react";
import DashboardRepository from "@/repositories/DashboardRepository";
import StatCard from "@/components/StatCard";
import DashboardCharts from "@/features/dashboard/components/DashboardCharts";
import { Users, Wrench, ClipboardList, RotateCcw, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function PetugasDashboard() {
    const [stats, setStats] = useState(null);
    const [trends, setTrends] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await DashboardRepository.getStats();
                setStats(res.data.stats);
                setTrends(res.data.trends);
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
                <h1 className="text-2xl font-bold text-[#2f4c6b]">Dashboard Petugas</h1>
                <p className="text-gray-500">Kelola peminjaman dan pengembalian barang.</p>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                <StatCard
                    title="Total User"
                    value={stats?.total_users || 0}
                    icon={Users}
                    color="blue"
                />
                <StatCard
                    title="Total Barang"
                    value={stats?.total_items || 0}
                    icon={Wrench}
                    color="emerald"
                />
                <StatCard
                    title="Total Peminjaman"
                    value={stats?.total_peminjaman || 0}
                    icon={ClipboardList}
                    color="amber"
                />
                <StatCard
                    title="Total Pengembalian"
                    value={stats?.total_pengembalian || 0}
                    icon={RotateCcw}
                    color="purple"
                />
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <DashboardCharts data={trends} />
            </motion.div>
        </div>
    );
}
