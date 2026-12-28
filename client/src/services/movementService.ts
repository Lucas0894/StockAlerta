
import type { EntryData, ExitData } from "../types/product";

const API_URL = "http://localhost:3001";

export const createEntry = async (movement: EntryData):Promise<void>=>{

    const response = await fetch(`${API_URL}/movements/in`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(movement)
    });

    if(!response.ok){
        throw new Error("Error al ingresar la mercaderia")
    }

}

export const createExit = async (movement: ExitData):Promise<void>=>{

    const response = await fetch(`${API_URL}/movements/out`,{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(movement)
    })

    if(!response.ok){
        const data: {error?:string} = await response.json();
        throw new Error(data.error ?? "Error al retirar mercaderia")
    }
}