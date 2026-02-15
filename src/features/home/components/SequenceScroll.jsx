import { useRef, useEffect, useState } from 'react';
import {
    useScroll,
    useTransform,
    useMotionValueEvent
} from 'framer-motion';
import Overlay from './Overlay';

const frameCount = 240;
const images = [];

/* ================= PRELOAD ================= */
const preloadImages = () => {
    if (images.length) return;

    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        const index = i.toString().padStart(3, '0');
        img.src = new URL(
            `../../../assets/sequence/ezgif-frame-${index}.jpg`,
            import.meta.url
        ).href;
        images.push(img);
    }
};
preloadImages();

/* ================= COMPONENT ================= */
export default function SequenceScroll({ onSequenceEnd }) {
    const canvasRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [opacity, setOpacity] = useState(1); // ✅ State untuk opacity

    /* ================== DYNAMIC SEQUENCE HEIGHT =============== */
    const [sequenceHeight, setSequenceHeight] = useState(
        typeof window !== 'undefined' ? window.innerHeight * 2 : 2000
    );

    useEffect(() => {
        const handleResize = () => {
            setSequenceHeight(window.innerHeight * 2);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    /* ================== SCROLL DRIVER ================= */
    const { scrollY } = useScroll();

    const frameIndex = useTransform(
        scrollY,
        [0, sequenceHeight],
        [0, frameCount - 1],
        { clamp: true }
    );

    /* ================= IMAGE LOAD ================= */
    useEffect(() => {
        const interval = setInterval(() => {
            if (images[0]?.complete) {
                setIsLoaded(true);
                clearInterval(interval);
            }
        }, 100);
        return () => clearInterval(interval);
    }, []);

    /* ================= CANVAS SIZE ================= */
    useEffect(() => {
        if (!canvasRef.current || !isLoaded) return;
        const canvas = canvasRef.current;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            drawFrame(Math.round(frameIndex.get()));
        };

        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, [isLoaded, frameIndex]);

    /* ================= DRAW FRAME ================= */
    const drawFrame = (index) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const img = images[index];
        if (!img?.complete) return;

        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.width;
        const ih = img.height;

        const scale = Math.max(cw / iw, ch / ih);
        const x = (cw - iw * scale) / 2;
        const y = (ch - ih * scale) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, x, y, iw * scale, ih * scale);
    };

    useMotionValueEvent(frameIndex, 'change', (v) => {
        requestAnimationFrame(() => drawFrame(Math.round(v)));
    });

    /* ================= CALLBACK ON END + OPACITY ================= */
    useMotionValueEvent(scrollY, 'change', (v) => {
        // Hitung opacity
        const fadeStart = sequenceHeight - 200;
        if (v >= sequenceHeight) {
            setOpacity(0);
            onSequenceEnd?.(true);
        } else if (v >= fadeStart) {
            const progress = (v - fadeStart) / 200;
            setOpacity(1 - progress);
            onSequenceEnd?.(false);
        } else {
            setOpacity(1);
            onSequenceEnd?.(false);
        }
    });

    /* ================= RENDER ================= */
    return (
        <>
            {/* FIXED CANVAS */}
            <div
                className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-200"
                style={{ opacity }}
            >
                <canvas ref={canvasRef} className="w-full h-full" />
                <Overlay progress={frameIndex} />

                {!isLoaded && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black text-white">
                        LOADING SEQUENCE...
                    </div>
                )}
            </div>

            {/* SCROLL SPACE DYNAMIC */}
            <div style={{ height: sequenceHeight }} />
        </>
    );
}