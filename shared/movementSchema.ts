import { z } from "zod";

export const entrySchema = z.object({
    productId : z.number().int().positive(),
    quantity : z.number().int("La cantidad debe ser un numero entero").positive("La cantidad debe ser un numero positivo"),
    expirationDate : z.iso.date().nullable()
})

export const exitSchema = z.object({
    batchId : z.number().int().positive(),
    quantity : z.number().int("La cantidad debe ser un numero entero").positive("La cantidad debe ser un numero positivo")
})