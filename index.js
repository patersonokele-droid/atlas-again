
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import serverApp from './server/index.js';

const app = express();

const root = path.dirname(fileURLToPath(import.meta.url));

// Explicitly serve the React homepage.
app.get('/', (_req, res, next) => {
  res.sendFile(path.join(root, 'public', 'index.html'), (error) => {
    if (error) next(error);
  });
});

// Keep all existing Express API routes.
app.use(serverApp);

export default app;
