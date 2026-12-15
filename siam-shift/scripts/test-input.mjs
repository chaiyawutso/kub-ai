import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../worker/' + name + '.js', import.meta.url), 'utf8');
const raw = ['rules', 'content', 'world', 'app'].map(read).join('\n').split("document.addEventListener('click'")[0];

// Keep real keyboard and pointer handlers. Only the DOM and clock are simulated.
function target() {
  const handlers = new Map();
  return {
    addEventListener(type, fn) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(fn);
    },
    fire(type, props = {}) {
      const event = { type, target: this, defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; }, ...props };
      for (const fn of handlers.get(type) || []) fn(event);
      return event;
    }
  };
}

function world(mobile = false) {
  let ms = 0;
  const clock = { now: () => ms };
  const window = target(), document = target();
  const city = Object.assign(target(), {
    clientWidth: mobile ? 390 : 1440, clientHeight: mobile ? 844 : 900,
    style: {}, getContext: () => ({ setTransform() {} }),
    setPointerCapture() {}, releasePointerCapture() {}
  });
  const modal = { open: false };
  document.querySelector = sel => sel === '#city' ? city : sel === '#modal' ? modal : {
    getContext: () => ({}), classList: { contains: () => false }, addEventListener() {}
  };
  const game = runInNewContext(raw + `
    layout();
    ({
      step(seconds) {
        const p = manualStep(seconds);
        if (p) hero = p;
        return p && {...p};
      },
      setAuto(on) { active = on ? { ...quote(selected, modes), start: Date.now() } : null },
      get route() { return freeWalk },
      get cameraX() { return cx },
      zoneForX
    })`, {
    window, document, location: { protocol: 'file:' },
    Date: clock, performance: clock, devicePixelRatio: 1
  });
  return {
    game, modal, window, document,
    key: (key, down = true) => document.fire(down ? 'keydown' : 'keyup', { key, code: key }),
    touch: (phase, clientX, clientY, pointerId = 1) => city.fire('pointer' + phase, {
      pointerId, pointerType: 'touch', button: 0, clientX, clientY, isPrimary: pointerId === 1
    }),
    step() { ms += 40; return game.step(0.04); }
  };
}

function stopped(before, after, reason) {
  assert.equal(after.x, before.x, reason);
  assert.equal(after.y, before.y, reason);
  assert.equal(after.walk, false, reason);
}

{
  const { game, key, step, window } = world();
  assert.equal(step(), null);
  assert.equal(key('ArrowRight').defaultPrevented, true, 'Arrow input should not scroll the page');
  const right = step();
  assert.ok(right.walk && right.face === 1 && right.x > 731 && right.y === 533);
  key('ArrowUp');
  const diagonal = step();
  assert.ok(diagonal.x > right.x && diagonal.y < right.y);
  assert.ok(Math.hypot(diagonal.x - right.x, diagonal.y - right.y) <= right.x - 731 + 1e-6,
    'Diagonal movement should not give a speed boost');
  key('ArrowRight', false);
  const up = step();
  assert.ok(up.y < diagonal.y && up.x === diagonal.x, 'Keep the other held direction after one key is released');
  key('ArrowUp', false);
  stopped(up, step(), 'Release all keys');
  key('ArrowLeft');
  const left = step();
  assert.ok(left.face === -1 && left.x < up.x);
  window.fire('blur');
  stopped(left, step(), 'Window lost focus');
  assert.equal(game.route, null);
}

{
  const { key, step, document } = world();
  key('ArrowRight');
  key('ArrowRight', false);
  const tap = step();
  assert.ok(tap.x > 731, 'A short key press between frames still moves');
  stopped(tap, step(), 'A short press only advances once');
  key('ArrowLeft');
  document.hidden = true;
  document.fire('visibilitychange');
  document.hidden = false;
  stopped(tap, step(), 'Changing tabs clears held keys');
}

{
  const { game, key, step, modal } = world();
  modal.open = true;
  key('ArrowDown');
  assert.equal(step(), null, 'Do not move while a dialog is open');
  modal.open = false;
  assert.equal(step(), null, 'Dialog input must not leak into the game');
  game.setAuto(true);
  key('ArrowLeft');
  assert.equal(step(), null, 'Do not steer an automatic run');
  game.setAuto(false);
  assert.equal(step(), null, 'Blocked keys must not remain held');
  key('ArrowDown');
  assert.ok(step().y > 533, 'Controls work again after the run');
}

{
  const { game, touch, step } = world(true);
  touch('down', 90, 440);
  assert.equal(step(), null, 'Touch alone should not walk');
  touch('move', 160, 440);
  const east = step();
  assert.ok(east.walk && east.x > 731 && east.face === 1);
  touch('move', 90, 370);
  const north = step();
  assert.ok(north.walk && north.y < east.y, 'Steer without lifting the finger');
  touch('up', 90, 370);
  stopped(north, step(), 'Finger lifted');
  assert.equal(game.route, null, 'A drag must not trigger tap-to-walk');
  touch('down', 170, 415);
  touch('move', 80, 415);
  const west = step();
  assert.ok(west.walk && west.x < north.x && west.face === -1);
  touch('cancel', 80, 415);
  stopped(west, step(), 'Canceled touch');
  assert.equal(game.route, null);
}

{
  const { game, touch, key, step } = world(true);
  touch('down', 90, 440);
  touch('move', 92, 443);
  assert.equal(step(), null, 'Small finger movements should not start walking');
  touch('up', 92, 443);
  assert.ok(game.route, 'A tap selects a walking destination');
  key('ArrowRight');
  assert.ok(step().walk);
  assert.equal(game.route, null, 'Manual input overrides tap-to-walk');
}

for (const auto of [false, true]) {
  const { game, touch, step } = world(true);
  game.setAuto(auto);
  const before = game.cameraX;
  touch('down', 90, 440);
  if (!auto) touch('down', 160, 440, 2);
  touch('move', 150, 440);
  assert.notEqual(game.cameraX, before, auto ? 'Pan while running' : 'Two-finger camera pan');
  assert.equal(step(), null, 'Panning must not move the player');
  touch('up', 150, 440);
  if (!auto) touch('up', 160, 440, 2);
  assert.equal(game.route, null, 'Panning must not trigger tap-to-walk');
}

for (const [keyName, destination] of [['ArrowRight', 4], ['ArrowLeft', 0]]) {
  const { game, key, step } = world();
  const zones = new Set([2]);
  key(keyName);
  for (let i = 0; i < 1000; i++) {
    const p = step();
    assert.ok(p.x >= -3072 && p.x <= 4608 && p.y >= 0 && p.y <= 1024, 'Stay inside the map');
    zones.add(game.zoneForX(p.x));
  }
  assert.ok(zones.has(destination) && zones.size === 3, 'Walk across two district bridges using ' + keyName);
}
console.log('PASS: arrows, diagonal, quick taps, release, blur, tab switch, dialog and auto guards, touch steering, cancel, camera pan and all five districts.');
