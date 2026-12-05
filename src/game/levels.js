import { validateLevels } from './level-manager.js';

const levelFiles = import.meta.glob('./levels/*.json', {
  eager: true,
  import: 'default',
});

export const gameLevels = validateLevels(Object.values(levelFiles));
