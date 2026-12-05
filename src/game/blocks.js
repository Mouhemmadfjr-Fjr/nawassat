const blockDefinitions = [
  { id: 'wall', name: 'جدار', solid: true, atlas: [0, 0] },
  { id: 'floor', name: 'أرضية', solid: true, atlas: [1, 0] },
  { id: 'ceiling', name: 'سقف', solid: true, atlas: [2, 0] },
  { id: 'glass', name: 'زجاج', solid: false, transparent: true, atlas: [3, 0] },
  { id: 'trim', name: 'إطار', solid: true, atlas: [0, 1] },
  { id: 'portal', name: 'بوابة', solid: true, emissive: true, atlas: [1, 1] },
  { id: 'wood', name: 'خشب', solid: true, atlas: [2, 1] },
  { id: 'accent', name: 'زينة', solid: true, atlas: [3, 1] },
  { id: 'feature', name: 'جدار مميز', solid: true, atlas: [0, 2] },
];

export class BlockRegistry {
  #blocks = new Map();

  constructor(definitions = blockDefinitions) {
    definitions.forEach((definition) => this.register(definition));
  }

  register(definition) {
    if (!definition || !/^[a-z][a-z0-9-]*$/.test(definition.id ?? '')) {
      throw new TypeError('Block definitions require a lowercase id.');
    }
    if (!definition.name || !Array.isArray(definition.atlas) || definition.atlas.length !== 2) {
      throw new TypeError(`Block "${definition.id}" requires a name and a 2D atlas coordinate.`);
    }
    if (this.#blocks.has(definition.id)) {
      throw new Error(`Block "${definition.id}" is already registered.`);
    }
    const [column, row] = definition.atlas;
    if (![column, row].every(Number.isInteger) || column < 0 || column > 3 || row < 0 || row > 3) {
      throw new RangeError(`Block "${definition.id}" has an invalid atlas coordinate.`);
    }
    const block = Object.freeze({
      solid: true,
      transparent: false,
      emissive: false,
      ...definition,
      atlas: Object.freeze([...definition.atlas]),
    });
    this.#blocks.set(block.id, block);
    return block;
  }

  get(id) {
    const block = this.#blocks.get(id);
    if (!block) throw new RangeError(`Unknown block id: ${id}`);
    return block;
  }

  has(id) {
    return this.#blocks.has(id);
  }

  values() {
    return [...this.#blocks.values()];
  }
}

export const blocks = new BlockRegistry();
