import { useState, useEffect } from "react";
import BorrowingRepository from "@/repositories/BorrowingRepository";
import ReturnRepository from "@/repositories/ReturnRepository";
import Pagination from "@/components/Pagination";
import Modal from "@/components/Modal";
import BorrowingReportModal from "@/components/BorrowingReportModal";
import { Check, X, RotateCcw, Clock, CheckCircle, XCircle, FileText, FileDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default function BorrowingList() {
    const [borrowings, setBorrowings] = useState([]);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");

    // Return Modal State
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedBorrowing, setSelectedBorrowing] = useState(null);
    const [returnData, setReturnData] = useState({
        Tanggal_Dikembalikan: new Date().toISOString().split('T')[0],
        Kondisi_Kembali: 100,
        Denda: 0
    });
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    // Custom Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: "",
        message: "",
        onConfirm: null,
        type: "approve"
    });

    const role = localStorage.getItem("role");

    const fetchData = async (page = 1) => {
        setLoading(true);
        try {
            let statusParam = filter === "all" ? "" : filter;
            const res = await BorrowingRepository.getAll(page, statusParam, search);

            const items = res.data.data
                || res.data
                || [];

            setBorrowings(Array.isArray(items) ? items : (items.data || []));

            setPagination({
                current_page: res.data.current_page || 1,
                last_page: res.data.last_page || (res.data.meta?.last_page) || 1
            });
        } catch (error) {
            console.error("Borrowing Fetch Error Details:", error.response || error);
            setBorrowings([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [filter, search]);

    const handlePageChange = (page) => {
        fetchData(page);
    };

    const handleApprove = (id) => {
        setConfirmModal({
            isOpen: true,
            title: "Setujui Peminjaman",
            message: "Apakah Anda yakin ingin menyetujui permohonan peminjaman ini? Stok barang akan otomatis berkurang.",
            type: "approve",
            onConfirm: async () => {
                try {
                    await BorrowingRepository.updateStatus(id, 1);
                    fetchData(pagination.current_page);
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    alert("Gagal menyetujui. " + (error.response?.data?.message || ""));
                }
            }
        });
    };

    const handleReject = (id) => {
        setConfirmModal({
            isOpen: true,
            title: "Tolak Peminjaman",
            message: "Apakah Anda yakin ingin menolak permohonan peminjaman ini?",
            type: "reject",
            onConfirm: async () => {
                try {
                    await BorrowingRepository.updateStatus(id, 3);
                    fetchData(pagination.current_page);
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    alert("Gagal menolak.");
                }
            }
        });
    };

    const openReturnModal = (item) => {
        setSelectedBorrowing(item);
        setReturnData({
            Tanggal_Dikembalikan: new Date().toISOString().split('T')[0],
            Kondisi_Kembali: 100,
            Denda: 0
        });
        setIsReturnModalOpen(true);
    };

    const submitReturn = async (e) => {
        e.preventDefault();
        try {
            await ReturnRepository.create({
                Peminjaman_Id: selectedBorrowing.Peminjaman_Id,
                ...returnData
            });
            setIsReturnModalOpen(false);
            fetchData(pagination.current_page);
        } catch (error) {
            alert(error.response?.data?.message || "Gagal memproses pengembalian");
        }
    };

    const handleDownloadSinglePDF = (item) => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(18);
        doc.text("BUKTI PEMINJAMAN BARANG", 105, 20, { align: "center" });
        doc.setFontSize(14);
        doc.text("INVENTRA - Digital Inventory System", 105, 28, { align: "center" });

        doc.setFontSize(10);
        doc.text(`ID Peminjaman: ${item.Peminjaman_Id}`, 14, 45);
        doc.text(`Nama Peminjam: ${item.user?.Nama || 'N/A'}`, 14, 52);
        doc.text(`Tanggal Pinjam: ${item.Tanggal_Pinjam ? format(new Date(item.Tanggal_Pinjam), "dd MMMM yyyy", { locale: id }) : '-'}`, 14, 59);
        doc.text(`Jatuh Tempo: ${item.Tanggal_Kembali ? format(new Date(item.Tanggal_Kembali), "dd MMMM yyyy", { locale: id }) : '-'}`, 14, 66);

        // Table of items
        const tableColumn = ["No", "Nama Barang", "Jumlah"];
        const tableRows = (item.detail_peminjaman || []).map((d, i) => [
            i + 1,
            d.alat?.Nama_Alat || "N/A",
            d.Jumlah || 1
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 75,
            theme: 'striped',
            headStyles: { fillColor: [47, 76, 107] }
        });

        const finalY = (doc).lastAutoTable.finalY + 20;
        doc.text("Tanda Tangan Peminjam,", 14, finalY);
        doc.text("Tanda Tangan Petugas,", 140, finalY);

        doc.text("( ____________________ )", 14, finalY + 30);
        doc.text(`( ${localStorage.getItem('role') || 'Petugas'} )`, 140, finalY + 30);

        doc.save(`Bukti_Pinjam_${item.user?.Nama || 'User'}_${format(new Date(), "yyyyMMdd")}.pdf`);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 0: return <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 flex items-center w-fit gap-1"><Clock className="w-3 h-3" /> Pending</span>;
            case 1: return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 flex items-center w-fit gap-1"><Clock className="w-3 h-3" /> Dipinjam</span>;
            case 2: return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex items-center w-fit gap-1"><CheckCircle className="w-3 h-3" /> Kembali</span>;
            case 3: return <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 flex items-center w-fit gap-1"><XCircle className="w-3 h-3" /> Ditolak</span>;
            default: return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">Unknown</span>;
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-[#2f4c6b]">Daftar Peminjaman</h2>
                    <p className="text-gray-500 text-sm mt-1">Kelola permohonan dan aktivitas peminjaman barang.</p>
                </div>
                <div className="justify-end flex flex-wrap items-center gap-3">
                    {role === 'Petugas' && (
                        <button
                            onClick={() => setIsReportModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-medium shadow-lg shadow-emerald-600/20 text-sm"
                        >
                            <FileText className="w-4 h-4" />
                            Cetak Laporan
                        </button>
                    )}
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="relative">
                            <input
                                type="text"
                                placeholder={role === 'Peminjam' ? "Cari barang..." : "Cari nama peminjam..."}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-4 pr-10 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2f4c6b]/10 w-full md:w-64"
                            />
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            {[
                                { id: "all", label: "Semua", color: "text-gray-500" },
                                { id: "pending", label: "Pending", color: "text-yellow-600" },
                                { id: "active", label: "Dipinjam", color: "text-blue-600" },
                                { id: "returned", label: "Kembali", color: "text-green-600" }
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => setFilter(t.id)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${filter === t.id ? `bg-white ${t.color} shadow-sm` : "text-gray-500 hover:text-gray-700"}`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600 w-16">No</th>
                            <th className="p-4 font-semibold text-gray-600">Peminjam</th>
                            <th className="p-4 font-semibold text-gray-600">Barang</th>
                            <th className="p-4 font-semibold text-gray-600">Tanggal Pinjam</th>
                            <th className="p-4 font-semibold text-gray-600">Jatuh Tempo</th>
                            <th className="p-4 font-semibold text-gray-600">Status</th>
                            {(role === 'Petugas' || role === 'Peminjam') && <th className="p-4 font-semibold text-gray-600 text-right">Aksi</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" className="p-8 text-center text-gray-500">Loading...</td></tr>
                        ) : borrowings.length === 0 ? (
                            <tr><td colSpan="7" className="p-8 text-center text-gray-500">Tidak ada data.</td></tr>
                        ) : (
                            <AnimatePresence>
                                {borrowings.map((item, index) => (
                                    <motion.tr
                                        key={item.Peminjaman_Id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="p-4 text-gray-600">
                                            {(pagination.current_page - 1) * 10 + index + 1}
                                        </td>
                                        <td className="p-4 font-medium text-gray-700">{item.user?.Nama || 'User Deleted'}</td>
                                        <td className="p-4 text-gray-600 truncate max-w-[200px]" title={item.detail_peminjaman?.[0]?.alat?.Nama_Alat}>
                                            {item.detail_peminjaman?.[0]?.alat?.Nama_Alat || "Item Not Found"}
                                            {item.detail_peminjaman?.length > 1 && <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md ml-1">+{item.detail_peminjaman.length - 1} lainnya</span>}
                                        </td>
                                        <td className="p-4 text-gray-600">{item.Tanggal_Pinjam ? format(new Date(item.Tanggal_Pinjam), "dd MMM yyyy", { locale: id }) : '-'}</td>
                                        <td className="p-4 text-gray-600">{item.Tanggal_Kembali ? format(new Date(item.Tanggal_Kembali), "dd MMM yyyy", { locale: id }) : '-'}</td>
                                        <td className="p-4">{getStatusBadge(item.Status)}</td>
                                        {(role === 'Petugas' || role === 'Peminjam') && (
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {role === 'Petugas' && item.Status === 0 && (
                                                        <>
                                                            <button onClick={() => handleApprove(item.Peminjaman_Id)} className="p-1 bg-green-100 text-green-600 rounded hover:bg-green-200" title="Setujui">
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={() => handleReject(item.Peminjaman_Id)} className="p-1 bg-red-100 text-red-600 rounded hover:bg-red-200" title="Tolak">
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                    {item.Status === 1 && (
                                                        <button onClick={() => openReturnModal(item)} className="px-3 py-1 bg-[#2f4c6b] text-white text-xs rounded-full hover:bg-[#253d55] flex items-center gap-1">
                                                            <RotateCcw className="w-3 h-3" /> Kembalikan
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDownloadSinglePDF(item)}
                                                        className="p-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                                                        title="Download Bukti PDF"
                                                    >
                                                        <FileDown className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end p-4 border-t border-gray-100 mb-6">
                <Pagination
                    currentPage={pagination.current_page}
                    lastPage={pagination.last_page}
                    onPageChange={handlePageChange}
                />
            </div>

            {/* Return Modal */}
            <Modal
                isOpen={isReturnModalOpen}
                onClose={() => setIsReturnModalOpen(false)}
                title="Proses Pengembalian"
            >
                <form onSubmit={submitReturn} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Dikembalikan</label>
                        <input
                            type="date"
                            required
                            value={returnData.Tanggal_Dikembalikan}
                            onChange={(e) => setReturnData({ ...returnData, Tanggal_Dikembalikan: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kondisi Barang (%)</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            required
                            value={returnData.Kondisi_Kembali}
                            onChange={(e) => setReturnData({ ...returnData, Kondisi_Kembali: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Denda (Rp)</label>
                        <input
                            type="number"
                            min="0"
                            required
                            value={returnData.Denda}
                            onChange={(e) => setReturnData({ ...returnData, Denda: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsReturnModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
                        <button type="submit" className="px-4 py-2 bg-[#2f4c6b] text-white rounded-lg hover:bg-[#253d55]">Simpan</button>
                    </div>
                </form>
            </Modal>
            {/* Confirmation Modal */}
            <Modal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                title={confirmModal.title}
            >
                <div className="space-y-4">
                    <p className="text-gray-600">{confirmModal.message}</p>
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmModal.onConfirm}
                            className={`px-4 py-2 text-white rounded-lg transition-colors font-medium shadow-lg ${confirmModal.type === 'approve'
                                ? 'bg-[#2f4c6b] hover:bg-[#253d55] shadow-[#2f4c6b]/20'
                                : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                                }`}
                        >
                            {confirmModal.type === 'approve' ? 'Ya, Setujui' : 'Ya, Tolak'}
                        </button>
                    </div>
                </div>
            </Modal>

            <BorrowingReportModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                data={borrowings}
            />
        </div>
    );
}
