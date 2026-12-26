import { z } from "zod";

export const productSchema = z.object({
    name : z.string().trim().min(1, "El nombre del producto es obligatorio"),
    category : z.string().trim().min(1, "La categoria es obligatoria"),
    minStock : z.number({error: "El stock minimo debe ser un numero"}).int("El stock minimo debe ser un numero entero").min(0, "El stock minimo no puede ser negativo")
})

export const idSchema = z.coerce.number().int("El ID debe ser un entero").positive("El ID debe ser un numero positivo")

export const productQuerySchema = z.object({
    search : z.string().trim().optional(),
    category: z.string().trim().optional(),
    lowStock: z.enum(["true", "false"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10)
})