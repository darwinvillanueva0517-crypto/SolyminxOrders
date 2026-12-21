import { compareVersions, getReleaseNotesSince, getUpdateHeading } from './changelog';

test('compareVersions compares semver numbers numerically', () => {
  expect(compareVersions('1.4.6', '1.4.7')).toBeLessThan(0);
  expect(compareVersions('1.4.10', '1.4.9')).toBeGreaterThan(0);
  expect(compareVersions('v1.4.5', '1.4.5')).toBe(0);
});

test('getReleaseNotesSince returns every missed version between lastSeen and current', () => {
  const notes = getReleaseNotesSince('1.4.4', '1.4.7');
  expect(notes.map((n) => n.version)).toEqual(['1.4.7', '1.4.6', '1.4.5']);
});

test('getReleaseNotesSince returns only the latest version when one step behind', () => {
  const notes = getReleaseNotesSince('1.4.6', '1.4.7');
  expect(notes.map((n) => n.version)).toEqual(['1.4.7']);
});

test('getReleaseNotesSince returns empty array when already on current version', () => {
  expect(getReleaseNotesSince('1.4.7', '1.4.7')).toEqual([]);
});

test('getReleaseNotesSince shows full recent history when no lastSeen version is stored', () => {
  const notes = getReleaseNotesSince('', '1.4.7');
  expect(notes.length).toBeGreaterThan(5);
  expect(notes[0].version).toBe('1.4.7');
});

test('getUpdateHeading reflects single vs multi-version catchup', () => {
  expect(getUpdateHeading('1.4.4', '1.4.7', 3)).toBe("✨ What's New Since v1.4.4:");
  expect(getUpdateHeading('1.4.6', '1.4.7', 1)).toBe("✨ What's New in This Update:");
  expect(getUpdateHeading('', '1.4.7', 5)).toBe('✨ Recent Updates (up to v1.4.7):');
});
