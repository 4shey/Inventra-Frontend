import Modal from "./Modal";
import { FileDown, FileText, Printer, CheckCircle, Clock, XCircle } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function BorrowingReportModal({ isOpen, onClose, data, isLoading = false }) {
    const handleDownloadPDF = () => {
        try {
            if (!data || !Array.isArray(data) || data.length === 0) {
                console.error("No data available for PDF generation");
                return;
            }

            const doc = new jsPDF();

            // Add Header
            doc.setFontSize(18);
            doc.text("LAPORAN PEMINJAMAN BARANG", 105, 20, { align: "center" });
            doc.setFontSize(14);
            doc.text("INVENTRA - Digital Inventory System", 105, 28, { align: "center" });

            doc.setFontSize(10);
            doc.text(`Dicetak pada: ${format(new Date(), "dd MMMM yyyy HH:mm", { locale: id })}`, 14, 40);

            // Table config
            const tableColumn = ["No", "Peminjam", "Barang", "Tgl Pinjam", "Tgl Kembali", "Status"];
            const tableRows = [];

            data.forEach((item, index) => {
                const statusLabel =
                    item.Status === 0 ? "Pending" :
                        item.Status === 1 ? "Dipinjam" :
                            item.Status === 2 ? "Kembali" : "Ditolak";

                const barang = item.detail_peminjaman?.map(d => d.alat?.Nama_Alat || "Unknown").join(", ") || "-";

                const rowData = [
                    index + 1,
                    item.user?.Nama || "User Deleted",
                    barang,
                    item.Tanggal_Pinjam ? format(new Date(item.Tanggal_Pinjam), "dd/MM/yyyy") : "-",
                    item.Tanggal_Kembali ? format(new Date(item.Tanggal_Kembali), "dd/MM/yyyy") : "-",
                    statusLabel
                ];
                tableRows.push(rowData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 45,
                theme: 'grid',
                headStyles: { fillColor: [47, 76, 107] }, // #2f4c6b
                styles: { fontSize: 9 }
            });

            doc.save(`Laporan_Peminjaman_${format(new Date(), "yyyyMMdd")}.pdf`);
        } catch (error) {
            console.error("PDF Generation Error:", error);
            alert("Gagal mengunduh PDF: " + error.message);
        }
    };

    const handlePrint = () => {
        if (!data || data.length === 0) return;
        handleDownloadPDF(); // For now let's just trigger download, or we could use window.print on a hidden iframe
        // Standard window.print() might be better for "halaman preview", but the preview is a modal.
        // Let's just focus on making sure Download works well as requested.
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return "Pending";
            case 1: return "Dipinjam";
            case 2: return "Kembali";
            case 3: return "Ditolak";
            default: return "Unknown";
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Preview Laporan PDF">
            <div className="flex flex-col space-y-6 relative">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center rounded-xl">
                        <div className="w-10 h-10 border-4 border-[#2f4c6b]/30 border-t-[#2f4c6b] rounded-full animate-spin mb-3"></div>
                        <p className="text-[#2f4c6b] font-medium animate-pulse">Menyiapkan Data...</p>
                    </div>
                )}

                {/* Preview Area */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 max-h-[60vh] overflow-y-auto shadow-inner">
                    <div className="bg-white p-6 shadow-sm border border-gray-100 min-h-[400px]">
                        {/* Mock PDF Header */}
                        <div className="text-center border-bottom pb-4 mb-6 border-b-2 border-gray-100">
                            <h2 className="text-xl font-bold text-[#2f4c6b] uppercase">Laporan Peminjaman Barang</h2>
                            <p className="text-sm text-gray-500 font-medium">INVENTRA - Digital Inventory System</p>
                        </div>

                        <div className="mb-4 text-[10px] text-gray-400 flex justify-between">
                            <span>Dicetak: {format(new Date(), "dd MMMM yyyy HH:mm", { locale: id })}</span>
                            <span>Total Data: {data.length}</span>
                        </div>

                        <table className="w-full text-[10px] border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-700">
                                    <th className="border border-gray-200 p-2 text-left">No</th>
                                    <th className="border border-gray-200 p-2 text-left">Peminjam</th>
                                    <th className="border border-gray-200 p-2 text-left">Barang</th>
                                    <th className="border border-gray-200 p-2 text-left">Tgl Pinjam</th>
                                    <th className="border border-gray-200 p-2 text-left">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.slice(0, 10).map((item, index) => (
                                    <tr key={index}>
                                        <td className="border border-gray-200 p-2">{index + 1}</td>
                                        <td className="border border-gray-200 p-2">{item.user?.Nama || "User Deleted"}</td>
                                        <td className="border border-gray-200 p-2 truncate max-w-[100px]">
                                            {item.detail_peminjaman?.[0]?.alat?.Nama_Alat || "-"}
                                        </td>
                                        <td className="border border-gray-200 p-2 text-gray-500">
                                            {item.Tanggal_Pinjam ? format(new Date(item.Tanggal_Pinjam), "dd/MM/yy") : "-"}
                                        </td>
                                        <td className="border border-gray-200 p-2">
                                            <span className="font-semibold">{getStatusText(item.Status)}</span>
                                        </td>
                                    </tr>
                                ))}
                                {data.length > 10 && (
                                    <tr>
                                        <td colSpan="5" className="p-2 text-center text-gray-400 italic">
                                            ... dan {data.length - 10} data lainnya
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-all font-medium border border-gray-200 flex items-center justify-center gap-2"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        disabled={isLoading || data.length === 0}
                        className="flex-1 px-4 py-3 bg-[#2f4c6b] text-white rounded-xl hover:bg-[#253d55] disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg shadow-[#2f4c6b]/20 flex items-center justify-center gap-2"
                    >
                        <FileDown className="w-5 h-5" />
                        Download PDF
                    </button>
                </div>
            </div>
        </Modal>
    );
}
