import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import app from '../server/index.js';

const port = Number(process.env.PORT || 3000);
const root = fileURLToPath(new URL('../', import.meta.url));
const httpServer = createServer(app);

const vite = await createViteServer({
  root,
  appType: 'custom',
  server: {
    middlewareMode: true,
    // Share Express's listening server with Vite so HMR upgrades work.
    hmr: { server: httpServer },
  },
});

app.use(vite.middlewares);
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  try {
    let html = await readFile(path.join(root, 'index.html'), 'utf8');
    html = await vite.transformIndexHtml(req.originalUrl, html);
    return res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
  } catch (error) {
    vite.ssrFixStacktrace(error);
    return next(error);
  }
});

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Atlas & Elsewhere development server listening on :${port}`);
});
