// Import useRef dari React
import { useRef } from 'react';

// Import animasi dari Framer Motion
import { motion, useScroll, useTransform } from 'framer-motion';

// Text About Inventra
const phrase =
    "Inventra adalah platform peminjaman alat dan barang yang hadir untuk menyederhanakan akses terhadap berbagai kebutuhan peralatan dengan sistem yang praktis aman dan fleksibel sehingga siapa pun dapat menggunakan alat yang tepat tanpa harus memilikinya";

export default function About() {
    // Referensi container untuk membaca scroll
    const container = useRef(null);

    // Ambil progress scroll (0 - 1)
    const { scrollYProgress } = useScroll({
        target: container,
        offset: ["start end", "end start"]
    });

    // Animasi untuk elemen dekoratif
    const decorOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);
    const decorScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 0.8]);

    // New motion variables for decorative elements
    const y1 = useTransform(scrollYProgress, [0, 1], [-300, 300]);
    const y2 = useTransform(scrollYProgress, [0, 1], [300, -300]);

    return (
        // Section About dengan pattern background
        <div
            ref={container}
            id="about"
            className="relative min-h-screen flex items-center justify-center px-6 md:px-10 py-20 overflow-hidden bg-white"
        >
            {/* Soft Pattern Background */}
            <div className="absolute inset-0 opacity-5"
                style={{
                    backgroundImage: `radial-gradient(#2f4c6b 1px, transparent 1px)`,
                    backgroundSize: '32px 32px'
                }}
            />

            {/* Decorative Circle */}
            <motion.div
                style={{ y: y1, opacity: 0.1 }}
                className="absolute top-20 right-[-10%] w-96 h-96 rounded-full border-4 border-[#2f4c6b]"
            />

            <div className="relative z-10 max-w-6xl w-full grid md:grid-cols-2 gap-16 items-center">
                {/* Left Content */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "100px" }}
                        className="h-1 bg-[#2f4c6b] mb-8"
                    />
                    <h2 className="text-4xl md:text-6xl font-bold text-[#2f4c6b] mb-8 leading-tight">
                        Tentang <br /> <span className="text-blue-500">INVENTRA.</span>
                    </h2>

                    <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                        Inventra adalah solusi modern untuk manajemen inventaris sekolah dan organisasi.
                        Kami menggabungkan kemudahan penggunaan dengan fitur canggih untuk memastikan
                        setiap barang tercatat, terpantau, dan terjaga.
                    </p>

                    <div className="flex gap-4">
                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                            <h4 className="font-bold text-[#2f4c6b] text-xl mb-1">100%</h4>
                            <p className="text-sm text-gray-500">Akurat & Real-time</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                            <h4 className="font-bold text-[#2f4c6b] text-xl mb-1">24/7</h4>
                            <p className="text-sm text-gray-500">Akses Kapan Saja</p>
                        </div>
                    </div>
                </motion.div>

                {/* Animated Text */}
                <div className="flex flex-wrap gap-2 leading-relaxed">
                    {phrase.split(" ").map((word, i) => {
                        const start = i / phrase.split(" ").length;
                        const end = start + (1 / phrase.split(" ").length);

                        return (
                            <Word
                                key={i}
                                word={word}
                                progress={scrollYProgress}
                                range={[start * 0.5, end * 0.5]}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

// Component untuk animasi per kata
const Word = ({ word, progress, range }) => {
    const opacity = useTransform(progress, [range[0], range[1]], [0.15, 1]);

    return (
        <span className="relative mr-2 mt-1">
            {/* Text bayangan */}
            <span className="absolute opacity-0">
                {word}
            </span>

            {/* Text utama dengan animasi */}
            <motion.span
                style={{ opacity }}
                className="text-xl md:text-2xl font-semibold text-white"
            >
                {word}
            </motion.span>
        </span>
    );
};