import type { Plugin } from 'vite';

// Runs the Vercel functions in api/ during local development.
export const devApi = (): Plugin => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
      const route = url.pathname.match(/^\/api\/((?:book\/(?:checkout|confirm|download|webhook))|(?:admin\/(?:session|orders|stats))|track)$/);
      if (!route) return next();
      try {
        const module = await server.ssrLoadModule(`/api/${route[1]}.ts`);
        const handler = module[req.method ?? 'GET'];
        if (!handler) return res.writeHead(405).end();
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const response: Response = await handler(
          new Request(url, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          }),
        );
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch (error) {
        server.config.logger.error(String(error));
        res.writeHead(500).end();
      }
    });
  },
});
