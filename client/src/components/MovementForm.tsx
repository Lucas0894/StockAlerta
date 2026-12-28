
import { useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../types/product";
import { createExit, createEntry } from "../services/movementService";
import { entrySchema, exitSchema } from "../../../shared/movementSchema";

interface MovementFormProps {
    product: Product;
    type: "IN" | "OUT";
    onSuccess: () => void;
    onCancel: () => void;
    onOptimisticExit: (productId: number, quantity: number)=> void;
    onRollback: ()=>void 
}

function MovementForm({ product, type, onSuccess, onCancel, onOptimisticExit, onRollback }: MovementFormProps) {
    const [quantity, setQuantity] = useState("");
    const [expirationDate, setExpirationDate] = useState("");
    const [batchId, setBatchId] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setError(null);
            setLoading(true);

            if (type === "IN") {
                const result = entrySchema.safeParse({
                    productId: product.id,
                    quantity: Number(quantity),
                    expirationDate: expirationDate || null
                });

                if (!result.success) {
                    setError(result.error.issues[0]?.message ?? "Datos inválidos");
                    return;
                }

                await createEntry(result.data);

            } else {
                const result = exitSchema.safeParse({
                    batchId: Number(batchId),
                    quantity: Number(quantity)
                });

                if (!result.success) {
                    setError(result.error.issues[0]?.message ?? "Datos inválidos");
                    return;
                }

                const selectedBatch = product.batches.find((batch)=>{
                    return batch.id === result.data.batchId
                })

                if(!selectedBatch || result.data.quantity > selectedBatch.quantity){
                    setError("Stock insuficiente en el lote seleccionado")
                    return;
                }

                if(result.data.quantity > product.availableStock){
                    setError("Stock disponible insuficiente")
                }

                onOptimisticExit(product.id, result.data.quantity)

                await createExit(result.data);
            }

            onSuccess();

        } catch (error) {

            if(type === "OUT"){
                onRollback()
            }

            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("Error al registrar el movimiento");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm"
        >
            <h2 className="text-lg font-semibold">
                {type === "IN" ? "Entrada de mercadería" : "Salida de mercadería"}
            </h2>

            <p className="text-slate-500 mb-5">
                {product.name}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                    <label
                        htmlFor="quantity"
                        className="block text-sm font-medium mb-2"
                    >
                        Cantidad
                    </label>

                    <input
                        id="quantity"
                        type="number"
                        min="1"
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="Ej. 20"
                        className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                    />
                </div>

                {type === "IN" ? (
                    <div>
                        <label
                            htmlFor="expirationDate"
                            className="block text-sm font-medium mb-2"
                        >
                            Fecha de vencimiento (opcional)
                        </label>

                        <input
                            id="expirationDate"
                            type="date"
                            value={expirationDate}
                            onChange={(e) => setExpirationDate(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                        />
                    </div>
                ) : (
                    <div>
                        <label
                            htmlFor="batchId"
                            className="block text-sm font-medium mb-2"
                        >
                            Seleccionar lote
                        </label>

                        <select
                            id="batchId"
                            required
                            value={batchId}
                            onChange={(e) => setBatchId(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-600"
                        >
                            <option value="">Seleccionar lote</option>

                            {product.batches
                                .filter((batch) => batch.quantity > 0)
                                .map((batch) => (
                                    <option key={batch.id} value={batch.id}>
                                        Lote {batch.id} - {batch.quantity} unidades -
                                        {" "}{batch.expirationDate ?? "Sin vencimiento"}
                                    </option>
                                ))}
                        </select>
                    </div>
                )}
            </div>

            {error && (
                <p role="alert" className="text-red-700 text-sm mt-4">
                    {error}
                </p>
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
                    className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                >
                    {loading
                        ? "Guardando..."
                        : type === "IN"
                            ? "Registrar entrada"
                            : "Registrar salida"
                    }
                </button>
            </div>
        </form>
    );
}

export default MovementForm;