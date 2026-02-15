import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../../utils/api';

export default function BorrowingForm() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        User_Id: '',
        Petugas_Id: '', // Ideally auto-filled from current user
        Tanggal_Pinjam: '',
        Tanggal_Kembali: '',
        Status: 1
    });
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
        // Auto-fill today's date
        const today = new Date().toISOString().split('T')[0];
        setFormData(prev => ({ ...prev, Tanggal_Pinjam: today }));

        // Attempt to get current user ID for Petugas_Id if stored?
        // For now we might list users and let admin choose, or assume backend handles it.
        // The collection says send Petugas_Id.
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data.data || response.data);
        } catch (err) {
            console.error('Failed to fetch users:', err);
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
            // Find a Petugas ID or use logged in user.
            // Since we don't know logged in user ID easily without parsing token or /me,
            // I'll make Petugas_Id a dropdown for now or hardcode to 1 if not selected.

            const payload = { ...formData };
            if (!payload.Petugas_Id) payload.Petugas_Id = 1; // Default fallback

            await api.post('/peminjaman', payload);
            navigate('/admin/borrowings');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create borrowing');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/admin/borrowings"
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">
                    New Borrowing
                </h1>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* User */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Borrower (User)
                        </label>
                        <select
                            name="User_Id"
                            value={formData.User_Id}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            <option value="">Select User</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.Nama} ({user.Role})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Officers (Petugas) - Optional if auto-handled, but shown for completeness based on API */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Officer
                        </label>
                        <select
                            name="Petugas_Id"
                            value={formData.Petugas_Id}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            <option value="">Select Officer (Optional / Default 1)</option>
                            {users.filter(u => u.Role === 'Petugas' || u.Role === 'Admin').map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.Nama}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Tanggal Pinjam */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Borrow Date
                            </label>
                            <input
                                type="date"
                                name="Tanggal_Pinjam"
                                value={formData.Tanggal_Pinjam}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>

                        {/* Tanggal Kembali */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Return Date (Expected)
                            </label>
                            <input
                                type="date"
                                name="Tanggal_Kembali"
                                value={formData.Tanggal_Kembali}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-500/20 transition-all disabled:opacity-70 flex items-center justify-center"
                        >
                            {isLoading ? (
                                'Creating...'
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Create Borrowing
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
