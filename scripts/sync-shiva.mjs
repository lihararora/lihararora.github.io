import { syncProject } from './sync-project.mjs';

syncProject('shiva', process.argv[2] ?? '../shiva', ['star.js']);
