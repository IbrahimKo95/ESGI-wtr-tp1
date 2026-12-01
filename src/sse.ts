import type { Request, Response } from "express";

const clients = new Set<Response>();
const orderClients = new Map<number, Set<Response>>();
let lastId = 0;

function open(res: Response) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders();
  res.write("retry: 5000\n\n");
}

export function stream(_req: Request, res: Response) {
  open(res);
  clients.add(res);
  res.on("close", () => clients.delete(res));
}

export function orderStream(orderId: number, res: Response) {
  open(res);
  let subscribers = orderClients.get(orderId);
  if (!subscribers) {
    subscribers = new Set<Response>();
    orderClients.set(orderId, subscribers);
  }
  subscribers.add(res);
  res.on("close", () => subscribers.delete(res));
}

export function broadcast(event: string, data: unknown, orderId?: number) {
  const msg = `id: ${++lastId}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
  if (orderId === undefined) return;
  for (const res of orderClients.get(orderId) ?? []) res.write(msg);
}
