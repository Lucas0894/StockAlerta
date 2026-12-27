import express from "express";
import cors from "cors";
import sequelize from "./config/database";
import "./models"
import productRoutes from "./routes/productRoutes";
import movementRoutes from "./routes/movementRoutes"

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/products", productRoutes);
app.use("/movements", movementRoutes);

app.get("/", (req, res) => {
    res.status(200).json({ message: "Servidor corriendo correctamente" })
})

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log("Conexion a la base de datos establecida correctamente");

        await sequelize.sync();
        console.log("Tablas sincronizadas correctamente");

        app.listen(PORT, () => {
            console.log(`Servidor corriendo en el puerto ${PORT}`)
        })
    } catch (error) {
        console.error("Error al iniciar el servidor: ", error)
    }
}

startServer();