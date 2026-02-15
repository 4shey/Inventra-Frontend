import { motion } from "framer-motion";

export default function StatCard({ title, value, icon: Icon, color }) {
    // Determine color classes
    const colorClasses = {
        emerald: "bg-emerald-100 text-emerald-600",
        blue: "bg-blue-100 text-blue-600",
        amber: "bg-amber-100 text-amber-600",
        purple: "bg-purple-100 text-purple-600",
        rose: "bg-rose-100 text-rose-600",
    };

    const activeClass = colorClasses[color] || colorClasses.blue;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
        >
            <div className={`p-4 rounded-xl ${activeClass}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <h4 className="text-2xl font-bold text-[#2f4c6b] mt-1">{value}</h4>
            </div>
        </motion.div>
    );
}
