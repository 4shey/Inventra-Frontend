import { useState, useEffect } from "react";
import ItemRepository from "@/repositories/ItemRepository";
import CategoryRepository from "@/repositories/CategoryRepository";
import Pagination from "@/components/Pagination";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import { Plus, Edit, Trash2, Wrench, Package, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ItemList() {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]); // For dropdown
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [search, setSearch] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    const [formData, setFormData] = useState({
        Nama_Alat: "",
        Kategori_Id: "",
        Stok: "",
        Kondisi: 100,
        Status: 1 // 1: Tersedia, 0: Rusak/Hilang
    });

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            const res = await ItemRepository.getAll(page, search);
            setItems(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await CategoryRepository.getAllNoPage(); // Get list for dropdown
            // Note: If getAllNoPage returns paginated, we map data.data
            // Assuming getAllNoPage logic above returns page 1, getting data.data from it
            setCategories(res.data.data || []);
        } catch (error) {
            console.error("Failed to load categories", error);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await ItemRepository.update(editingItem.Alat_Id, formData);
            } else {
                await ItemRepository.create(formData);
            }
            setIsModalOpen(false);
            setEditingItem(null);
            fetchData(pagination.current_page);
            resetForm();
        } catch (error) {
            alert(error.response?.data?.message || "Terjadi kesalahan");
        }
    };

    const handleDelete = (id) => {
        setItemToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        try {
            await ItemRepository.delete(itemToDelete);
            setIsDeleteModalOpen(false);
            setItemToDelete(null);
            fetchData(pagination.current_page);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Gagal menghapus alat");
        } finally {
            setIsDeleting(false);
        }
    };

    const openModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                Nama_Alat: item.Nama_Alat,
                Kategori_Id: item.Kategori_Id,
                Stok: item.Stok,
                Kondisi: item.Kondisi,
                Status: item.Status
            });
        } else {
            setEditingItem(null);
            resetForm();
        }
        setIsModalOpen(true);
    };

    const resetForm = () => {
        setFormData({
            Nama_Alat: "",
            Kategori_Id: categories.length > 0 ? categories[0].Kategori_Id : "",
            Stok: "",
            Kondisi: 100,
            Status: 1
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#2f4c6b]">Manajemen Alat</h1>
                    <p className="text-gray-500">Kelola daftar alat dan stok.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari alat..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2f4c6b]/10 md:w-64"
                        />
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="flex items-center gap-2 px-4 py-2 bg-[#2f4c6b] text-white rounded-lg hover:bg-[#253d55] transition-colors shadow-lg shadow-[#2f4c6b]/20 whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Alat
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 w-16">No</th>
                                <th className="p-4 font-semibold text-gray-600">Nama Alat</th>
                                <th className="p-4 font-semibold text-gray-600">Kategori</th>
                                <th className="p-4 font-semibold text-gray-600">Stok</th>
                                <th className="p-4 font-semibold text-gray-600">Kondisi</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">Loading...</td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">Tidak ada data alat.</td>
                                </tr>
                            ) : (
                                <AnimatePresence>
                                    {items.map((item, index) => (
                                        <motion.tr
                                            key={item.Alat_Id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                        >
                                            <td className="p-4 text-gray-600">
                                                {(pagination.current_page - 1) * 10 + index + 1}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                                                        <Wrench className="w-4 h-4" />
                                                    </div>
                                                    <span className="font-medium text-gray-700">{item.Nama_Alat}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-600">{item.kategori?.Nama_Kategori || '-'}</td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Package className="w-4 h-4 text-gray-400" />
                                                    <span>{item.Stok}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="w-full bg-gray-200 rounded-full h-2 max-w-[100px]">
                                                    <div
                                                        className={`h-2 rounded-full ${item.Kondisi >= 80 ? 'bg-green-500' :
                                                            item.Kondisi >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                                            }`}
                                                        style={{ width: `${item.Kondisi}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs text-gray-500 mt-1 block">{item.Kondisi}%</span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => openModal(item)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.Alat_Id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="flex justify-end mb-6">
                <Pagination
                    currentPage={pagination.current_page}
                    lastPage={pagination.last_page}
                    onPageChange={fetchData}
                />
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingItem ? "Edit Alat" : "Tambah Alat"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Alat</label>
                        <input
                            type="text"
                            required
                            value={formData.Nama_Alat}
                            onChange={(e) => setFormData({ ...formData, Nama_Alat: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                        <select
                            required
                            value={formData.Kategori_Id}
                            onChange={(e) => setFormData({ ...formData, Kategori_Id: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                        >
                            <option value="">Pilih Kategori</option>
                            {categories.map(cat => (
                                <option key={cat.Kategori_Id} value={cat.Kategori_Id}>
                                    {cat.Nama_Kategori}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                            <input
                                type="number"
                                required
                                value={formData.Stok}
                                onChange={(e) => setFormData({ ...formData, Stok: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kondisi (%)</label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                required
                                value={formData.Kondisi}
                                onChange={(e) => setFormData({ ...formData, Kondisi: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#2f4c6b] text-white rounded-lg hover:bg-[#253d55] transition-colors font-medium shadow-lg shadow-[#2f4c6b]/20"
                        >
                            {editingItem ? "Simpan" : "Buat"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                isLoading={isDeleting}
                title="Hapus Alat"
                message="Apakah anda mau menghapus alat ini? Semua data terkait alat ini tidak dapat dikembalikan."
            />
        </div>
    );
}
