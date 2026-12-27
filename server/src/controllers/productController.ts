import { Request, Response } from "express";
import { Product, Batch, Movement } from "../models";
import { productSchema, idSchema, productQuerySchema } from "../../../shared/productSchema"
import { ForeignKeyConstraintError, DatabaseError, Op } from "sequelize";
import { formatDate } from "../utils/formatDate";

export const getProducts = async (req: Request, res: Response) => {
    try {

        const result = productQuerySchema.safeParse(req.query)

        if (!result.success) {
            return res.status(400).json({
                error: result.error.issues
            })
        }

        const { search, category, lowStock, page, limit } = result.data;


        const products = await Product.findAll({
            include: {
                model: Batch,
                attributes: ["id", "quantity", "expirationDate"]
            },
            order: [["id", "ASC"]]
        });

        const currentDate = new Date();
        const expirationLimit = new Date(currentDate);

        expirationLimit.setDate(currentDate.getDate() + 7);
        const today = formatDate(currentDate);
        const limitDate = formatDate(expirationLimit);

        const productWithStock = products.map((product) => {
            const batches = product.Batches ?? [];
            const totalStock = batches.reduce((acc, batch) => {
                return acc + batch.quantity
            }, 0)

            const expiredBatches = batches.filter((batch) => {
                return batch.expirationDate !== null &&
                    batch.expirationDate < today &&
                    batch.quantity > 0
            })

            const expiringSoonBatches = batches.filter((batch) => {
                return batch.expirationDate !== null &&
                    batch.expirationDate >= today &&
                    batch.expirationDate <= limitDate &&
                    batch.quantity > 0
            })

            const expiredStock = expiredBatches.reduce((acc, batch) => {
                return acc + batch.quantity
            }, 0)

            const availableStock = totalStock - expiredStock

            return {
                id: product.id,
                name: product.name,
                category: product.category,
                minStock: product.minStock,
                totalStock,
                availableStock,
                lowStock: availableStock <= product.minStock,
                hasExpired: expiredBatches.length > 0,
                hasExpiringSoon: expiringSoonBatches.length > 0,
                batches
            }
        })

        const summary = {
            total: productWithStock.length,
            lowStock: productWithStock.filter((product) => {
                return product.lowStock
            }).length,
            expiringSoon: productWithStock.filter((product) => {
                return product.hasExpiringSoon
            }).length,
            expired: productWithStock.filter((product) => {
                return product.hasExpired
            }).length
        }

        let filteredProducts = productWithStock;

        if (search) {
            filteredProducts = filteredProducts.filter((product) => {
                return product.name.toLocaleLowerCase().includes(search.toLowerCase())
            })
        }

        if (category) {
            filteredProducts = filteredProducts.filter((product) => {
                return product.category.toLowerCase() === category.toLowerCase()
            })
        }

        if (lowStock !== undefined) {
            filteredProducts = filteredProducts.filter((product) => {
                return product.lowStock === (lowStock === "true")
            })
        }

        const totalProducts = filteredProducts.length;
        const totalPages = Math.ceil(totalProducts / limit);
        const offset = (page - 1) * limit;

        const paginatedProducts = filteredProducts.slice(offset, offset + limit);



        return res.status(200).json({
            totalProducts,
            totalPages,
            currentPage: page,
            products: paginatedProducts,
            summary
        })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error al obtener los productos" })
    }
}

export const createProduct = async (req: Request, res: Response) => {
    try {
        const result = productSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({ error: result.error.issues })
        }

        const { name, category, minStock } = result.data;

        const product = await Product.create({ name, category, minStock });
        return res.status(201).json(product);
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Error al crear el producto" })
    }
}

export const getProductById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = idSchema.safeParse(id);

        if (!result.success) {
            return res.status(400).json({ error: result.error.issues })
        }
        const product = await Product.findByPk(result.data);

        if (!product) {
            return res.status(404).json({ error: "Producto no encontrado" })
        }
        return res.status(200).json(product)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error al obtener el producto" })
    }
}

export const updateProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const idResult = idSchema.safeParse(id);

        if (!idResult.success) {
            return res.status(400).json({ error: idResult.error.issues })
        }

        const updateResult = productSchema.safeParse(req.body);

        if (!updateResult.success) {
            return res.status(400).json({ error: updateResult.error.issues })
        }

        const product = await Product.findByPk(idResult.data);

        if (!product) {
            return res.status(404).json({ error: "Producto no encontrado" })
        }


        await product.update(updateResult.data);
        return res.status(200).json(product);

    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error al actualizar el producto" })
    }

}

export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const idResult = idSchema.safeParse(id);

        if (!idResult.success) {
            return res.status(400).json({ error: idResult.error.issues })
        }

        const product = await Product.findByPk(idResult.data);

        if (!product) {
            return res.status(404).json({ error: "Producto no encontrado" })
        }

        await product.destroy();
        return res.status(200).json({ message: "Producto eliminado correctamente" })
    } catch (error) {
        if (error instanceof ForeignKeyConstraintError || error instanceof DatabaseError && "code" in error.parent && error.parent.code === "23001") {
            return res.status(409).json({ error: "No se puede eliminar el producto porque tiene registros asociados" })
        }
        console.error(error)
        return res.status(500).json({ error: "Error al eliminar el producto" })
    }
}

export const getRestockList = async (req: Request, res: Response) => {
    try {
        const today = formatDate(new Date());
        const lastMonth = new Date();
        lastMonth.setDate(lastMonth.getDate() - 30);

        const products = await Product.findAll({
            include: {
                model: Batch,
                attributes: ["id", "quantity", "expirationDate"]
            }
        })

        const movements = await Movement.findAll({
            where: {
                type: "OUT",
                createdAt: {
                    [Op.gte]: lastMonth
                }
            },
            attributes: ["batchId", "quantity"]
        })

        const restockList = products.map((product) => {
            const batches = product.Batches ?? [];
            const availableStock = batches.filter((batch) => {
                return batch.expirationDate === null || batch.expirationDate >= today
            }).reduce((acc, batch) => {
                return acc + batch.quantity
            }, 0)

            const batchIds = batches.map((batch) => {
                return batch.id
            })

            const totalSales = movements.filter((movement) => {
                return batchIds.includes(movement.batchId)
            }).reduce((acc, movement) => {
                return acc + movement.quantity
            }, 0)

            return {
                id: product.id,
                name: product.name,
                category: product.category,
                minStock: product.minStock,
                availableStock,
                totalSales,
                outOfStock: availableStock === 0
            }

        })
        const pendingRestStock = restockList.filter((product) => {
            return product.availableStock <= product.minStock
        })

        pendingRestStock.sort((a, b) => {
            if (a.outOfStock && !b.outOfStock) return - 1;
            if (!a.outOfStock && b.outOfStock) return 1;
            return b.totalSales - a.totalSales;
        })
        res.status(200).json(pendingRestStock)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Error al obtener la lista de reposicion" })
    }
}