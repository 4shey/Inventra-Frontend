import { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Tags,
    Wrench,
    ClipboardList,
    RotateCcw,
    LogOut,
    Menu,
    X,
    Bell,
    Layers,
    BookOpen,
    FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '@/assets/logo/logo-inventra.png';
import LoginRepository from "@/repositories/LoginRepository";

export default function AdminLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const role = localStorage.getItem('role') || 'Admin';

    const handleLogout = async () => {
        try {
            await LoginRepository.logout();
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            navigate("/login");
        }
    };

    // Define menu items based on Role
    let navItems = [];
    const menuItems = {
        Admin: [
            { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { path: "/admin/users", icon: Users, label: "Pengguna" },
            { path: "/admin/categories", icon: Layers, label: "Kategori" },
            { path: "/admin/items", icon: Wrench, label: "Barang" },
            { path: "/admin/borrowings", icon: BookOpen, label: "Peminjaman" },
            { path: "/admin/returns", icon: RotateCcw, label: "Pengembalian" },
            { path: "/admin/logs", icon: FileText, label: "Log Aktivitas" },
        ],
        Petugas: [
            { path: "/petugas/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { path: "/petugas/categories", icon: Layers, label: "Kategori" },
            { path: "/petugas/items", icon: Wrench, label: "Barang" },
            { path: "/petugas/borrowings", icon: BookOpen, label: "Peminjaman" },
            { path: "/petugas/returns", icon: RotateCcw, label: "Pengembalian" },
        ],
        Peminjam: [
            { path: "/peminjam/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { path: "/peminjam/catalog", icon: Wrench, label: "Katalog" },
            { path: "/peminjam/borrowings", icon: BookOpen, label: "Peminjaman Saya" },
        ],
    };
    navItems = menuItems[role];


    return (
        <div className="flex h-screen bg-gray-50 font-outfit overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{
                    x: isSidebarOpen ? 0 : '-100%',
                    width: isSidebarOpen ? '16rem' : '0rem'
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={`fixed lg:static inset-y-0 left-0 z-50 bg-[#2f4c6b] text-white flex flex-col shadow-2xl overflow-hidden lg:translate-x-0`}
                style={{ x: 0 }} // Force reset on desktop if needed, but framer handles it
            >
                <div className="p-6 flex items-center gap-3">
                    <img src={logo} alt="Inventra Logo" className="w-10 h-10 object-contain" />
                    <div className="overflow-hidden">
                        <h1 className="text-xl font-bold tracking-wide">INVENTRA</h1>
                        <p className="text-[10px] text-white/50 uppercase tracking-widest">Inventory System</p>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)}
                                className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 relative group ${isActive
                                    ? 'bg-white/15 text-white shadow-lg backdrop-blur-sm'
                                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <item.icon className={`w-5 h-5 mr-3 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                <span className="font-medium">{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeIndicator"
                                        className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-full"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 bg-[#253d55]">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center px-4 py-2 bg-red-500/10 text-red-200 hover:bg-red-500 hover:text-white rounded-lg transition-all duration-300 group"
                    >
                        <LogOut className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                        Logout
                    </button>
                    {/* Version removed */}
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
                {/* Header */}
                <header className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 lg:hidden"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <h2 className="text-xl font-bold text-gray-800 hidden md:block">
                            Dashboard
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-700">{role}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2f4c6b] to-[#1a2c3f] flex items-center justify-center text-white font-bold shadow-md">
                                {role.charAt(0)}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content with Transition */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-8 relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="h-full"
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
