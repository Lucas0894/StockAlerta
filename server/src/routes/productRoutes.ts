import { Router } from 'express';
import { getProducts, createProduct, getProductById, updateProduct, deleteProduct, getRestockList } from '../controllers/productController';

const router = Router();

router.get("/", getProducts);
router.get("/restock", getRestockList);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;