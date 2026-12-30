import { createApiApp } from '../server/app.ts';

// Vercel Node.js Serverless Function entry point serving all /api/* routes.
const app = createApiApp({ strictMissingKey: false });

export default app;
