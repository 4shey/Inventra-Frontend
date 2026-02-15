import { useState, useEffect } from "react";
import CategoryRepository from "@/repositories/CategoryRepository";
import Pagination from "@/components/Pagination";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import { Plus, Edit, Trash2, Tag, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CategoryList() {
    const [categories, setCategories] = useState([]);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [search, setSearch] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    const [formData, setFormData] = useState({
        Nama_Kategori: "",
        Keterangan: ""
    });

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            const res = await CategoryRepository.getAll(page, search);
            setCategories(res.data.data);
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

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) {
                await CategoryRepository.update(editingCategory.Kategori_Id, formData);
            } else {
                await CategoryRepository.create(formData);
            }
            setIsModalOpen(false);
            setEditingCategory(null);
            fetchData(pagination.current_page);
            resetForm();
        } catch (error) {
            alert(error.response?.data?.message || "Terjadi kesalahan");
        }
    };

    const handleDelete = (id) => {
        setCategoryToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        try {
            await CategoryRepository.delete(categoryToDelete);
            setIsDeleteModalOpen(false);
            setCategoryToDelete(null);
            fetchData(pagination.current_page);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Gagal menghapus kategori");
        } finally {
            setIsDeleting(false);
        }
    };

    const openModal = (category = null) => {
        if (category) {
            setEditingCategory(category);
            setFormData({
                Nama_Kategori: category.Nama_Kategori,
                Keterangan: category.Keterangan
            });
        } else {
            setEditingCategory(null);
            resetForm();
        }
        setIsModalOpen(true);
    };

    const resetForm = () => {
        setFormData({ Nama_Kategori: "", Keterangan: "" });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#2f4c6b]">Kategori Alat</h1>
                    <p className="text-gray-500">Kelola kategori barang inventory.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari kategori..."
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
                        Tambah Kategori
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 w-16">No</th>
                                <th className="p-4 font-semibold text-gray-600">Nama Kategori</th>
                                <th className="p-4 font-semibold text-gray-600">Keterangan</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-gray-500">Loading...</td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-gray-500">Tidak ada data kategori.</td>
                                </tr>
                            ) : (
                                <AnimatePresence>
                                    {categories.map((cat, index) => (
                                        <motion.tr
                                            key={cat.Kategori_Id}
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
                                                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                                                        <Tag className="w-4 h-4" />
                                                    </div>
                                                    <span className="font-medium text-gray-700">{cat.Nama_Kategori}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-600">{cat.Keterangan}</td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => openModal(cat)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cat.Kategori_Id)}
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
                title={editingCategory ? "Edit Kategori" : "Tambah Kategori"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
                        <input
                            type="text"
                            required
                            value={formData.Nama_Kategori}
                            onChange={(e) => setFormData({ ...formData, Nama_Kategori: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                        <textarea
                            required
                            value={formData.Keterangan}
                            onChange={(e) => setFormData({ ...formData, Keterangan: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all min-h-[100px]"
                        />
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
                            {editingCategory ? "Simpan" : "Buat"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                isLoading={isDeleting}
                title="Hapus Kategori"
                message="Apakah anda ingin menghapus kategori ini? Pastikan tidak ada alat yang menggunakan kategori ini."
            />
        </div>
    );
}
