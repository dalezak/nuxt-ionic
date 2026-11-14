import { describe, it, expect } from 'vitest';
// The real module, not a vi.mock: a mocked module throws on any export it
// doesn't define, so "unknown name → undefined" can't be tested against one.
import { home, person, star } from 'ionicons/icons';

import getIcon from '../../app/utils/get-icon.js';

describe('getIcon', () => {
  it('returns the icon value for a known name', () => {
    expect(getIcon('home')).toBe(home);
  });

  it('returns the correct icon for different names', () => {
    expect(getIcon('person')).toBe(person);
    expect(getIcon('star')).toBe(star);
  });

  it('returns empty string when name is null', () => {
    expect(getIcon(null)).toBe('');
  });

  it('returns empty string when name is undefined', () => {
    expect(getIcon(undefined)).toBe('');
  });

  it('returns undefined for an unknown icon name', () => {
    expect(getIcon('not-a-real-icon')).toBeUndefined();
  });
});
