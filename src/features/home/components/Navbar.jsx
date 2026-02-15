import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const menuItems = [
    { title: "Home", href: "#" },
    { title: "About", href: "#about" },
    { title: "Products", href: "#" },
    { title: "Contact", href: "#" },
];

export default function Navbar({ sequenceEnded }) {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <nav className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-8 md:px-12 py-6 transition-colors duration-300 ${scrolled && sequenceEnded ? 'bg-black/80 backdrop-blur-md' : 'bg-transparent'}`}>
                {/* Logo */}
                {/* ===== LEFT : LOGO TEXT ===== */}
                <div className="text-2xl font-extrabold tracking-tight z-50 mix-blend-difference text-white">
                    INVENTRA
                </div>

                {/* ===== RIGHT : MENU + LOGIN ===== */}
                <div className="flex items-center gap-4 z-50">
                    {/* Login Button */}
                    <a
                        href="/login"
                        className="
        relative px-5 py-2 rounded-full text-sm font-semibold
        bg-white text-black
        border border-white
        hover:bg-black hover:text-white hover:border-black
        transition-all duration-300
    "
                    >
                        Login
                    </a>

                    {/* Menu Button */}
                    {/* <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="relative flex flex-col items-end gap-1.5 group mix-blend-difference text-white"
                    >
                        <span className={`block h-[2px] bg-white transition-all duration-300 ${isOpen ? 'w-8 rotate-45 translate-y-2' : 'w-8'}`} />
                        <span className={`block h-[2px] bg-white transition-all duration-300 ${isOpen ? 'opacity-0' : 'w-6 group-hover:w-8'}`} />
                        <span className={`block h-[2px] bg-white transition-all duration-300 ${isOpen ? 'w-8 -rotate-45 -translate-y-2' : 'w-4 group-hover:w-8'}`} />
                    </button> */}


                </div>

            </nav>

            {/* Fullscreen Overlay */}
            {/* <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ clipPath: "circle(0% at 100% 0%)" }}
                        animate={{ clipPath: "circle(150% at 100% 0%)" }}
                        exit={{ clipPath: "circle(0% at 100% 0%)" }}
                        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
                        className="fixed inset-0 bg-black text-brand-dark z-40 flex flex-col justify-center px-12 md:px-32"
                    >
                        <div className="flex flex-col gap-4">
                            {menuItems.map((item, i) => (
                                <motion.a
                                    key={i}
                                    href={item.href}
                                    initial={{ y: 100, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 100, opacity: 0 }}
                                    transition={{ delay: 0.1 + i * 0.1, duration: 0.5, ease: "easeOut" }}
                                    onClick={() => setIsOpen(false)}
                                    className="text-6xl md:text-8xl font-bold tracking-tighter hover:text-brand-gray transition-colors"
                                >
                                    {item.title}
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence> */}
        </>
    );
}
