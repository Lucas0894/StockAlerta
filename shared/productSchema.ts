import { z } from "zod";

export const productSchema = z.object({
    name : z.string().trim().min(1, "El nombre del producto es obligatorio"),
    category : z.string().trim().min(1, "La categoria es obligatoria"),
    minStock : z.number({error: "El stock minimo debe ser un numero"}).int("El stock minimo debe ser un numero entero").min(0, "El stock minimo no puede ser negativo")
})

export const idSchema = z.coerce.number().int("El ID debe ser un entero").positive("El ID debe ser un numero positivo")

export const entrySchema = z.object({
    productId : z.number().int().positive(),
    quantity : z.number().int("La cantidad debe ser un numero entero").positive("La cantidad debe ser un numero positivo"),
    expirationDate : z.iso.date().nullable()
})

export const exitSchema = z.object({
    batchId : z.number().int().positive(),
    quantity : z.number().int("La cantidad debe ser un numero entero").positive("La cantidad debe ser un numero positivo")
})