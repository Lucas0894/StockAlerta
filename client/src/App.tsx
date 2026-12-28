import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProduct, deleteProduct } from './services/productService'
import type { ProductResponse, Product } from './types/product'
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';
import ProductList from './components/ProductList.tsx';
import ProductFilters from './components/ProductFilters.tsx';
import Pagination from './components/Pagination.tsx';
import ProductForm from './components/ProductForm.tsx';
import MovementForm from './components/MovementForm.tsx';
import RestockList from './components/RestockList.tsx';

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<ProductResponse | null>(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [movementType, setMovementType] = useState<"IN" | "OUT" | null>(null);
  const [pendingExit, setPendingExit] = useState<{ productId: number; quantity: number } | null>(null)

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getProduct(searchParams, controller.signal)
        if (!controller.signal.aborted) {
          setData(response)
          setPendingExit(null)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError("No se pudieron cargar los productos")
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }
    fetchProducts();
    return () => {
      controller.abort()
    }
  },
    [searchParams, refresh])

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setShowForm(true);
  }

  const handleSuccess = () => {
    setShowForm(false);
    setSelectedProduct(null)
    setRefresh((prev) => prev + 1)
    setMovementType(null);
  }

  const handleCancel = () => {
    setShowForm(false);
    setSelectedProduct(null)
    setMovementType(null)
  }

  const handleDelete = async (product: Product) => {
    const confirmDelete = window.confirm(
      `¿Estás seguro de que querés eliminar ${product.name}?`
    );

    if (!confirmDelete) return;

    try {
      setDeleteError(null);
      setDeletingId(product.id);

      await deleteProduct(product.id);

      if (data && data.products.length === 1 && data.currentPage > 1) {
        const params = new URLSearchParams(searchParams);

        params.set("page", String(data.currentPage - 1));

        setSearchParams(params);
      } else {
        setRefresh((prev) => prev + 1);
      }

    } catch (error) {
      if (error instanceof Error) {
        setDeleteError(error.message);
      } else {
        setDeleteError("Ocurrió un error inesperado");
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleMovement = (product: Product, type: "IN" | "OUT" | null) => {
    setSelectedProduct(product);
    setMovementType(type);
  };

  const handleOptimisticExit = (productId: number, quantity: number) => {
    setPendingExit({ productId, quantity });
  };

  const handleRollBack = () => {
    setPendingExit(null);
  }

  const displayedProducts = data?.products.map((product) => {
    if (!pendingExit || product.id !== pendingExit.productId) {
      return product;
    }

    const availableStock = product.availableStock - pendingExit.quantity;

    return {
      ...product,
      availableStock,
      totalStock: product.totalStock - pendingExit.quantity,
      lowStock: availableStock <= product.minStock
    };
  }) ?? [];


  return (
    <>
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Panel de control
            </h2>

            <p className="text-slate-500 mt-1">
              Consultá el estado actual de tu inventario.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={showForm || movementType !== null || deletingId !== null}
            aria-expanded={showForm}
            className="bg-emerald-700 text-white px-5 py-3 rounded-lg font-medium hover:bg-emerald-800 transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            + Nuevo producto
          </button>

        </div>

        {showForm && (
          <ProductForm
            key={selectedProduct?.id ?? "new"}
            product={selectedProduct}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        )}

        {movementType && selectedProduct && (
          <MovementForm
            product={selectedProduct}
            type={movementType}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
            onOptimisticExit={handleOptimisticExit}
            onRollback={handleRollBack}
          />
        )}

        <ProductFilters />

        {deleteError && (
          <div
            role="alert"
            className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-5"
          >
            <p>{deleteError}</p>

            <button
              type="button"
              onClick={() => setDeleteError(null)}
              className="font-semibold cursor-pointer underline"
            >
              Cerrar
            </button>
          </div>
        )}

        {loading && (
          <p role="status">Cargando inventario...</p>
        )}

        {error && (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && data && (
          <>
            <Dashboard summary={data.summary} />

            <section className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  Inventario
                </h2>

                <span className="text-sm text-slate-500">
                  {data.totalProducts}
                  {data.totalProducts === 1 ? " producto" : " productos"}
                </span>
              </div>

              {data.products.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="font-medium text-slate-700">
                    No se encontraron productos
                  </p>

                  <p className="text-sm text-slate-500 mt-2">
                    Registrá un producto o modificá los filtros de búsqueda.
                  </p>
                </div>
              ) : (
                <ProductList
                  products={displayedProducts}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  deletingId={deletingId}
                  formOpen={showForm || movementType !== null}
                  onMovement={handleMovement}
                />
              )}
              <Pagination
                currentPage={data.currentPage}
                totalPages={data.totalPages}
              />
              <RestockList key={refresh} />
            </section>
          </>
        )}

      </main>
    </>
  )
}

export default App
