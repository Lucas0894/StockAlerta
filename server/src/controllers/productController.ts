import { Request, Response } from "express";
import { Product, Batch } from "../models";
import { productSchema, idSchema } from "../../../shared/productSchema"
import { ForeignKeyConstraintError, DatabaseError } from "sequelize";

export const getProducts = async (req : Request, res : Response) => {
    try {
        const products = await Product.findAll({
            include: {
                model: Batch,
                attributes: ["quantity"]
            }
        });

        const productWithStock = products.map((product)=>{
            const batches = product.Batches ?? [];
            const totalStock = batches.reduce((acc, batch)=>{
                return acc + batch.quantity
            }, 0)
            return {
                id: product.id,
                name: product.name,
                category: product.category,
                minStock: product.minStock,
                totalStock,
                lowStock: totalStock <= product.minStock
            }
        })
        return res.status(200).json(productWithStock)
    }catch (error) {
        console.error(error)
        return res.status(500).json({error: "Error al obtener los productos"})
    }
}

export const createProduct = async (req : Request, res : Response) => {
    try {
        const result = productSchema.safeParse(req.body);

        if(!result.success) {
            return res.status(400).json({error: result.error.issues})
        }

        const { name, category, minStock } = result.data;

        const product = await Product.create({ name, category, minStock });
        return res.status(201).json(product);
    } catch (error) {
        console.error(error)
        return res.status(500).json({message: "Error al crear el producto"})
    }
}

export const getProductById = async (req : Request, res : Response) => {
    try {
        const { id } = req.params;
        const result = idSchema.safeParse(id);

        if(!result.success) {
            return res.status(400).json({error: result.error.issues})
        }
        const product = await Product.findByPk(result.data);

        if(!product) {
            return res.status(404).json({error: "Producto no encontrado"})
        }
        return res.status(200).json(product)
    } catch (error) {
        console.error(error)
        return res.status(500).json({error: "Error al obtener el producto"})
    }
}

export const updateProduct = async (req : Request, res : Response) => {
    try {
        const { id } = req.params;

        const idResult = idSchema.safeParse(id);

        if(!idResult.success) {
            return res.status(400).json({error: idResult.error.issues})
        }

        const updateResult = productSchema.safeParse(req.body);

        if(!updateResult.success) {
            return res.status(400).json({error: updateResult.error.issues})
        }

        const product = await Product.findByPk(idResult.data);

        if(!product) {
            return res.status(404).json({error: "Producto no encontrado"})
        }


        await product.update(updateResult.data);
        return res.status(200).json(product);

    } catch (error) {
        console.error(error)
        return res.status(500).json({error: "Error al actualizar el producto"})
    }

    }

    export const deleteProduct = async (req : Request, res : Response) => {
        try {
            const { id } = req.params;
            const idResult = idSchema.safeParse(id);

            if(!idResult.success) {
                return res.status(400).json({error: idResult.error.issues})
            }

            const product = await Product.findByPk(idResult.data);

            if(!product) {
                return res.status(404).json({error: "Producto no encontrado"})
            }

            await product.destroy();
            return res.status(200).json({message: "Producto eliminado correctamente"})
        } catch (error) {
            if(error instanceof ForeignKeyConstraintError || error instanceof DatabaseError && "code" in error.parent && error.parent.code === "23001") {
                return res.status(409).json({error: "No se puede eliminar el producto porque tiene registros asociados"})
            }
            console.error(error)
                return res.status(500).json({error: "Error al eliminar el producto"})
            }
        }
    