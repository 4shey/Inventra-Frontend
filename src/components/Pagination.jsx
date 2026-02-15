import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ currentPage, lastPage, onPageChange }) {
    if (lastPage <= 1) return null;

    const pages = [];
    // Simple logic: Show first, last, and around current
    for (let i = 1; i <= lastPage; i++) {
        if (
            i === 1 ||
            i === lastPage ||
            (i >= currentPage - 1 && i <= currentPage + 1)
        ) {
            pages.push(i);
        } else if (
            (i === currentPage - 2 && currentPage > 3) ||
            (i === currentPage + 2 && currentPage < lastPage - 2)
        ) {
            pages.push("...");
        }
    }

    // Remove duplicates from "..." logic
    const uniquePages = [...new Set(pages)];

    return (
        <div className="flex items-center justify-center gap-2 mt-6">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <ChevronLeft className="w-5 h-5 text-[#2f4c6b]" />
            </button>

            {uniquePages.map((page, index) => (
                <button
                    key={index}
                    onClick={() => typeof page === "number" && onPageChange(page)}
                    disabled={page === "..."}
                    className={`w-10 h-10 rounded-lg font-bold transition-all ${page === currentPage
                        ? "bg-[#2f4c6b] text-white shadow-md shadow-[#2f4c6b]/20"
                        : page === "..."
                            ? "cursor-default text-gray-400"
                            : "bg-white border border-gray-200 text-[#2f4c6b] hover:bg-gray-50 hover:border-[#2f4c6b]"
                        }`}
                >
                    {page}
                </button>
            ))}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === lastPage}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <ChevronRight className="w-5 h-5 text-[#2f4c6b]" />
            </button>
        </div>
    );
}
