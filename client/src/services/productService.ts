
import type { ProductResponse, ProductFormData, RestockProduct } from "../types/product";

const API_URL = "http://localhost:3001"

export const getProduct = async (params: URLSearchParams, signal: AbortSignal): Promise<ProductResponse> => {
    const response = await fetch(`${API_URL}/products?${params.toString()}`, { signal });

    if (!response.ok) {
        throw new Error("Error al obtener los productos")
    }

    const data: ProductResponse = await response.json()

    return data;

}

export const createProduct = async (product: ProductFormData): Promise<void> => {
    const response = await fetch(`${API_URL}/products`,{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    })

    if(!response.ok){
        throw new Error("Error al crear el producto")
    }

}

export const updateProduct = async (
  id: number,
  product: ProductFormData
): Promise<void> => {

  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(product)
  });

  if (!response.ok) {
    throw new Error("Error al actualizar el producto");
  }
};

export const deleteProduct = async (id: number): Promise<void> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE"
  });

  if (response.status === 409) {
    throw new Error(
      "No se puede eliminar el producto porque tiene lotes asociados"
    );
  }

  if (!response.ok) {
    throw new Error("Error al eliminar el producto");
  }
};

export const getRestockList = async (signal: AbortSignal): Promise<RestockProduct[]> =>{
  const response = await fetch(`${API_URL}/products/restock`,{
    signal
  })
  if(!response.ok){
    throw new Error("Error al obtener la lista de reposicion")
  }

  const data: RestockProduct[] = await response.json();

  return data;
}