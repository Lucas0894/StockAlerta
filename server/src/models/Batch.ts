import { DataTypes, Model  } from "sequelize";
import sequelize from "../config/database";

interface BatchAttributes {
    id: number;
    productId: number;
    quantity: number;
    expirationDate: string | null;
}

type BatchCreationAttributes = Omit<BatchAttributes, "id">;

export interface BatchInstance extends Model<BatchAttributes, BatchCreationAttributes>, BatchAttributes {}

const Batch = sequelize.define<BatchInstance>("Batch", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0
        }    
    },
    expirationDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    }
}, {
    tableName: "batches",
    timestamps: false
})

export default Batch;