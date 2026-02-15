import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatSidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Selamat Datang di INVENTRA, apakah ada yang bisa saya bantu?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const chatContainerRef = useRef(null);
    const API_URL = `${import.meta.env.VITE_API_BASE_URL}/chat`;
    // const scrollYRef = useRef(0);


    // Auto scroll (hanya kalau user di bawah)
    useEffect(() => {
        const el = chatContainerRef.current;
        if (!el) return;

        const isNearBottom =
            el.scrollHeight - el.scrollTop - el.clientHeight < 100;

        if (isNearBottom) {
            el.scrollTop = el.scrollHeight;
        }
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setIsLoading(true);

        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage })
            });

            const data = await res.json();

            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: data?.data?.message || 'Terjadi kesalahan.'
                }
            ]);
        } catch {
            setMessages(prev => [
                ...prev,
                { role: 'assistant', content: 'Server tidak dapat dihubungi.' }
            ]);
        }

        setIsLoading(false);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-black text-white rounded-full flex items-center justify-center hover:scale-105 transition"
            >
                💬
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/20 z-40"
                        />

                        {/* Sidebar */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'tween' }}
                            className="fixed right-0 top-0 h-full w-full md:w-[380px] bg-white border-l border-gray-200 z-50 flex flex-col"
                        >
                            {/* Header */}
                            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800">
                                    AI Assistant
                                </h2>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-gray-500 hover:text-black"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Messages */}
                            <div
                                ref={chatContainerRef}
                                className="flex-1 overflow-y-auto p-4 space-y-3"
                            >
                                {messages.map((msg, i) => (
                                    <div
                                        key={i}
                                        className={`flex ${msg.role === 'user'
                                            ? 'justify-end'
                                            : 'justify-start'
                                            }`}
                                    >
                                        <div
                                            className={`max-w-[75%] px-4 py-2 rounded-lg text-sm ${msg.role === 'user'
                                                ? 'bg-black text-white'
                                                : 'bg-gray-100 text-gray-800'
                                                }`}
                                        >
                                            {msg.content}
                                        </div>
                                    </div>
                                ))}

                                {isLoading && (
                                    <div className="text-xs text-gray-400">
                                        AI sedang mengetik...
                                    </div>
                                )}
                            </div>

                            {/* Input */}
                            <div className="p-4 border-t border-gray-200">
                                <div className="flex gap-2">
                                    <input
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyPress}
                                        placeholder="Tulis pesan..."
                                        className="
    flex-1 px-3 py-2 
    border border-gray-300 
    rounded-md 
    bg-white 
    text-black 
    placeholder-gray-400
    focus:outline-none 
    focus:border-black
  "
                                    />
                                    <button
                                        onClick={sendMessage}
                                        disabled={isLoading}
                                        className="px-4 py-2 bg-black text-white rounded-md hover:opacity-80 disabled:opacity-50"
                                    >
                                        Kirim
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
