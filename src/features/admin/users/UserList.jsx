import { useState, useEffect } from "react";
import UserRepository from "@/repositories/UserRepository";
import Pagination from "@/components/Pagination";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import { Plus, Edit, Trash2, Search, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UserList() {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [editingUser, setEditingUser] = useState(null);
    const [search, setSearch] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        Nama: "",
        Username: "",
        Jenis_Kelamin: "",
        Password: "",
        Role: "Peminjam",
        Status: "Aktif"
    });

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            const res = await UserRepository.getAll(page, search);
            setUsers(res.data.data);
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
            if (editingUser) {
                await UserRepository.update(editingUser.User_Id, formData);
            } else {
                await UserRepository.create(formData);
            }
            setIsModalOpen(false);
            setEditingUser(null);
            fetchData(pagination.current_page);
            resetForm();
        } catch (error) {
            alert(error.response?.data?.message || "Terjadi kesalahan");
        }
    };

    const handleDelete = (id) => {
        setUserToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        try {
            await UserRepository.delete(userToDelete);
            setIsDeleteModalOpen(false);
            setUserToDelete(null);
            fetchData(pagination.current_page);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Gagal menghapus user");
        } finally {
            setIsDeleting(false);
        }
    };

    const openModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                Nama: user.Nama,
                Jenis_Kelamin: user.Jenis_Kelamin,
                Username: user.Username,
                Password: "", // Don't fill password on edit
                Role: user.Role,
                Status: user.Status
            });
        } else {
            setEditingUser(null);
            resetForm();
        }
        setIsModalOpen(true);
    };

    const resetForm = () => {
        setFormData({
            Nama: "",
            Username: "",
            Jenis_Kelamin: "",
            Password: "",
            Role: "Peminjam",
            Status: "Aktif"
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#2f4c6b]">Manajemen User</h1>
                    <p className="text-gray-500">Kelola data pengguna aplikasi.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari user..."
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
                        Tambah User
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 w-16">No</th>
                                <th className="p-4 font-semibold text-gray-600">Nama</th>
                                <th className="p-4 font-semibold text-gray-600">Username</th>
                                <th className="p-4 font-semibold text-gray-600">Jenis Kelamin</th>
                                <th className="p-4 font-semibold text-gray-600">Role</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">Loading...</td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">Tidak ada data user.</td>
                                </tr>
                            ) : (
                                <AnimatePresence>
                                    {users.map((user, index) => (
                                        <motion.tr
                                            key={user.User_Id}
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
                                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                        <User className="w-4 h-4" />
                                                    </div>
                                                    <span className="font-medium text-gray-700">{user.Nama}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-600">{user.Username}</td>
                                            {/* Email */}
                                            <td className="p-4 text-gray-600">{user.Jenis_Kelamin}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                                    ${user.Role === 'Admin' ? 'bg-purple-100 text-purple-600' :
                                                        user.Role === 'Petugas' ? 'bg-blue-100 text-blue-600' :
                                                            'bg-green-100 text-green-600'}`}>
                                                    {user.Role}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                                    ${user.Status === 'Aktif' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                                    {user.Status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => openModal(user)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user.User_Id)}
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
            {/* <div className="flex flex-col sm:flex-row justify-end items-center gap-4">
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-[#2f4c6b] text-white rounded-lg hover:bg-[#253d55] transition-colors shadow-lg shadow-[#2f4c6b]/20 whitespace-nowrap"
                >
                    <Plus className="w-4 h-4" />
                    Tambah User
                </button>
            </div> */}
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
                title={editingUser ? "Edit User" : "Tambah User"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                        <input
                            type="text"
                            required
                            value={formData.Nama}
                            onChange={(e) => setFormData({ ...formData, Nama: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            placeholder="Contoh: John Doe"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                        <input
                            type="text"
                            required
                            value={formData.Username}
                            onChange={(e) => setFormData({ ...formData, Username: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            placeholder="username123"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
                        <input
                            type="text"
                            required
                            value={formData.Jenis_Kelamin}
                            onChange={(e) => setFormData({ ...formData, Jenis_Kelamin: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            placeholder="Jenis kelamin"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password {editingUser && <span className="text-gray-400 font-normal">(Kosongkan jika tidak diubah)</span>}
                        </label>
                        <input
                            type="password"
                            required={!editingUser}
                            value={formData.Password}
                            onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            placeholder="******"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                            <select
                                value={formData.Role}
                                onChange={(e) => setFormData({ ...formData, Role: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            >
                                <option value="Admin">Admin</option>
                                <option value="Petugas">Petugas</option>
                                <option value="Peminjam">Peminjam</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select
                                value={formData.Status}
                                onChange={(e) => setFormData({ ...formData, Status: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2f4c6b]/20 focus:border-[#2f4c6b] outline-none transition-all"
                            >
                                <option value="Aktif">Aktif</option>
                                <option value="Nonaktif">Nonaktif</option>
                            </select>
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
                            {editingUser ? "Simpan Perubahan" : "Buat User"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                isLoading={isDeleting}
                title="Hapus User"
                message="Apakah anda yakin ingin menghapus user ini? Semua data terkait user ini akan dihapus permanen."
            />
        </div>
    );
}
