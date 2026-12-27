import Batch from "./Batch";
import Product from "./Product";
import Movement from "./Movement";

Product.hasMany(Batch, { foreignKey: "productId", onDelete: "RESTRICT" });

Batch.belongsTo(Product, { foreignKey: "productId" });

Batch.hasMany(Movement, { foreignKey: "batchId", onDelete: "RESTRICT" });

Movement.belongsTo(Batch, { foreignKey: "batchId" });

export { Product, Batch, Movement };