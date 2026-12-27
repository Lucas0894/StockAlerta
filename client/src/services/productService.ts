
import type { ProductResponse } from "../types/product";

const API_URL = "http://localhost:3001"

export const getProduct = async (params: URLSearchParams, signal: AbortSignal): Promise <ProductResponse> =>{
    const response = await fetch(`${API_URL}/products?${params.toString()}`, {signal});

    if(!response.ok){
        throw new Error("Error al obtener los productos")
    }

    const data: ProductResponse = await response.json()

    return data;

}