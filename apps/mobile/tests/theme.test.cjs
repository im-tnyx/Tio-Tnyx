const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const originalLoad = Module._load;
let os = 'light';
const osListeners = new Set();
let transparencyListener;
let stored = null;
let failSave = false;
let failRead = false;
let readOverride;
let saveOverride;
let storageWrites = 0;
let fontFailures = false;
let fontHang = false;
let fontCalls = 0;
let nativeGlass = false;
const storage = {
  getItem: async () => {
    if (failRead) throw Error('read');
    return readOverride ? readOverride() : stored;
  },
  setItem: async (_key, value) => {
    storageWrites++;
    if (saveOverride) return saveOverride(_key, value);
    if (failSave) throw Error('disk');
    stored = value;
  },
};
Module._load = function (name, parent, main) {
  if (name.endsWith('.ttf')) return 1;
  if (name === 'react-native')
    return {
      Text: 'Text',
      View: 'View',
      ScrollView: 'ScrollView',
      Pressable: 'Pressable',
      ActivityIndicator: 'ActivityIndicator',
      Platform: { OS: 'ios' },
      useColorScheme: () =>
        React.useSyncExternalStore(
          (cb) => {
            osListeners.add(cb);
            return () => osListeners.delete(cb);
          },
          () => os,
        ),
      AccessibilityInfo: {
        isReduceTransparencyEnabled: async () => false,
        addEventListener: (_event, listener) => {
          transparencyListener = listener;
          return { remove() {} };
        },
      },
    };
  if (name === '@react-native-async-storage/async-storage') return storage;
  if (name === 'expo-font')
    return {
      loadAsync: async () => {
        fontCalls++;
        if (fontHang) return new Promise(() => {});
        if (fontFailures) throw Error('font');
      },
    };
  if (name === 'expo-glass-effect')
    return {
      GlassView: 'GlassView',
      isGlassEffectAPIAvailable: () => nativeGlass,
      isLiquidGlassAvailable: () => nativeGlass,
    };
  if (name === 'react-native-safe-area-context')
    return {
      SafeAreaProvider: 'SafeAreaProvider',
      SafeAreaView: 'SafeAreaView',
    };
  if (name === 'expo-router') return { Slot: 'Slot' };
  if (name === 'expo-status-bar') return { StatusBar: 'StatusBar' };
  return originalLoad(name, parent, main);
};
for (const extension of ['.ts', '.tsx'])
  require.extensions[extension] = (module, filename) =>
    module._compile(
      ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
      }).outputText,
      filename,
    );
const model = require('../src/theme/model.ts');
const { PreferenceStore, bounded } = require('../src/theme/preferences.ts');
const { ThemeProvider, useTheme } = require('../src/theme/ThemeProvider.tsx');
const UI = require('../src/components/ui/index.tsx');
function contrast(a, b) {
  const luminance = (c) => {
    const rgb = c
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test('mode resolution and malformed/versioned preference recovery', () => {
  assert.equal(model.resolveMode('system', 'dark'), 'dark');
  assert.equal(model.resolveMode('system', null), 'light');
  assert.equal(model.resolveMode('light', 'dark'), 'light');
  for (const bad of [
    null,
    'null',
    '[]',
    '{',
    '{}',
    '{"version":2,"font":"inter"}',
  ])
    assert.deepEqual(model.parsePreferences(bad), model.defaults);
  assert.deepEqual(
    model.parsePreferences('{"version":1,"mode":"dark","font":"bad"}'),
    { ...model.defaults, mode: 'dark' },
  );
});
test('all accent pairs preserve neutral roles and measured contrast', () => {
  for (const mode of ['light', 'dark'])
    for (const accent of model.accents) {
      const c = model.semantic(mode, accent),
        base = model.semantic(mode, 'neutral');
      for (const key of [
        'canvas',
        'surface',
        'surfaceRaised',
        'surfaceBorder',
        'textPrimary',
        'textSecondary',
        'textMuted',
      ])
        assert.equal(c[key], base[key]);
      for (const background of ['canvas', 'surface', 'surfaceRaised'])
        for (const text of ['textPrimary', 'textSecondary', 'textMuted'])
          assert.ok(
            contrast(c[text], c[background]) >= 4.5,
            `${mode} ${background} ${text}`,
          );
      assert.ok(contrast(c.onAccent, c.accent) >= 4.5);
      assert.ok(contrast(c.actionForeground, c.actionPrimary) >= 4.5);
      for (const surface of ['canvas', 'surface', 'surfaceRaised']) {
        assert.ok(contrast(c.surfaceBorder, c[surface]) >= 3);
        assert.ok(contrast(c.focusRing, c[surface]) >= 3);
      }
    }
});
test('Owner accent palette preserves Light, Neutral and neutral primary action contracts', () => {
  const expected = {
    neutral: ['#171717', '#F5F5F5'],
    green: ['#166534', '#22C55E'],
    blue: ['#1D4ED8', '#3979FF'],
    violet: ['#6D28D9', '#A855F7'],
    teal: ['#115E59', '#14B8A6'],
    red: ['#B91C1C', '#FF3838'],
  };
  for (const accent of model.accents) {
    const light = model.semantic('light', accent);
    const dark = model.semantic('dark', accent);
    assert.equal(light.accent, expected[accent][0]);
    assert.equal(dark.accent, expected[accent][1]);
    assert.equal(light.onAccent, '#FFFFFF');
    assert.equal(dark.onAccent, '#090909');
    assert.equal(light.actionPrimary, '#171717');
    assert.equal(dark.actionPrimary, '#F5F5F5');
    assert.equal(light.actionForeground, '#FFFFFF');
    assert.equal(dark.actionForeground, '#090909');
    assert.equal(
      model.componentTokens(dark).button.background,
      expected[accent][1],
    );
    assert.equal(model.componentTokens(dark).button.foreground, '#090909');
  }
});
test('actual shared Button keeps enabled state contrast and distinct press/focus cues across modes and accents', async () => {
  const previousStored = stored;
  try {
    for (const mode of ['light', 'dark'])
      for (const accent of model.accents) {
        stored = JSON.stringify({
          version: 1,
          ...model.defaults,
          mode,
          accent,
        });
        const colors = model.semantic(mode, accent);
        let tree;
        const controls = [];
        for (const selected of [undefined, true, false])
          for (const state of ['enabled', 'disabled', 'loading'])
            controls.push({ selected, state, title: `${selected}/${state}` });
        try {
          await act(async () => {
            tree = create(
              React.createElement(
                ThemeProvider,
                null,
                ...controls.map(({ selected, state, title }) =>
                  React.createElement(UI.Button, {
                    key: title,
                    title,
                    selected,
                    disabled: state === 'disabled',
                    loading: state === 'loading',
                    onPress() {},
                  }),
                ),
              ),
            );
          });
          for (const { selected, state, title } of controls) {
            const get = () =>
              tree.root
                .findAllByType('Pressable')
                .find((node) => node.props.accessibilityLabel === title);
            let node = get();
            const blocked = state !== 'enabled';
            assert.equal(node.props.accessibilityRole, 'button');
            assert.deepEqual(node.props.accessibilityState, {
              disabled: blocked,
              busy: state === 'loading',
              selected,
            });
            assert.equal(node.props.disabled, blocked);
            const plain = node.props.style({ pressed: false });
            const expectedForeground =
              selected === false ? colors.textPrimary : colors.onAccent;
            assert.equal(
              plain.backgroundColor,
              selected === false ? colors.surface : colors.accent,
            );
            if (state === 'loading') {
              assert.equal(
                node.findByType('ActivityIndicator').props.color,
                expectedForeground,
              );
              assert.equal(node.findAllByType('Text').length, 0);
            } else {
              const label = node.findByType('Text');
              const labelStyle = Object.assign(
                {},
                ...label.props.style.flat(Infinity).filter(Boolean),
              );
              assert.equal(labelStyle.color, expectedForeground);
            }
            if (!blocked) assert.equal(plain.borderWidth, selected ? 2 : 1);
            for (const focused of [false, true]) {
              await act(async () =>
                focused ? get().props.onFocus() : get().props.onBlur(),
              );
              node = get();
              const resting = node.props.style({ pressed: false });
              const pressed = node.props.style({ pressed: true });
              if (blocked) {
                assert.equal(resting.opacity, 0.55);
                assert.deepEqual(pressed, resting);
              } else {
                for (const styling of [resting, pressed]) {
                  assert.equal(styling.opacity, 1);
                  assert.ok(
                    contrast(expectedForeground, styling.backgroundColor) >=
                      4.5,
                    `${mode}/${accent}/${title}/text`,
                  );
                  assert.ok(styling.minHeight >= 48);
                }
                assert.equal(pressed.backgroundColor, resting.backgroundColor);
                assert.equal(pressed.borderColor, expectedForeground);
                assert.ok(
                  contrast(pressed.borderColor, pressed.backgroundColor) >= 3,
                );
                assert.ok(pressed.borderWidth > resting.borderWidth);
                assert.equal(pressed.borderWidth, focused ? 5 : 4);
                assert.equal(
                  pressed.padding + pressed.borderWidth,
                  resting.padding + resting.borderWidth,
                );
                if (focused) {
                  assert.equal(resting.borderWidth, 3);
                  assert.ok(
                    contrast(resting.borderColor, resting.backgroundColor) >= 3,
                  );
                }
              }
            }
          }
        } finally {
          if (tree) await act(async () => tree.unmount());
        }
      }
  } finally {
    stored = previousStored;
  }
});
test('hydration, serialized rapid updates, reopen, save failure and retry', async () => {
  let value = '{"version":1,"mode":"dark"}';
  let fail = false;
  const writes = [];
  const adapter = {
    getItem: async () => value,
    setItem: async (_k, v) => {
      writes.push(v);
      if (fail) throw Error('disk');
      value = v;
    },
  };
  const s = new PreferenceStore(adapter);
  s.update({ accent: 'red' });
  assert.equal(s.getSnapshot().preferences.accent, 'neutral');
  await s.hydrate();
  s.update({ accent: 'blue' });
  s.update({ font: 'inter' });
  await new Promise((r) => setImmediate(r));
  assert.equal(JSON.parse(value).font, 'inter');
  assert.equal(JSON.parse(value).accent, 'blue');
  fail = true;
  s.update({ surface: 'glass' });
  await new Promise((r) => setImmediate(r));
  assert.ok(s.getSnapshot().error);
  assert.equal(s.getSnapshot().preferences.surface, 'glass');
  fail = false;
  s.retrySave();
  await new Promise((r) => setImmediate(r));
  assert.equal(s.getSnapshot().error, '');
  const next = new PreferenceStore(adapter);
  await next.hydrate();
  assert.equal(next.getSnapshot().preferences.surface, 'glass');
  s.reset();
  await new Promise((r) => setImmediate(r));
  assert.deepEqual(s.getSnapshot().preferences, model.defaults);
  assert.ok(writes.length >= 4);
});
test('storage read failure and bounded operations return readable fallback', async () => {
  const s = new PreferenceStore({
    getItem: async () => {
      throw Error('disk');
    },
    setItem: async () => {},
  });
  await s.hydrate();
  assert.equal(s.getSnapshot().hydrated, true);
  assert.ok(s.getSnapshot().error);
  await assert.rejects(bounded(new Promise(() => {}), 5));
});
test('surface selection denies unknown capability and reduced transparency', () => {
  assert.equal(model.resolveSurface('glass', true, false), 'glass');
  for (const [available, reduced] of [
    [false, false],
    [true, true],
    [false, true],
  ])
    assert.equal(model.resolveSurface('glass', available, reduced), 'solid');
  assert.equal(model.resolveSurface('solid', true, false), 'solid');
});
test('real provider responds to OS, preferences, font failures, retry and accessibility; shared components expose state', async () => {
  let t;
  function Probe() {
    t = useTheme();
    return React.createElement(
      UI.Card,
      null,
      React.createElement(UI.Button, {
        title: 'Sample',
        onPress() {},
        loading: true,
      }),
      React.createElement(UI.Button, {
        title: 'Choice',
        onPress() {},
        selected: true,
        disabled: true,
      }),
      React.createElement(UI.Button, {
        title: 'Unselected loading',
        onPress() {},
        loading: true,
        selected: false,
      }),
      React.createElement(UI.AppText, null, 'Text'),
    );
  }
  let tree;
  await act(async () => {
    tree = create(
      React.createElement(ThemeProvider, null, React.createElement(Probe)),
    );
  });
  assert.equal(t.hydrated, true);
  assert.equal(t.mode, 'light');
  await act(async () => {
    os = 'dark';
    osListeners.forEach((f) => f());
  });
  assert.equal(t.mode, 'dark');
  await act(async () => t.update({ mode: 'light', accent: 'violet' }));
  assert.equal(t.mode, 'light');
  await act(async () => t.update({ font: 'inter' }));
  assert.equal(t.fontStatus, 'ready');
  assert.equal(t.fontReady, true);
  fontFailures = true;
  await act(async () => t.update({ font: 'nunito' }));
  assert.equal(t.fontStatus, 'error');
  assert.equal(t.fontReady, false);
  fontFailures = false;
  await act(async () => t.retryFont());
  assert.equal(t.fontStatus, 'ready');
  await act(async () => t.update({ font: 'system' }));
  assert.equal(t.fontReady, true);
  nativeGlass = true;
  await act(async () => t.update({ surface: 'glass' }));
  assert.equal(t.material, 'glass');
  await act(async () => transparencyListener(true));
  assert.equal(t.material, 'solid');
  const buttons = tree.root.findAllByType('Pressable');
  await act(async () => buttons[1].props.onFocus());
  const focusedStyle = buttons[1].props.style({ pressed: false });
  assert.equal(focusedStyle.borderWidth, 3);
  assert.ok(
    contrast(focusedStyle.borderColor, focusedStyle.backgroundColor) >= 3,
  );
  await act(async () => buttons[1].props.onBlur());
  const spinners = tree.root.findAllByType('ActivityIndicator');
  assert.equal(spinners[1].props.color, t.colors.textPrimary);
  await act(async () => buttons[2].props.onFocus());
  const unfilledFocus = buttons[2].props.style({ pressed: false });
  assert.ok(
    contrast(unfilledFocus.borderColor, unfilledFocus.backgroundColor) >= 3,
  );
  assert.equal(buttons[0].props.disabled, true);
  assert.equal(buttons[0].props.accessibilityState.busy, true);
  assert.equal(buttons[1].props.accessibilityState.selected, true);
  assert.equal(buttons[1].props.accessibilityRole, 'button');
  failSave = true;
  await act(async () => t.update({ accent: 'red' }));
  assert.ok(t.error);
  failSave = false;
  await act(async () => t.retrySave());
  assert.equal(t.error, '');
  await act(async () => tree.unmount());
});
test('release root excludes provider, settings and router; cannot bypass via preference', () => {
  globalThis.__DEV__ = false;
  const Root = require('../src/app/_layout.tsx').default;
  const node = Root();
  const child = node.props.children;
  assert.equal(child.type, 'View');
  assert.ok(JSON.stringify(child).includes('not a production application'));
  assert.ok(!JSON.stringify(child).includes('Slot'));
  globalThis.__DEV__ = true;
  assert.equal(Root().props.children.type, ThemeProvider);
});

test('font timeout releases retry and caches success; platform family recovery', async () => {
  delete require.cache[require.resolve('../src/theme/fonts.ts')];
  const fontModule = require('../src/theme/fonts.ts');
  const realTimer = globalThis.setTimeout;
  globalThis.setTimeout = (fn, ms, ...args) =>
    realTimer(fn, ms === 5000 ? 5 : ms, ...args);
  try {
    fontHang = true;
    fontCalls = 0;
    await assert.rejects(fontModule.loadSelectedFont('inter'));
    fontHang = false;
    await fontModule.loadSelectedFont('inter');
    await fontModule.loadSelectedFont('inter');
    assert.equal(fontCalls, 2);
    assert.equal(fontModule.fontFamily('inter', false, true, 'ios'), 'System');
    assert.equal(
      fontModule.fontFamily('nunito', false, false, 'android'),
      undefined,
    );
    assert.equal(
      fontModule.fontFamily('nunito', true, true, 'ios'),
      'TnyxNunitoSemibold',
    );
  } finally {
    globalThis.setTimeout = realTimer;
    fontHang = false;
  }
});
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));
const encoded = (patch = {}) =>
  JSON.stringify({ version: 1, ...model.defaults, ...patch });

test('read timeout and late initial result cannot persist defaults or replace newer intent', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const oldRead = deferred();
  const retry = deferred();
  let reads = 0;
  const writes = [];
  const s = new PreferenceStore({
    getItem: () => (++reads === 1 ? oldRead.promise : retry.promise),
    setItem: async (_key, value) => writes.push(value),
  });
  const initial = s.hydrate();
  t.mock.timers.tick(3000);
  await initial;
  assert.equal(s.getSnapshot().readStatus, 'error');
  assert.equal(s.getSnapshot().saved, false);
  assert.equal(s.getSnapshot().saveError, '');
  s.retrySave();
  s.update({ accent: 'red' });
  assert.equal(s.getSnapshot().preferences.accent, 'red');
  assert.equal(s.getSnapshot().pendingChanges, true);
  assert.equal(writes.length, 0);
  const recovering = s.retryRead();
  oldRead.resolve(encoded({ mode: 'light', accent: 'blue' }));
  await flush();
  assert.equal(s.getSnapshot().readStatus, 'reading');
  assert.equal(s.getSnapshot().preferences.accent, 'red');
  retry.resolve(encoded({ mode: 'dark', font: 'inter' }));
  await recovering;
  assert.equal(s.getSnapshot().preferences.mode, 'dark');
  assert.equal(s.getSnapshot().preferences.accent, 'red');
  assert.equal(s.getSnapshot().preferences.font, 'inter');
  assert.equal(writes.length, 0);
});

test('initial read rejection and coalesced read retry preserve saved preferences with zero writes', async () => {
  const original = encoded({ mode: 'dark', accent: 'violet', font: 'inter' });
  let disk = original,
    reads = 0,
    writes = 0;
  const retry = deferred();
  const s = new PreferenceStore({
    getItem: () =>
      ++reads === 1 ? Promise.reject(Error('read')) : retry.promise,
    setItem: async (_key, value) => {
      writes++;
      disk = value;
    },
  });
  await s.hydrate();
  assert.equal(s.getSnapshot().readStatus, 'error');
  assert.ok(s.getSnapshot().readError);
  assert.equal(s.getSnapshot().saveError, '');
  s.retrySave();
  await flush();
  assert.equal(writes, 0);
  const first = s.retryRead();
  const same = s.retryRead();
  assert.equal(first, same);
  retry.resolve(original);
  await first;
  s.retrySave();
  await flush();
  assert.equal(reads, 2);
  assert.equal(writes, 0);
  assert.equal(disk, original);
  assert.deepEqual(
    s.getSnapshot().preferences,
    model.parsePreferences(original),
  );
  assert.equal(s.getSnapshot().pendingChanges, false);
  assert.equal(s.getSnapshot().saved, false);
  assert.equal(s.getSnapshot().readStatus, 'ready');
  assert.equal(s.getSnapshot().error, '');
});

test('recovery merges only deliberate fields, including explicit defaults, and requires explicit save', async () => {
  const original = encoded({
    mode: 'dark',
    accent: 'violet',
    font: 'inter',
    surface: 'glass',
  });
  let disk = original,
    reads = 0;
  const writes = [];
  const recovery = deferred();
  const s = new PreferenceStore({
    getItem: () =>
      ++reads === 1 ? Promise.reject(Error('read')) : recovery.promise,
    setItem: async (_key, value) => {
      writes.push(value);
      disk = value;
    },
  });
  await s.hydrate();
  s.update({ accent: 'blue' });
  const reading = s.retryRead();
  s.update({ font: 'system' });
  s.update({ accent: 'red' });
  s.retrySave();
  assert.equal(writes.length, 0);
  assert.equal(s.getSnapshot().preferences.accent, 'red');
  recovery.resolve(original);
  await reading;
  assert.deepEqual(s.getSnapshot().preferences, {
    mode: 'dark',
    accent: 'red',
    font: 'system',
    surface: 'glass',
  });
  assert.equal(s.getSnapshot().pendingChanges, true);
  assert.equal(s.getSnapshot().saved, false);
  assert.equal(disk, original);
  assert.equal(writes.length, 0);
  s.retrySave();
  s.retrySave();
  await flush();
  assert.equal(writes.length, 1);
  assert.deepEqual(model.parsePreferences(disk), s.getSnapshot().preferences);
  assert.equal(s.getSnapshot().pendingChanges, false);
  assert.equal(s.getSnapshot().saved, true);
});

test('repeated read failure retains pending intent and a stale retry cannot replace a newer read', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const timedOut = deferred();
  const latest = deferred();
  let reads = 0;
  const s = new PreferenceStore({
    getItem: () => {
      reads++;
      if (reads === 1) return Promise.reject(Error('read'));
      return reads === 2 ? timedOut.promise : latest.promise;
    },
    setItem: async () => assert.fail('recovery wrote storage'),
  });
  await s.hydrate();
  s.update({ accent: 'blue' });
  const old = s.retryRead();
  t.mock.timers.tick(3000);
  await old;
  assert.equal(s.getSnapshot().pendingChanges, true);
  const current = s.retryRead();
  s.update({ mode: 'light' });
  latest.resolve(encoded({ mode: 'dark', font: 'nunito' }));
  await current;
  timedOut.resolve(encoded({ mode: 'dark', font: 'inter' }));
  await flush();
  assert.deepEqual(s.getSnapshot().preferences, {
    mode: 'light',
    accent: 'blue',
    font: 'nunito',
    surface: 'solid',
  });
  assert.equal(s.getSnapshot().readStatus, 'ready');
  assert.equal(s.getSnapshot().pendingChanges, true);
});

test('explicit reset is a separate full replacement and invalidates a pending read', async () => {
  for (const late of ['resolve', 'reject']) {
    let reads = 0;
    const recovery = deferred();
    const writes = [];
    const s = new PreferenceStore({
      getItem: () =>
        ++reads === 1 ? Promise.reject(Error('read')) : recovery.promise,
      setItem: async (_key, value) => writes.push(value),
    });
    await s.hydrate();
    s.update({ accent: 'red' });
    const pendingRead = s.retryRead();
    s.reset();
    s.update({ mode: 'dark' });
    if (late === 'resolve')
      recovery.resolve(encoded({ font: 'inter', accent: 'violet' }));
    else recovery.reject(Error('late read'));
    await pendingRead;
    await flush();
    assert.equal(writes.length, 2);
    assert.deepEqual(model.parsePreferences(writes[0]), model.defaults);
    assert.deepEqual(model.parsePreferences(writes[1]), {
      ...model.defaults,
      mode: 'dark',
    });
    assert.deepEqual(s.getSnapshot().preferences, {
      ...model.defaults,
      mode: 'dark',
    });
    assert.equal(s.getSnapshot().readError, '');
    assert.equal(s.getSnapshot().saved, true);
  }
});

test('failed save retries intended values once and rapid mutations remain serialized', async () => {
  const attempts = [];
  let fail = true,
    disk = encoded({ mode: 'dark' });
  const s = new PreferenceStore({
    getItem: async () => disk,
    setItem: async (_key, value) => {
      attempts.push(value);
      if (fail) throw Error('write');
      disk = value;
    },
  });
  await s.hydrate();
  s.update({ accent: 'blue' });
  await flush();
  assert.equal(s.getSnapshot().readError, '');
  assert.ok(s.getSnapshot().saveError);
  assert.equal(s.getSnapshot().pendingChanges, true);
  assert.equal(s.getSnapshot().saved, false);
  fail = false;
  s.retrySave();
  s.retrySave();
  await flush();
  assert.equal(attempts.length, 2);
  assert.equal(attempts[0], attempts[1]);
  s.update({ accent: 'red' });
  s.update({ font: 'nunito' });
  s.update({ surface: 'glass' });
  s.retrySave();
  await flush();
  assert.deepEqual(model.parsePreferences(disk), {
    mode: 'dark',
    accent: 'red',
    font: 'nunito',
    surface: 'glass',
  });
  assert.deepEqual(
    attempts.slice(2).map((v) => model.parsePreferences(v).font),
    ['system', 'nunito', 'nunito'],
  );
  assert.equal(s.getSnapshot().pendingChanges, false);
  assert.equal(s.getSnapshot().saved, true);
});

test('hung write watchdog stays visible and retries never race the serialized queue', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const writes = [];
  let disk = encoded();
  const s = new PreferenceStore({
    getItem: async () => disk,
    setItem: (_key, value) => {
      const operation = deferred();
      writes.push({ value, operation });
      return operation.promise.then(() => {
        disk = value;
      });
    },
  });
  await s.hydrate();
  s.update({ accent: 'blue' });
  await flush();
  s.update({ accent: 'red' });
  t.mock.timers.tick(5000);
  assert.match(s.getSnapshot().saveError, /delayed/);
  assert.equal(s.getSnapshot().saving, true);
  assert.equal(s.getSnapshot().saved, false);
  s.retrySave();
  assert.equal(writes.length, 1);
  writes[0].operation.resolve();
  await flush();
  assert.equal(writes.length, 2);
  assert.equal(s.getSnapshot().saving, true);
  assert.equal(s.getSnapshot().pendingChanges, true);
  assert.match(s.getSnapshot().saveError, /delayed/);
  writes[1].operation.resolve();
  await flush();
  assert.equal(model.parsePreferences(disk).accent, 'red');
  assert.equal(s.getSnapshot().saveError, '');
  assert.equal(s.getSnapshot().saving, false);
  assert.equal(s.getSnapshot().pendingChanges, false);
  assert.equal(s.getSnapshot().saved, true);
});

test('initial hydration on empty or valid v1 storage never writes on its own', async () => {
  for (const raw of [
    null,
    encoded({ mode: 'dark' }),
    '{"version":1,"accent":"bad","font":"inter"}',
  ]) {
    const writes = [];
    const s = new PreferenceStore({
      getItem: async () => raw,
      setItem: async (_key, value) => writes.push(value),
    });
    await s.hydrate();
    assert.equal(s.getSnapshot().readStatus, 'ready');
    assert.deepEqual(s.getSnapshot().preferences, model.parsePreferences(raw));
    s.retryRead();
    s.retrySave();
    await flush();
    assert.equal(writes.length, 0);
    s.update({ accent: 'red' });
    await flush();
    assert.equal(JSON.parse(writes[0]).version, 1);
    assert.equal(s.getSnapshot().saved, true);
  }
});

test('corrupt, oversized, or unsupported-version storage stays read error until retry or explicit reset', async () => {
  for (const raw of [
    '{',
    '[]',
    'null',
    '{"version":2,"mode":"dark"}',
    'x'.repeat(4097),
  ]) {
    let disk = raw;
    const writes = [];
    const s = new PreferenceStore({
      getItem: async () => disk,
      setItem: async (_key, value) => {
        writes.push(value);
        disk = value;
      },
    });
    await s.hydrate();
    assert.equal(s.getSnapshot().hydrated, true);
    assert.equal(s.getSnapshot().readStatus, 'error');
    assert.ok(s.getSnapshot().readError);
    s.update({ accent: 'red' });
    s.retrySave();
    await flush();
    assert.equal(writes.length, 0);
    assert.equal(disk, raw);
    assert.equal(s.getSnapshot().preferences.accent, 'red');
    assert.equal(s.getSnapshot().pendingChanges, true);
    await s.retryRead();
    assert.equal(s.getSnapshot().readStatus, 'error');
    assert.equal(s.getSnapshot().preferences.accent, 'red');
    assert.equal(writes.length, 0);
    s.reset();
    await flush();
    assert.equal(s.getSnapshot().readStatus, 'ready');
    assert.equal(writes.length, 1);
    assert.deepEqual(model.parsePreferences(disk), model.defaults);
  }
});

test('Home distinguishes read recovery, pending choices, save retry and actual success', async () => {
  const Home = require('../src/app/index.tsx').default;
  const original = encoded({ mode: 'dark', accent: 'violet' });
  stored = original;
  failRead = true;
  storageWrites = 0;
  let tree;
  const button = (title) =>
    tree.root
      .findAllByType('Pressable')
      .find((n) => n.props.accessibilityLabel === title);
  const rendered = () => JSON.stringify(tree.toJSON());
  try {
    await act(async () => {
      tree = create(
        React.createElement(ThemeProvider, null, React.createElement(Home)),
      );
    });
    assert.ok(button('Retry reading preferences'));
    assert.equal(button('Retry saving appearance'), undefined);
    assert.ok(!rendered().includes('Appearance saved.'));
    await act(async () => button('Blue').props.onPress());
    assert.equal(storageWrites, 0);
    assert.equal(stored, original);
    assert.ok(rendered().includes('Changes are temporary.'));
    const recovery = deferred();
    failRead = false;
    readOverride = () => recovery.promise;
    await act(async () => button('Retry reading preferences').props.onPress());
    assert.equal(
      button('Retry reading preferences').props.accessibilityState.busy,
      true,
    );
    recovery.resolve(original);
    await act(async () => {
      await flush();
    });
    readOverride = undefined;
    assert.equal(storageWrites, 0);
    assert.equal(stored, original);
    assert.ok(button('Save pending appearance'));
    failSave = true;
    await act(async () => button('Save pending appearance').props.onPress());
    assert.ok(button('Retry saving appearance'));
    assert.equal(button('Retry reading preferences'), undefined);
    assert.ok(!rendered().includes('Appearance saved.'));
    failSave = false;
    await act(async () => button('Retry saving appearance').props.onPress());
    assert.equal(JSON.parse(stored).mode, 'dark');
    assert.equal(JSON.parse(stored).accent, 'blue');
    assert.ok(rendered().includes('Appearance saved.'));
  } finally {
    failRead = false;
    failSave = false;
    readOverride = undefined;
    if (tree) await act(async () => tree.unmount());
  }
});

test('Home hides Retry saving appearance while a delayed save is still in flight', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const Home = require('../src/app/index.tsx').default;
  stored = encoded({ mode: 'dark' });
  const pendingWrite = deferred();
  saveOverride = () => pendingWrite.promise;
  let tree;
  const button = (title) =>
    tree.root
      .findAllByType('Pressable')
      .find((n) => n.props.accessibilityLabel === title);
  const rendered = () => JSON.stringify(tree.toJSON());
  try {
    await act(async () => {
      tree = create(
        React.createElement(ThemeProvider, null, React.createElement(Home)),
      );
    });
    await act(async () => button('Blue').props.onPress());
    await act(async () => {
      t.mock.timers.tick(5000);
    });
    assert.ok(rendered().includes('Saving is delayed.'));
    assert.equal(button('Retry saving appearance'), undefined);
    await act(async () => {
      pendingWrite.reject(Error('disk'));
      await flush();
    });
    const retry = button('Retry saving appearance');
    assert.ok(retry);
    assert.equal(retry.props.accessibilityState.disabled, false);
    assert.equal(retry.props.accessibilityState.busy, false);
    saveOverride = undefined;
    await act(async () => retry.props.onPress());
    assert.equal(JSON.parse(stored).accent, 'blue');
    assert.ok(rendered().includes('Appearance saved.'));
  } finally {
    saveOverride = undefined;
    if (tree) await act(async () => tree.unmount());
  }
});

// Isolate only these module instances; existing Theme/F02 tests and mocks stay intact.
function controlledFontLoader() {
  const paths = [
    require.resolve('../src/theme/fonts.ts'),
    require.resolve('../src/theme/ThemeProvider.tsx'),
  ];
  const entries = paths.map((p) => require.cache[p]);
  const previousLoad = Module._load;
  const calls = [];
  paths.forEach((p) => delete require.cache[p]);
  Module._load = function (name, parent, main) {
    if (name === 'expo-font')
      return {
        loadAsync: (sources) => {
          const operation = deferred();
          calls.push({ sources, ...operation });
          return operation.promise;
        },
      };
    return previousLoad(name, parent, main);
  };
  try {
    return {
      loader: require('../src/theme/fonts.ts'),
      provider: require('../src/theme/ThemeProvider.tsx'),
      calls,
    };
  } finally {
    Module._load = previousLoad;
    paths.forEach((p, i) => {
      if (entries[i]) require.cache[p] = entries[i];
      else delete require.cache[p];
    });
  }
}

test('font callers share pending and successful work; current failure evicts only its owned operation', async () => {
  const { loader, calls } = controlledFontLoader();
  await loader.loadSelectedFont('system');
  assert.equal(calls.length, 0);
  const a = loader.loadSelectedFont('inter');
  const b = loader.loadSelectedFont('inter');
  assert.equal(calls.length, 1);
  calls[0].resolve();
  await Promise.all([a, b]);
  await loader.loadSelectedFont('inter');
  assert.equal(calls.length, 1);
  const failed = assert.rejects(
    loader.loadSelectedFont('nunito'),
    /Operation unavailable/,
  );
  const sharedFailure = assert.rejects(
    loader.loadSelectedFont('nunito'),
    /Operation unavailable/,
  );
  assert.equal(calls.length, 2);
  calls[1].reject(Error('native failure'));
  await Promise.all([failed, sharedFailure]);
  const retry = loader.loadSelectedFont('nunito');
  assert.equal(calls.length, 3);
  calls[2].resolve();
  await retry;
  await loader.loadSelectedFont('nunito');
  await loader.loadSelectedFont('inter');
  assert.equal(calls.length, 3);
});

test('expired font rejection cannot evict a newer pending retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { loader, calls } = controlledFontLoader();
  const expired = assert.rejects(loader.loadSelectedFont('inter'), /timed out/);
  t.mock.timers.tick(5000);
  await expired;
  const retry = loader.loadSelectedFont('inter');
  assert.equal(calls.length, 2);
  calls[0].reject(Error('late rejection'));
  await flush();
  const shared = loader.loadSelectedFont('inter');
  assert.equal(calls.length, 2, 'late A must not evict pending B');
  calls[1].resolve();
  await Promise.all([retry, shared]);
  await loader.loadSelectedFont('inter');
  assert.equal(calls.length, 2);
});

test('expired font rejection cannot evict a newer successful retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { loader, calls } = controlledFontLoader();
  const expired = assert.rejects(loader.loadSelectedFont('inter'), /timed out/);
  t.mock.timers.tick(5000);
  await expired;
  const retry = loader.loadSelectedFont('inter');
  calls[1].resolve();
  await retry;
  calls[0].reject(Error('late rejection'));
  await flush();
  const cached = loader.loadSelectedFont('inter');
  assert.equal(calls.length, 2, 'late A must not evict successful B');
  await cached;
});

test('expired font success cannot replace a newer pending or failed retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { loader, calls } = controlledFontLoader();
  const expired = assert.rejects(loader.loadSelectedFont('inter'), /timed out/);
  t.mock.timers.tick(5000);
  await expired;
  const retry = assert.rejects(
    loader.loadSelectedFont('inter'),
    /Operation unavailable/,
  );
  calls[0].resolve();
  await flush();
  const sharedFailure = assert.rejects(
    loader.loadSelectedFont('inter'),
    /Operation unavailable/,
  );
  assert.equal(
    calls.length,
    2,
    'late A success must leave pending B authoritative',
  );
  calls[1].reject(Error('current B failure'));
  await Promise.all([retry, sharedFailure]);
  const next = loader.loadSelectedFont('inter');
  assert.equal(
    calls.length,
    3,
    'failed B must be retryable despite old A success',
  );
  calls[2].resolve();
  await next;
});

test('font families keep independent cache ownership through timeout and late failure', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { loader, calls } = controlledFontLoader();
  const expired = assert.rejects(loader.loadSelectedFont('inter'), /timed out/);
  t.mock.timers.tick(5000);
  await expired;
  const retry = loader.loadSelectedFont('inter');
  const other = loader.loadSelectedFont('nunito');
  assert.deepEqual(Object.keys(calls[1].sources), [
    'TnyxInterRegular',
    'TnyxInterSemibold',
  ]);
  assert.deepEqual(Object.keys(calls[2].sources), [
    'TnyxNunitoRegular',
    'TnyxNunitoSemibold',
  ]);
  calls[0].reject(Error('late Inter failure'));
  await flush();
  const sharedOther = loader.loadSelectedFont('nunito');
  assert.equal(calls.length, 3);
  calls[1].resolve();
  calls[2].resolve();
  await Promise.all([retry, other, sharedOther]);
  const cachedInter = loader.loadSelectedFont('inter');
  const cachedNunito = loader.loadSelectedFont('nunito');
  assert.equal(calls.length, 3);
  await Promise.all([cachedInter, cachedNunito]);
});

test('provider ignores expired font completion and keeps newer retry UI state authoritative', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { provider, calls } = controlledFontLoader();
  stored = encoded({ font: 'inter' });
  let theme, tree;
  function Probe() {
    theme = provider.useTheme();
    return null;
  }
  try {
    await act(async () => {
      tree = create(
        React.createElement(
          provider.ThemeProvider,
          null,
          React.createElement(Probe),
        ),
      );
    });
    assert.equal(calls.length, 1);
    assert.equal(theme.fontStatus, 'loading');
    await act(async () => {
      t.mock.timers.tick(5000);
    });
    assert.equal(theme.fontStatus, 'error');
    assert.equal(theme.fontReady, false);
    await act(async () => theme.retryFont());
    assert.equal(calls.length, 2);
    assert.equal(theme.fontStatus, 'loading');
    await act(async () => {
      calls[0].reject(Error('late A'));
    });
    assert.equal(theme.fontStatus, 'loading');
    assert.equal(theme.fontReady, false);
    await act(async () => {
      calls[1].resolve();
    });
    assert.equal(theme.fontStatus, 'ready');
    assert.equal(theme.fontReady, true);
    await act(async () => theme.retryFont());
    assert.equal(
      calls.length,
      2,
      'provider retry must reuse B after late A rejection',
    );
    assert.equal(theme.fontStatus, 'ready');
  } finally {
    if (tree) await act(async () => tree.unmount());
  }
});
