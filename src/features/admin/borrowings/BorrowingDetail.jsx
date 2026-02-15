import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import api from '../../../utils/api';

export default function BorrowingDetail() {
    const { id } = useParams();
    const [borrowing, setBorrowing] = useState(null);
    const [details, setDetails] = useState([]);
    const [items, setItems] = useState([]);
    const [userId, setUserId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Form state for adding new item
    const [newItem, setNewItem] = useState({
        Alat_Id: '',
        Jumlah: 1
    });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch Borrowing Info
            // Note: API for Show Peminjaman might not exist in the list I saw earlier, checking assumptions.
            // If /peminjaman/:id doesn't exist, we might have issues. 
            // The collection list for Peminjaman had "List" and "Create". No "Show".
            // Let's assume /peminjaman/:id works or we have to filter from list.
            // I'll try /peminjaman/:id first.

            // Actually, looking back at the collection, "Peminjaman" folder had "List" and "Create".
            // "Detail Peminjaman" folder had "List Detail" and "Create Detail".
            // If /peminjaman/:id fails, I will fetch all and find one. 

            let borrowData = null;
            try {
                const res = await api.get(`/peminjaman`);
                // If getting specific ID isn't providing a direct endpoint, finding it from list
                if (res.data.data) {
                    borrowData = res.data.data.find(b => b.id == id);
                } else {
                    borrowData = res.data.find(b => b.id == id);
                }
            } catch (e) {
                console.error("Error fetching borrowing list", e);
            }

            setBorrowing(borrowData);

            // 2. Fetch Details
            const resDetails = await api.get('/detail-peminjaman');
            const allDetails = resDetails.data.data || resDetails.data;
            const filteredDetails = allDetails.filter(d => d.Peminjaman_Id == id);
            setDetails(filteredDetails);

            // 3. Fetch Items for dropdown
            const resItems = await api.get('/alat');
            setItems(resItems.data.data || resItems.data);

        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        try {
            await api.post('/detail-peminjaman', {
                Peminjaman_Id: id,
                Alat_Id: newItem.Alat_Id,
                Jumlah: newItem.Jumlah
            });
            // Refresh details
            const resDetails = await api.get('/detail-peminjaman');
            const allDetails = resDetails.data.data || resDetails.data;
            const filteredDetails = allDetails.filter(d => d.Peminjaman_Id == id);
            setDetails(filteredDetails);

            // Reset form
            setNewItem({ Alat_Id: '', Jumlah: 1 });
        } catch (error) {
            console.error('Failed to add item:', error);
            alert('Failed to add item');
        }
    };

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
    if (!borrowing) return <div className="p-8 text-center text-red-500">Borrowing not found</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/admin/borrowings"
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Borrowing Details #{borrowing.id}</h1>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1
                ${borrowing.Status === 1 ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>
                        {borrowing.Status === 1 ? 'Borrowed' : 'Returned'}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Info Card */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-fit">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Information</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-500">User</label>
                            <p className="font-medium text-gray-900">{borrowing.User?.Nama || `User ID ${borrowing.User_Id}`}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Borrow Date</label>
                            <p className="font-medium text-gray-900">{borrowing.Tanggal_Pinjam}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Return Date (Expected)</label>
                            <p className="font-medium text-gray-900">{borrowing.Tanggal_Kembali}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Officer ID</label>
                            <p className="font-medium text-gray-900">{borrowing.Petugas_Id}</p>
                        </div>
                    </div>
                </div>

                {/* Items List */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Add Item Form */}
                    {borrowing.Status === 1 && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="text-md font-bold text-gray-900 mb-4">Add Item</h3>
                            <form onSubmit={handleAddItem} className="flex gap-4 items-end">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Item</label>
                                    <select
                                        value={newItem.Alat_Id}
                                        onChange={(e) => setNewItem({ ...newItem, Alat_Id: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        required
                                    >
                                        <option value="">Select Item</option>
                                        {items.map(item => (
                                            <option key={item.id} value={item.id}>{item.Nama_Alat} (Stok: {item.Stok})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-32">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qty</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={newItem.Jumlah}
                                        onChange={(e) => setNewItem({ ...newItem, Jumlah: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                                >
                                    Add
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Items Table */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="font-bold text-gray-900">Borrowed Items</h3>
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 font-semibold text-gray-900">Item</th>
                                    <th className="px-6 py-3 font-semibold text-gray-900">Qty</th>
                                    {/* Actions? Delete detail? API doesn't allow deleting detail explicitly in JSON list, but assuming generic delete might work on /detail-peminjaman/:id */}
                                    {/* I won't implement delete detail now to be safe, just list. */}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {details.length === 0 ? (
                                    <tr>
                                        <td colSpan="2" className="px-6 py-8 text-center text-gray-500">No items added yet.</td>
                                    </tr>
                                ) : (
                                    details.map((detail, idx) => (
                                        <tr key={idx}>
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {detail.Alat?.Nama_Alat || `Item ID ${detail.Alat_Id}`}
                                            </td>
                                            <td className="px-6 py-4 text-gray-900">{detail.Jumlah}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
