// Vercel's Express adapter discovers this root entry point.
// API credentials remain server-side and are read by server/index.js at request time.
import app from './server/index.js';

export default app;
