import type { Request, Response } from "express";

const clients = new Set<Response>();
let lastId = 0;

export function stream(_req: Request, res: Response) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders();
  res.write("retry: 5000\n\n");
  clients.add(res);
  res.on("close", () => clients.delete(res));
}

export function broadcast(event: string, data: unknown) {
  const msg = `id: ${++lastId}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}
