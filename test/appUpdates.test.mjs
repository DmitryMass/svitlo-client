import assert from 'node:assert/strict';
import test from 'node:test';
import { startAppUpdates } from '../src/shared/appUpdates.ts';

const fire = (target, name) => target.dispatchEvent(new Event(name));
const worker = (state = 'activated') =>
  Object.assign(new EventTarget(), { state });

function setup(controller = worker()) {
  const calls = { register: 0, update: 0, reload: 0 };
  const registration = { update: async () => calls.update++ };
  const workers = Object.assign(new EventTarget(), {
    controller,
    async register() {
      calls.register++;
      return registration;
    },
  });
  const page = Object.assign(new EventTarget(), {
    navigator: { onLine: true, serviceWorker: workers },
    document: Object.assign(new EventTarget(), {
      hidden: false,
      querySelector: () => null,
    }),
    location: { reload: () => calls.reload++ },
    setInterval() {},
  });
  startAppUpdates(page);
  return { calls, page, workers, registration };
}

test('first claim, normal focus and an unchanged worker never reload the page', async () => {
  const { calls, page, workers } = setup(null);
  await Promise.resolve();
  workers.controller = worker();
  fire(workers, 'controllerchange');
  fire(page, 'focus');
  fire(page, 'pageshow');
  assert.deepEqual(calls, { register: 1, update: 0, reload: 0 });
});

test('a new release waits for activation and the address dialog, then reloads once', () => {
  const { calls, page, workers } = setup();
  workers.controller = worker('activating');
  fire(workers, 'controllerchange');
  assert.equal(calls.reload, 0);
  page.document.querySelector = () => ({ open: true });
  workers.controller.state = 'activated';
  fire(workers.controller, 'statechange');
  assert.equal(calls.reload, 0);
  page.document.querySelector = () => null;
  fire(page.document, 'close');
  fire(page, 'focus');
  fire(workers, 'controllerchange');
  assert.equal(calls.reload, 1);
});

test('resume coalesces checks and recovers from a failed update without losing the page', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1 });
  const { page, registration, calls } = setup();
  await Promise.resolve();
  t.mock.timers.tick(61_000);
  page.document.hidden = true;
  fire(page.document, 'visibilitychange');
  page.document.hidden = false;
  page.navigator.onLine = false;
  fire(page, 'focus');
  assert.equal(calls.update, 0);
  page.navigator.onLine = true;
  registration.update = async () => {
    if (++calls.update === 1) throw new Error('Network down');
  };
  fire(page, 'online');
  fire(page, 'focus');
  await Promise.resolve();
  assert.equal(calls.update, 1);
  fire(page.document, 'visibilitychange');
  await Promise.resolve();
  fire(page, 'pageshow');
  assert.deepEqual(calls, { register: 1, update: 2, reload: 0 });
});
