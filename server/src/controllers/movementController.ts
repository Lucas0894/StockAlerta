import { Request, Response } from "express";
import { Product, Batch, Movement } from "../models";
import sequelize from "../config/database";
import { entrySchema, exitSchema } from "../../../shared/movementSchema";
import { Transaction } from "sequelize";
import { formatDate } from "../utils/formatDate";

export const createEntry = async (req: Request, res: Response) => {
    try {
        const result = entrySchema.safeParse(req.body)

        if (!result.success) {
            return res.status(400).json({ error: result.error.issues });
        }

        const { productId, quantity, expirationDate } = result.data;

        const product = await Product.findByPk(productId);

        if (!product) {
            return res.status(404).json({ error: "Producto no encontrado" })
        }

        const newBatch = await sequelize.transaction(async (transaction) => {
            const batch = await Batch.create({
                productId,
                quantity,
                expirationDate
            }, { transaction });
            await Movement.create({
                batchId: batch.id,
                type: "IN",
                quantity
            }, { transaction });
            return batch
        })
        return res.status(201).json(newBatch)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error al registrar la entrada de mercaderia" })
    }
}

export const createExit = async (req: Request, res: Response) => {
    try {
        const result = exitSchema.safeParse(req.body)


        if (!result.success) {
            return res.status(400).json({ error: result.error.issues })
        }

        const { batchId, quantity } = result.data;

        if (
            process.env.NODE_ENV === "development" &&
            process.env.SIMULATE_EXIT_ERROR === "true"
        ) {
            await new Promise((resolve) => setTimeout(resolve, 2000));

            return res.status(500).json({
                error: "Error simulado al registrar la salida"
            });
        }


        const updateBatch = await sequelize.transaction(async (transaction) => {
            const batch = await Batch.findByPk(batchId, {
                transaction,
                lock: transaction.LOCK.UPDATE
            })
            if (!batch) {
                return null
            }
            if (batch.expirationDate !== null && batch.expirationDate < formatDate(new Date)) {
                return "expired"
            }
            if (batch.quantity < quantity) {
                return false
            }
            await batch.update({
                quantity: batch.quantity - quantity
            }, { transaction })

            await Movement.create({
                batchId,
                type: "OUT",
                quantity
            }, { transaction })
            return batch
        })

        if (updateBatch === null) {
            return res.status(404).json({ error: "Lote no encontrado" })
        }

        if (updateBatch === false) {
            return res.status(409).json({ error: "Stock insuficiente" })
        }

        if (updateBatch === "expired") {
            return res.status(409).json({ error: "No se puede retirar mercaderia vencida" })
        }

        return res.status(200).json(updateBatch)


    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error al registrar la salida de mercaderia" })
    }
}
