export default function Footer() {
    return (
        <footer className="relative z-10 px-8 py-12 border-t border-white/10 bg-[#0b0f1a]">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">

                {/* BRAND */}
                <div>
                    <h2 className="text-xl font-bold text-white tracking-wide">
                        INVENTRA
                    </h2>
                    <p className="mt-2 text-sm text-slate-400 max-w-sm leading-relaxed">
                        Platform peminjaman alat dan barang yang modern,
                        fleksibel, dan mudah diakses untuk semua kebutuhan.
                    </p>
                </div>

                {/* LINKS */}
                <div className="flex flex-col items-start md:items-end gap-4">
                    <div className="flex gap-6 text-sm text-slate-400">
                        <a className="hover:text-cyan-400 transition-colors duration-300">
                            Privacy
                        </a>
                        <a className="hover:text-cyan-400 transition-colors duration-300">
                            Terms
                        </a>
                        <a className="hover:text-cyan-400 transition-colors duration-300">
                            Contact
                        </a>
                    </div>

                    <span className="text-xs text-slate-500">
                        © 2026 INVENTRA. All rights reserved.
                    </span>
                </div>
            </div>
        </footer>
    );
}