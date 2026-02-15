import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../../utils/api';

export default function ReturnForm() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        Peminjaman_Id: '',
        Tanggal_Dikembalikan: '',
        Kondisi_Kembali: 100,
        Denda: 0
    });
    const [borrowings, setBorrowings] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchBorrowings();
        const today = new Date().toISOString().split('T')[0];
        setFormData(prev => ({ ...prev, Tanggal_Dikembalikan: today }));
    }, []);

    const fetchBorrowings = async () => {
        try {
            const response = await api.get('/peminjaman');
            // Only show active borrowings (Status = 1)
            const allBorrowings = response.data.data || response.data;
            const activeBorrowings = allBorrowings.filter(b => b.Status === 1);
            setBorrowings(activeBorrowings);
        } catch (err) {
            console.error('Failed to fetch borrowings:', err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await api.post('/pengembalian', formData);
            navigate('/admin/returns');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to process return');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/admin/returns"
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">
                    Process Return
                </h1>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Peminjaman ID */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Borrowing
                        </label>
                        <select
                            name="Peminjaman_Id"
                            value={formData.Peminjaman_Id}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            <option value="">Select Borrowing</option>
                            {borrowings.map(b => (
                                <option key={b.id} value={b.id}>
                                    #{b.id} - {b.User?.Nama || `User ${b.User_Id}`} (Due: {b.Tanggal_Kembali})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Tanggal Dikembalikan */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Return Date
                            </label>
                            <input
                                type="date"
                                name="Tanggal_Dikembalikan"
                                value={formData.Tanggal_Dikembalikan}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>

                        {/* Denda */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Fine (Denda)
                            </label>
                            <input
                                type="number"
                                name="Denda"
                                value={formData.Denda}
                                onChange={handleChange}
                                min="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    {/* Kondisi Kembali */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Condition on Return (%)
                        </label>
                        <input
                            type="number"
                            name="Kondisi_Kembali"
                            value={formData.Kondisi_Kembali}
                            onChange={handleChange}
                            required
                            min="0"
                            max="100"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-500/20 transition-all disabled:opacity-70 flex items-center justify-center"
                        >
                            {isLoading ? (
                                'Processing...'
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Submit Return
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
