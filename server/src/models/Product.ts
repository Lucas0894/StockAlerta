import { DataTypes, Model } from "sequelize";
import sequelize from "../config/database";

interface ProductAttributes {
    id: number;
    name: string;
    category: string;
    minStock: number
}

type ProductCreationAttributes = Omit<ProductAttributes, "id">;

interface ProductInstance extends Model<ProductAttributes, ProductCreationAttributes>, ProductAttributes {}

const Product = sequelize.define<ProductInstance>("Product", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false
    },
    minStock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0
        }
    }
},{
    tableName: "products",
    timestamps: true
})

export default Product;