import { Router } from "express";
import { db } from "../db.js";
import { broadcast, orderStream } from "../sse.js";
import type { Order, Product, User } from "../types.js";

const router = Router();

async function autoDeliver(id: number) {
  const orders = (await db.getData("/orders")) as Order[];
  const order = orders.find((o) => o.id === id);
  if (!order || order.status !== "shipped") return;

  order.status = "delivered";
  await db.push("/orders", orders);
  broadcast("order-status", order, order.id);
}

router.get("/", async (_req, res) => {
  const orders = (await db.getData("/orders")) as Order[];
  res.json(orders);
});

router.get("/:id/stream", async (req, res) => {
  const orders = (await db.getData("/orders")) as Order[];
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }
  orderStream(order.id, res);
});

router.get("/:id", async (req, res) => {
  const orders = (await db.getData("/orders")) as Order[];
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }
  res.json(order);
});

router.post("/", async (req, res) => {
  const { userId, productId, quantity } = (req.body ?? {}) as Order;

  if (!Number.isInteger(userId) || !Number.isInteger(productId) || !Number.isInteger(quantity) || quantity <= 0) {
    res.status(400).json({ error: "Tous les champs requis ne sont pas présents ou valides" });
    return;
  }

  const users = (await db.getData("/users")) as User[];
  if (!users.some((u) => u.id === userId)) {
    res.status(404).json({ error: "Client introuvable" });
    return;
  }

  const products = (await db.getData("/products")) as Product[];
  const product = products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: "Produit introuvable" });
    return;
  }

  if (quantity > product.stock) {
    res.status(409).json({ error: "Stock insuffisant" });
    return;
  }

  product.stock -= quantity;
  await db.push("/products", products);

  const orders = (await db.getData("/orders")) as Order[];
  const order: Order = {
    id: orders.reduce((max, o) => Math.max(max, o.id), 0) + 1,
    userId,
    productId,
    quantity,
    status: "preparing",
    createdAt: new Date().toISOString(),
  };
  await db.push("/orders[]", order);

  broadcast("order-created", order, order.id);
  broadcast("stock-updated", product);
  res.status(201).json(order);
});

router.patch("/:id/advance", async (req, res) => {
  const orders = (await db.getData("/orders")) as Order[];
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  if (order.status === "preparing") {
    order.status = "shipped";
    setTimeout(() => autoDeliver(order.id), 20000);
  } else if (order.status === "shipped") {
    order.status = "delivered";
  } else {
    res.status(409).json({ error: `Impossible d'avancer une commande ${order.status}` });
    return;
  }

  await db.push("/orders", orders);
  broadcast("order-status", order, order.id);
  res.json(order);
});

router.patch("/:id/cancel", async (req, res) => {
  const orders = (await db.getData("/orders")) as Order[];
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  if (order.status !== "preparing") {
    res.status(409).json({ error: `Impossible d'annuler une commande ${order.status}` });
    return;
  }

  const products = (await db.getData("/products")) as Product[];
  const product = products.find((p) => p.id === order.productId);
  if (product) {
    product.stock += order.quantity;
    await db.push("/products", products);
  }

  order.status = "cancelled";
  await db.push("/orders", orders);

  broadcast("order-cancelled", order, order.id);
  if (product) broadcast("stock-updated", product);
  res.json(order);
});

export default router;
