
import { useState, useEffect } from "react";
import type { RestockProduct } from "../types/product";
import { getRestockList } from "../services/productService";

function RestockList() {
    const [products, setProducts] = useState<RestockProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchRestock = async () => {
            try {
                const data = await getRestockList(controller.signal);

                if (!controller.signal.aborted) {
                    setProducts(data);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError("No se pudo cargar la lista de reposición");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchRestock();

        return () => controller.abort();
    }, []);

    return (
        <section className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">
                Reposición prioritaria
            </h2>

            <p className="text-sm text-slate-500 mt-1 mb-4">
                Productos ordenados según su disponibilidad y las salidas
                de los últimos 30 días.
            </p>

            {loading && (
                <p role="status">Cargando reposición...</p>
            )}

            {error && (
                <p role="alert" className="text-red-600">
                    {error}
                </p>
            )}

            {!loading && !error && products.length === 0 && (
                <p className="bg-emerald-50 text-emerald-700 p-5 rounded-xl">
                    No hay productos pendientes de reposición.
                </p>
            )}

            {!loading && !error && products.length > 0 && (
                <ol className="bg-white border border-slate-200 rounded-xl shadow-sm divide-y divide-slate-100">
                    {products.map((product, index) => (
                        <li
                            key={product.id}
                            className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1.5fr_1fr] md:items-center gap-4 p-5"
                        >
                            <div className="flex items-center gap-4">
                                <span className="font-bold text-slate-400">
                                    #{index + 1}
                                </span>

                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {product.name}
                                    </h3>

                                    <p className="text-sm text-slate-500">
                                        {product.category}
                                    </p>
                                </div>
                            </div>

                            <div className="text-sm text-slate-600">
                                <p>Disponible: {product.availableStock}</p>
                                <p>Mínimo: {product.minStock}</p>
                            </div>

                            <p className="text-sm text-slate-600">
                                Salidas (30 días): {product.totalSales}
                            </p>

                            {product.outOfStock ? (
                                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium w-fit md:justify-self-end">
                                    Agotado
                                </span>
                            ) : (
                                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-medium w-fit md:justify-self-end">
                                    Stock bajo
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </section>
    )

}

export default RestockList;