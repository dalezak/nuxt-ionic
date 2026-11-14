import { describe, it, expect } from 'vitest';

import busyLabel from '../../app/utils/busy-label.js';

describe('busyLabel', () => {
  it('returns the label unchanged when not busy', () => {
    expect(busyLabel('Play', false)).toBe('Play');
  });

  it('appends an ellipsis when busy', () => {
    expect(busyLabel('Play', true)).toBe('Play…');
  });

  it('leaves a label that already ends in an ellipsis alone', () => {
    expect(busyLabel('Saving…', true)).toBe('Saving…');
  });

  it('passes an empty label through', () => {
    expect(busyLabel(null, true)).toBe(null);
  });
});
