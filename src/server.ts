import express from "express";
import cors from "cors";
import ordersRouter from "./routes/orders.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/orders", ordersRouter);

const PORT = Number(process.env.PORT) || 3000;
export const server = app.listen(PORT, () =>
    console.log(`http://localhost:${PORT}`)
);
