#!/usr/bin/env node

import { App } from '../src/app.js';

const app = new App();
app.run().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
