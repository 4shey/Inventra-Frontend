import { useState, useEffect } from "react";
import ItemRepository from "@/repositories/ItemRepository";
import CategoryRepository from "@/repositories/CategoryRepository";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import BorrowingRepository from "@/repositories/BorrowingRepository";
import { Wrench, Check, Search } from "lucide-react";
import { motion } from "framer-motion";

export default function ItemCatalog() {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [selectedItem, setSelectedItem] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [borrowData, setBorrowData] = useState({
        Tanggal_Pinjam: new Date().toISOString().split('T')[0],
        Tanggal_Kembali: new Date().toISOString().split('T')[0],
        Jumlah: 1
    });

    const fetchCategories = async () => {
        try {
            const res = await CategoryRepository.getAllNoPage();
            const catList = res.data.data ? res.data.data : res.data;
            setCategories(Array.isArray(catList) ? catList : []);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            const res = await ItemRepository.getAll(page);
            // Check if response has data.data (pagination) or just data (all)
            const itemList = res.data.data ? res.data.data : res.data;
            setItems(Array.isArray(itemList) ? itemList : []);

            if (res.data.current_page) {
                setPagination({
                    current_page: res.data.current_page,
                    last_page: res.data.last_page
                });
            }
        } catch (error) {
            console.error(error);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        fetchCategories();
    }, []);

    const filteredItems = selectedCategory === "All"
        ? (items || []) // Fallback to empty array
        : (items || []).filter(item => item.kategori?.Nama_Kategori === selectedCategory);

    // ... openBorrowModal and submitBorrow ...
    const [successMessage, setSuccessMessage] = useState("");
    const openBorrowModal = (item) => {
        setSelectedItem(item);
        setBorrowData({
            Tanggal_Pinjam: new Date().toISOString().split('T')[0],
            Tanggal_Kembali: new Date().toISOString().split('T')[0],
            Jumlah: 1
        });
        setSuccessMessage("");
        setIsModalOpen(true);
    };

    const submitBorrow = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await BorrowingRepository.create({
                Tanggal_Pinjam: borrowData.Tanggal_Pinjam,
                Tanggal_Kembali: borrowData.Tanggal_Kembali,
                Status: 0,
                details: [{ Alat_Id: selectedItem.Alat_Id, Jumlah: borrowData.Jumlah }]
            });

            setSuccessMessage("Pengajuan peminjaman berhasil terkirim!");
            setTimeout(() => {
                setIsModalOpen(false);
                setSuccessMessage("");
            }, 2000);
        } catch (error) {
            alert(error.response?.data?.message || "Gagal mengajukan peminjaman");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#2f4c6b]">Katalog Alat</h1>
                    <p className="text-gray-500">Cari dan pinjam alat yang kamu butuhkan.</p>
                </div>

                {/* Category Filter */}
                <div className="flex overflow-x-auto gap-2 pb-2 md:pb-0 hide-scrollbar w-full md:w-auto">
                    <button
                        onClick={() => setSelectedCategory("All")}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === "All"
                            ? "bg-[#2f4c6b] text-white shadow-lg shadow-[#2f4c6b]/30"
                            : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                            }`}
                    >
                        Semua
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.Kategori_Id}
                            onClick={() => setSelectedCategory(cat.Nama_Kategori)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === cat.Nama_Kategori
                                ? "bg-[#2f4c6b] text-white shadow-lg shadow-[#2f4c6b]/30"
                                : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                                }`}
                        >
                            {cat.Nama_Kategori}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredItems.map((item, index) => (
                        <motion.div
                            key={item.Alat_Id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full"
                        >
                            {/* Stylish Header without Image */}
                            <div className="h-32 bg-gradient-to-br from-[#2f4c6b] to-[#1a2c3f] relative flex items-center justify-center overflow-hidden">
                                <div className="absolute inset-0 opacity-10 pattern-dots"></div>
                                <Wrench className="w-12 h-12 text-white/80 group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute top-4 right-4">
                                    <span className="text-[10px] font-bold text-[#2f4c6b] bg-white px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                        {item.kategori?.Nama_Kategori || 'UMUM'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="font-bold text-lg text-gray-800 mb-1 leading-tight group-hover:text-[#2f4c6b] transition-colors">{item.Nama_Alat}</h3>

                                <div className="flex items-center gap-2 mb-4">
                                    <div className={`w-2 h-2 rounded-full ${item.Stok > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                    <p className="text-sm text-gray-500">
                                        {item.Stok > 0 ? `Tersedia: ${item.Stok} Unit` : 'Stok Habis'}
                                    </p>
                                </div>

                                <div className="mt-auto pt-4 border-t border-gray-50">
                                    <button
                                        onClick={() => openBorrowModal(item)}
                                        disabled={item.Stok === 0}
                                        className="w-full py-2.5 bg-[#2f4c6b] text-white rounded-xl hover:bg-[#253d55] active:scale-95 transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-[#2f4c6b]/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Check className="w-4 h-4" />
                                        Pinjam Sekarang
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {filteredItems.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            Tidak ada alat ditemukan dalam kategori ini.
                        </div>
                    )}
                </div>
            )}

            <div className="flex justify-end">
                <Pagination
                    currentPage={pagination.current_page}
                    lastPage={pagination.last_page}
                    onPageChange={fetchData}
                />
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={`Pinjam ${selectedItem?.Nama_Alat}`}
            >
                <div className="relative">
                    {successMessage ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="py-12 flex flex-col items-center justify-center text-center space-y-4"
                        >
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                <Check className="w-10 h-10" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Berhasil!</h3>
                                <p className="text-gray-500">{successMessage}</p>
                            </div>
                        </motion.div>
                    ) : (
                        <form onSubmit={submitBorrow} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tgl Pinjam</label>
                                    <input
                                        type="date"
                                        required
                                        value={borrowData.Tanggal_Pinjam}
                                        onChange={(e) => setBorrowData({ ...borrowData, Tanggal_Pinjam: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tgl Kembali</label>
                                    <input
                                        type="date"
                                        required
                                        value={borrowData.Tanggal_Kembali}
                                        onChange={(e) => setBorrowData({ ...borrowData, Tanggal_Kembali: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={selectedItem?.Stok} // Limit max to stock
                                    required
                                    value={borrowData.Jumlah}
                                    onChange={(e) => setBorrowData({ ...borrowData, Jumlah: e.target.value })}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300"
                                />
                                <p className="text-xs text-gray-500 mt-1">Maksimal: {selectedItem?.Stok}</p>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
                                <button type="submit" disabled={loading} className="px-4 py-2 bg-[#2f4c6b] text-white rounded-lg hover:bg-[#253d55] disabled:opacity-50">
                                    {loading ? "Memproses..." : "Ajukan"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </Modal>
        </div>
    );
}
