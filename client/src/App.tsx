import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProduct } from './services/productService'
import type { ProductResponse } from './types/product'
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';


function App() {
  const [searchParams] = useSearchParams();

  const [data, setData] = useState<ProductResponse | null>(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getProduct(searchParams, controller.signal)
        if (!controller.signal.aborted) {
          setData(response)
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
    [searchParams])
  return (
    <>
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">

        <h2 className="text-2xl font-bold text-slate-900">
          Panel de control
        </h2>

        <p className="text-slate-500 mt-1 mb-6">
          Consultá el estado actual de tu inventario.
        </p>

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
              <h2 className="text-xl font-semibold mb-4">
                Inventario
              </h2>

              {data.products.length === 0 ? (
                <p>No se encontraron productos.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.products.map((product) => (
                    <article
                      key={product.id}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
                    >
                      <h3 className="font-semibold">
                        {product.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {product.category}
                      </p>

                      <p className="mt-3">
                        Stock disponible: {product.availableStock}
                      </p>

                      <p>
                        Stock mínimo: {product.minStock}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      </main>
    </>
  )
}

export default App
