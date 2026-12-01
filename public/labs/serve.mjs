import { createApp } from './courses.mjs';

const app = createApp();
const server = app.listen(3000, '0.0.0.0');
process.once('SIGTERM', () => server.close());
