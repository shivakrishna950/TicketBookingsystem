import { positiveInt } from '../src/config/env';

describe('positiveInt', () => {
  it('reads a whole number above zero', () => {
    expect(positiveInt('7', 5)).toBe(7);
  });

  it('falls back to the default when missing or invalid', () => {
    expect(positiveInt(undefined, 5)).toBe(5);
    expect(positiveInt('', 5)).toBe(5);
    expect(positiveInt('0', 5)).toBe(5);
    expect(positiveInt('-3', 5)).toBe(5);
    expect(positiveInt('2.5', 5)).toBe(5);
    expect(positiveInt('lots', 5)).toBe(5);
  });
});
