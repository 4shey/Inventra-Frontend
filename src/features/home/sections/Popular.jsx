import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';

// Data barang populer dengan gambar
const popularItems = [
    {
        name: "iPhone 15 Pro",
        category: "Smartphone",
        count: 450,
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80",
        gradient: "from-blue-500 to-cyan-500",
        bgColor: "bg-blue-500/10"
    },
    {
        name: "Logitech G Pro",
        category: "Gaming Mouse",
        count: 320,
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80",
        gradient: "from-purple-500 to-pink-500",
        bgColor: "bg-purple-500/10"
    },
    {
        name: "Herman Miller",
        category: "Office Chair",
        count: 280,
        image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500&q=80",
        gradient: "from-orange-500 to-red-500",
        bgColor: "bg-orange-500/10"
    },
    {
        name: "Canon EOS R6",
        category: "DSLR Camera",
        count: 195,
        image: "https://images.unsplash.com/photo-1606980707095-9c8c61605135?w=500&q=80",
        gradient: "from-green-500 to-emerald-500",
        bgColor: "bg-green-500/10"
    }
];

// Counter Component dengan animasi
const Counter = ({ value, suffix = "" }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (isInView) {
            let start = 0;
            const end = value;
            const duration = 2000;
            const increment = end / (duration / 16);

            const timer = setInterval(() => {
                start += increment;
                if (start >= end) {
                    setCount(end);
                    clearInterval(timer);
                } else {
                    setCount(Math.floor(start));
                }
            }, 16);

            return () => clearInterval(timer);
        }
    }, [isInView, value]);

    return (
        <span ref={ref} className="tabular-nums">
            {isInView ? count : 0}{suffix}
        </span>
    );
};

export default function PopularItems() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 md:p-10 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl opacity-50" />

            <div className="max-w-7xl w-full z-10">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-[#2f4c6b] mb-4">
                            Item Populer
                        </h2>
                        <p className="text-blue-500 text-lg">
                            Alat yang paling sering digunakan bulan ini
                        </p>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {popularItems.map((item, i) => (
                        <motion.div
                            key={item.name}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="group cursor-pointer"
                        >
                            <div className="relative bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-blue-200 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/10">
                                {/* Image Container */}
                                <div className="relative h-64 overflow-hidden">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-[#2f4c6b] shadow-sm`}>
                                            {item.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                                            {item.name}
                                        </h3>
                                        <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-50 px-2 py-1 rounded-lg">
                                            <span>★</span> 4.8
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Total Dipinjam</span>
                                        <span className="font-bold text-[#2f4c6b]">{item.count}+ kali</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}