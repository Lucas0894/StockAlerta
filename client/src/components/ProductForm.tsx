
import { useState } from "react";
import type { FormEvent } from "react";
import { productSchema } from "../../../shared/productSchema";
import { createProduct, updateProduct } from "../services/productService";
import type { Product } from "../types/product";

interface ProductFormProps {
    product: Product | null;
    onSuccess: () => void;
    onCancel: () => void;
}

function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
    const [name, setName] = useState(product?.name ?? "");
    const [category, setCategory] = useState(product?.category ?? "");
    const [minStock, setMinStock] = useState(product?.minStock.toString() ?? "");
    const [error, setError] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const result = productSchema.safeParse({
            name,
            category,
            minStock: minStock.trim() === "" ? undefined : Number(minStock)
        })

        if (!result.success) {
            setError(result.error.issues.map((issue) => issue.message))
            return;
        }

        try {
            setLoading(true);
            setError([])

            if (product) {
                await updateProduct(product.id, result.data);
            } else {
                await createProduct(result.data);
            }

            onSuccess();
        } catch (error) {
            setError(["No se pudo registrar el producto"])
        } finally {
            setLoading(false)
        }

    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm"
        >
            <h2 className="text-lg font-semibold mb-5">
                {product ? "Editar producto" : "Registrar producto"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div>
                    <label
                        htmlFor="productName"
                        className="block text-sm font-medium mb-2"
                    >
                        Nombre
                    </label>

                    <input
                        id="productName"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Leche"
                        className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="productCategory"
                        className="block text-sm font-medium mb-2"
                    >
                        Categoría
                    </label>

                    <input
                        id="productCategory"
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Ej. Lácteos"
                        className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="minStock"
                        className="block text-sm font-medium mb-2"
                    >
                        Stock mínimo
                    </label>

                    <input
                        id="minStock"
                        type="number"
                        value={minStock}
                        onChange={(e) => setMinStock(e.target.value)}
                        placeholder="Ej. 10"
                        className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                    />
                </div>

            </div>

            {error.length > 0 && (
                <ul role="alert" className="mt-4 text-sm text-red-700">
                    {error.map((error, index) => (
                        <li key={index}>{error}</li>
                    ))}
                </ul>
            )}

            <div className="flex justify-end gap-3 mt-6">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 cursor-pointer"
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                >
                    {loading
                        ? "Guardando..."
                        : product
                            ? "Guardar cambios"
                            : "Guardar producto"
                    }
                </button>
            </div>
        </form>
    )


}

export default ProductForm;
