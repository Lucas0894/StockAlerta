
import { useSearchParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";


function ProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") ?? ""
  );

  const [category, setCategory] = useState(
    searchParams.get("category") ?? ""
  );

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearch(searchParams.get("search") ?? "");
    setCategory(searchParams.get("category") ?? "");

    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    };
  }, [searchParams]);

  const handleFilter = (
    key: string,
    value: string
  ) => {
    const params = new URLSearchParams(searchParams);

    if (timer.current !== null) {
      clearTimeout(timer.current);
    }

    if (key === "search") {
      setSearch(value);
    }

    if (key === "category") {
      setCategory(value);
    }

    const filters = {
      search,
      category,
      [key]: value
    };

    Object.entries(filters).forEach(([filter, content]) => {
      if (content) {
        params.set(filter, content);
      } else {
        params.delete(filter);
      }
    });

    params.set("page", "1");

    if (key === "lowStock") {
      setSearchParams(params);
      return;
    }

    timer.current = setTimeout(() => {
      setSearchParams(params);
    }, 400);
  };

  const clearFilters = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
    }

    setSearch("");
    setCategory("");
    setSearchParams({});
  };

  return (
    <section
      aria-label="Filtros de inventario"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
    >
      <div>
        <label
          htmlFor="search"
          className="block text-sm font-medium mb-2"
        >
          Buscar producto
        </label>

        <input
          id="search"
          type="search"
          placeholder="Ej. Leche"
          value={search}
          onChange={(e) => handleFilter("search", e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label
          htmlFor="category"
          className="block text-sm font-medium mb-2"
        >
          Categoría
        </label>

        <input
          id="category"
          type="text"
          placeholder="Ej. Lácteos"
          value={category}
          onChange={(e) => handleFilter("category", e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label
          htmlFor="stock"
          className="block text-sm font-medium mb-2"
        >
          Estado del stock
        </label>

        <select
          id="stock"
          value={searchParams.get("lowStock") ?? ""}
          onChange={(e) => handleFilter("lowStock", e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <option value="">Todos</option>
          <option value="true">Stock bajo o agotado</option>
          <option value="false">Stock suficiente</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="button"
          onClick={clearFilters}
          className="w-full border border-slate-300 rounded-lg bg-white px-4 py-2 hover:bg-slate-100 cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Limpiar filtros
        </button>
      </div>
    </section>
  )
}

export default ProductFilters;