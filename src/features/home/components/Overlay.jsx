import { motion, useTransform } from 'framer-motion';

export default function Overlay({ progress }) {
    // ✅ Normalisasi progress dari frameIndex (0-239) ke (0-1)
    const normalizedProgress = useTransform(progress, [0, 239], [0, 1]);

    // ✅ Gunakan normalizedProgress untuk animasi
    const inventraOpacity = useTransform(normalizedProgress, [0, 0.05, 0.15], [1, 1, 0]);
    const y1 = useTransform(normalizedProgress, [0, 0.3], [20, -20]);

    return (
        <div className="absolute inset-0 z-20 pointer-events-none">
            {/* Section 1: Title */}
            <motion.div
                style={{ y: y1 }}
                className="absolute inset-0 flex flex-col items-center justify-center p-4"
            >
                {/* INVENTRA */}
                <motion.h1
                    style={{ opacity: inventraOpacity }}
                    className="text-7xl md:text-9xl font-bold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60"
                >
                    INVENTRA
                </motion.h1>

                {/* TAGLINE */}
                <motion.p
                    style={{ opacity: inventraOpacity }}
                    className="text-xl md:text-2xl text-white/80 font-light tracking-widest uppercase"
                >
                    Tool Rental Platform
                </motion.p>
            </motion.div>
        </div>
    );
}