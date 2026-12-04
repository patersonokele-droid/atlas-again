
import express from 'express';
import serverApp from './server/index.js';

const app = express();

// Mount the existing Express backend and all its API routes.
app.use(serverApp);

export default app;
