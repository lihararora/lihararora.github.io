import { syncProject } from './sync-project.mjs';

syncProject('cosmos', process.argv[2] ?? '../sanatan-cosmos', ['atlas.js', 'cosmos.js', 'labels.js', 'ui.js']);
