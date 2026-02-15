import { useState, useEffect } from "react";
import ReturnRepository from "@/repositories/ReturnRepository";
import Pagination from "@/components/Pagination";
import { RotateCcw, Activity, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function ReturnList() {
    const [returns, setReturns] = useState([]);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            const res = await ReturnRepository.getAll(page, search);
            const items = res.data.data || (Array.isArray(res.data) ? res.data : []);
            setReturns(items);
            setPagination({
                current_page: res.data.current_page || 1,
                last_page: res.data.last_page || 1
            });
        } catch (error) {
            console.error("Failed to fetch returns", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#2f4c6b]">Daftar Pengembalian</h1>
                    <p className="text-gray-500 text-sm">Monitor barang yang telah dikembalikan oleh user.</p>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Cari nama peminjam..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2f4c6b]/10 w-full md:w-64"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 w-16">No</th>
                                <th className="p-4 font-semibold text-gray-600">Peminjam</th>
                                <th className="p-4 font-semibold text-gray-600">Barang</th>
                                <th className="p-4 font-semibold text-gray-600">Tgl Kembali</th>
                                <th className="p-4 font-semibold text-gray-600">Kondisi</th>
                                <th className="p-4 font-semibold text-gray-600">Denda</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-500 animate-pulse">Memuat data...</td></tr>
                            ) : returns.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-500">Belum ada pengembalian tercatat.</td></tr>
                            ) : (
                                <AnimatePresence>
                                    {returns.map((item, index) => (
                                        <motion.tr
                                            key={item.Pengembalian_Id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                        >
                                            <td className="p-4 text-gray-600">
                                                {(pagination.current_page - 1) * 10 + index + 1}
                                            </td>
                                            <td className="p-4 font-medium text-gray-700">
                                                {item.peminjaman?.user?.Nama || "User Deleted"}
                                            </td>
                                            <td className="p-4 text-gray-600">
                                                {item.peminjaman?.detail_peminjaman?.[0]?.alat?.Nama_Alat || "Item Deleted"}
                                            </td>
                                            <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                                                {item.Tanggal_Dikembalikan ? format(new Date(item.Tanggal_Dikembalikan), "dd MMM yyyy", { locale: id }) : "-"}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.Kondisi_Kembali < 50 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                                    {item.Kondisi_Kembali < 50 ? 'Rusak' : 'Normal'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-600 font-mono text-sm">
                                                Rp {new Intl.NumberFormat('id-ID').format(item.Denda || 0)}
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="flex justify-end pt-4 mb-6">
                <Pagination
                    currentPage={pagination.current_page}
                    lastPage={pagination.last_page}
                    onPageChange={fetchData}
                />
            </div>
        </div>
    );
}
