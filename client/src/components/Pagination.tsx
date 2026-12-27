
import { useSearchParams } from "react-router-dom";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
}

function Pagination({ currentPage, totalPages }: PaginationProps) {
    const [searchParams, setSearchParams] = useSearchParams();

    const goToPage = (page: number) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", String(page))
        setSearchParams(params)
    }

    if (totalPages === 0) return null;
    const buttonStyle =
        "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm " +
        "hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-600 " +
        "disabled:opacity-50";

    return (
        <nav
            aria-label="Paginación del inventario"
            className="mt-4 flex flex-wrap items-center justify-between gap-3"
        >
            <button
                type="button"
                className={buttonStyle}
                disabled={currentPage <= 1}
                onClick={() => goToPage(Math.min(currentPage - 1, totalPages))}
            >
                Anterior
            </button>

            <span className="text-sm text-slate-600">
                {currentPage <= totalPages
                    ? `Página ${currentPage} de ${totalPages}`
                    : `La página ${currentPage} está fuera de rango`}
            </span>

            <button
                type="button"
                className={buttonStyle}
                disabled={currentPage >= totalPages}
                onClick={() => goToPage(currentPage + 1)}
            >
                Siguiente
            </button>
        </nav>
    )
}

export default Pagination;