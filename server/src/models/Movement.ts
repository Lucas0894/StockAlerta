import { DataTypes, Model  } from "sequelize";
import sequelize from "../config/database";

interface MovementAttributes {
    id: number;
    batchId: number;
    type: "IN" | "OUT";
    quantity: number;
    createdAt: Date
}
 

type MovementCreationAttributes = Omit<MovementAttributes, "id" | "createdAt">;

interface MovementInstance extends Model<MovementAttributes, MovementCreationAttributes>, MovementAttributes {}

const Movement = sequelize.define<MovementInstance>("Movement", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    batchId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    type: {
        type: DataTypes.ENUM("IN", "OUT"),
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1
        }
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    tableName: "movements",
    timestamps: true
})

export default Movement;
