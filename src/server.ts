import express from "express";
import cors from "cors";
import { db } from "./db.js";
import { stream } from "./sse.js";
import ordersRouter from "./routes/orders.js";
import type { Product, User } from "./types.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/stream", stream);

app.get("/users", async (_req, res) => {
  res.json((await db.getData("/users")) as User[]);
});

app.get("/products", async (_req, res) => {
  res.json((await db.getData("/products")) as Product[]);
});

app.use("/orders", ordersRouter);

const PORT = Number(process.env.PORT) || 3000;
export const server = app.listen(PORT, () =>
    console.log(`http://localhost:${PORT}`)
);
