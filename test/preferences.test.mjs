import assert from 'node:assert/strict';
import test from 'node:test';
import {
  savedDay,
  savedGroup,
  savedProvider,
  savePreferences,
} from '../src/shared/utils/localStorage.ts';

function device(t, values) {
  const storage = new Map(Object.entries(values));
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  return storage;
}

test('an older DTEK 17.1 selection survives switching operators and back', (t) => {
  const storage = device(t, {
    svitlo_provider: 'dtek',
    svitlo_group: '17.1',
    svitlo_day: 'tomorrow',
  });
  assert.equal(savedProvider(), 'dtek');
  assert.equal(savedDay(), 'tomorrow');
  assert.equal(savedGroup('dtek'), '17.1');
  assert.equal(savedGroup('tsek'), null);
  savePreferences('tsek', '5.2', 'today');
  assert.equal(savedGroup('dtek'), '17.1');
  assert.equal(savedGroup('tsek'), '5.2');
  savePreferences('dtek', '18.1', 'tomorrow');
  assert.equal(storage.get('svitlo_group'), '18.1');
  assert.equal(savedGroup('tsek'), '5.2');
});

test('new installations and corrupt values have no implicit group from another operator', (t) => {
  device(t, {
    svitlo_provider: 'other',
    svitlo_group: 'bad',
    svitlo_day: 'bad',
  });
  assert.equal(savedProvider(), null);
  assert.equal(savedDay(), null);
  assert.equal(savedGroup('tsek'), null);
  assert.equal(savedGroup('dtek'), null);
});

test('disabled storage does not prevent using URL selections', (t) => {
  device(t, {});
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('Storage blocked');
    },
  });
  assert.equal(savedProvider(), null);
  assert.equal(savedGroup('dtek'), null);
  assert.doesNotThrow(() => savePreferences('dtek', '17.1', 'today'));
});
