import { ZEN_TYPES, ZEN_TYPES_MAP, DEFAULT_ZEN_TYPE } from '../../constants/zenTypes';

describe('ZEN_TYPES', () => {
  it('has at least one type', () => {
    expect(ZEN_TYPES.length).toBeGreaterThan(0);
  });

  it('every ZenType has required fields', () => {
    ZEN_TYPES.forEach((z) => {
      expect(z).toHaveProperty('id');
      expect(z).toHaveProperty('label');
      expect(z).toHaveProperty('emoji');
      expect(z).toHaveProperty('color');
      expect(typeof z.id).toBe('string');
      expect(typeof z.label).toBe('string');
      expect(typeof z.emoji).toBe('string');
      expect(typeof z.color).toBe('string');
    });
  });

  it('all IDs are unique', () => {
    const ids = ZEN_TYPES.map((z) => z.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

describe('ZEN_TYPES_MAP', () => {
  it('has an entry for every ZenType', () => {
    ZEN_TYPES.forEach((z) => {
      expect(ZEN_TYPES_MAP).toHaveProperty(z.id);
      expect(ZEN_TYPES_MAP[z.id]).toEqual(z);
    });
  });
});

describe('DEFAULT_ZEN_TYPE', () => {
  it('is the first entry in ZEN_TYPES', () => {
    expect(DEFAULT_ZEN_TYPE).toEqual(ZEN_TYPES[0]);
  });
});
