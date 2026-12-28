
import type { Product } from "../types/product";

interface ProductListProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => Promise<void>;
    deletingId: number | null;
    formOpen: boolean;
    onMovement: (product: Product, type: "IN" | "OUT") => void
}

function ProductList({ products, onEdit, formOpen, onDelete, deletingId, onMovement }: ProductListProps) {
    return (
        <div
            className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm"
            tabIndex={0}
            role="region"
            aria-label="Tabla de inventario"
        >
            <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-600">
                    <tr>
                        <th scope="col" className="px-5 py-4">Producto</th>
                        <th scope="col" className="px-5 py-4">Categoría</th>
                        <th scope="col" className="px-5 py-4">Disponible</th>
                        <th scope="col" className="px-5 py-4">Mínimo</th>
                        <th scope="col" className="px-5 py-4">Estado</th>
                        <th scope="col" className="px-5 py-4">Vencimiento</th>
                        <th scope="col" className="px-5 py-4">Acciones</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {products.map((product) => (
                        <tr
                            key={product.id}
                            className="hover:bg-slate-50 transition-colors"
                        >
                            <th
                                scope="row"
                                className="px-5 py-4 font-semibold text-slate-900"
                            >
                                {product.name}
                            </th>

                            <td className="px-5 py-4 text-slate-600">
                                {product.category}
                            </td>

                            <td className="px-5 py-4 font-semibold">
                                {product.availableStock}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                                {product.minStock}
                            </td>

                            <td className="px-5 py-4">
                                {product.availableStock === 0 ? (
                                    <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                                        Agotado
                                    </span>
                                ) : product.lowStock ? (
                                    <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                                        Stock bajo
                                    </span>
                                ) : (
                                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                                        Disponible
                                    </span>
                                )}
                            </td>

                            <td className="px-5 py-4">
                                {product.hasExpired && (
                                    <p className="text-red-700 font-medium">
                                        Lotes vencidos
                                    </p>
                                )}

                                {product.hasExpiringSoon && (
                                    <p className="text-orange-700 font-medium">
                                        Próximo a vencer
                                    </p>
                                )}

                                {!product.hasExpired && !product.hasExpiringSoon && (
                                    <span className="text-slate-500">
                                        Sin alertas
                                    </span>
                                )}
                            </td>
                            <td className="px-5 py-4">
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => onMovement(product, "IN")}
                                        disabled={formOpen || deletingId !== null}
                                        aria-label={`Registrar entrada de ${product.name}`}
                                        className="bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg font-medium hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-600 whitespace-nowrap"
                                    >
                                        + Entrada
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onMovement(product, "OUT")}
                                        disabled={
                                            formOpen ||
                                            deletingId !== null ||
                                            product.availableStock === 0
                                        }
                                        aria-label={`Registrar salida de ${product.name}`}
                                        className="bg-orange-50 text-orange-700 px-3 py-2 rounded-lg font-medium hover:bg-orange-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-orange-600 whitespace-nowrap"
                                    >
                                        - Salida
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onEdit(product)}
                                        disabled={formOpen}
                                        aria-label={`Editar ${product.name}`}
                                        className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg font-medium hover:bg-blue-100 transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-blue-600"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDelete(product)}
                                        disabled={formOpen || deletingId !== null}
                                        aria-label={`Eliminar ${product.name}`}
                                        className="bg-red-50 text-red-700 px-3 py-2 rounded-lg font-medium hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-red-600"
                                    >
                                        {deletingId === product.id ? "Eliminando..." : "Eliminar"}
                                    </button>

                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>

            </table>
        </div>
    )
}

export default ProductList