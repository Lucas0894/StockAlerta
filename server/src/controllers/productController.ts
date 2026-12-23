import { request, response } from "express";
import Product from "../models/Product";
import { productSchema } from "../../../shared/productSchema"

export const getProducts = async (req = request, res = response) => {
    try {
        const products = await Product.findAll();
        return res.status(200).json(products)
    }catch (error) {
        console.error(error)
        return res.status(500).json({error: "Error al obtener los productos"})
    }
}

export const createProduct = async (req= request, res= response) => {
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