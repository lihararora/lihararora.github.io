import { syncProject } from './sync-project.mjs';

syncProject('shakti', process.argv[2] ?? '../shakti', ['yantra-view.js']);
