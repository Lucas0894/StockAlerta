
import type { Summary } from "../types/product";

interface DashboardProps {
    summary: Summary
}

function Dashboard({ summary }: DashboardProps) {
    return (
        <section
            aria-label="Resumen del inventario"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
            <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-medium text-slate-600">
                    Total de productos
                </h3>

                <p className="text-3xl font-bold text-slate-900 mt-2">
                    {summary.total}
                </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-medium text-slate-600">
                    Stock bajo
                </h3>

                <p className="text-3xl font-bold text-amber-700 mt-2">
                    {summary.lowStock}
                </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-medium text-slate-600">
                    Próximos a vencer
                </h3>

                <p className="text-3xl font-bold text-orange-700 mt-2">
                    {summary.expiringSoon}
                </p>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-medium text-slate-600">
                    Vencidos
                </h3>

                <p className="text-3xl font-bold text-red-700 mt-2">
                    {summary.expired}
                </p>
            </article>
        </section>
    )
}

export default Dashboard;