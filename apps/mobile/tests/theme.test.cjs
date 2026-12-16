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
let fontFailures = false;
let fontHang = false;
let fontCalls = 0;
let nativeGlass = false;
const storage = {
  getItem: async () => stored,
  setItem: async (_key, value) => {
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
test('late hydration cannot replace user choice; delayed writes stay ordered and visible', async () => {
  const realTimer = globalThis.setTimeout;
  globalThis.setTimeout = (fn, ms, ...args) =>
    realTimer(fn, ms === 5000 || ms === 3000 ? 5 : ms, ...args);
  try {
    let finishRead;
    let finishWrite;
    let value = null;
    const s = new PreferenceStore({
      getItem: () =>
        new Promise((r) => {
          finishRead = r;
        }),
      setItem: (_key, v) =>
        new Promise((r) => {
          finishWrite = () => {
            value = v;
            r();
          };
        }),
    });
    await s.hydrate();
    assert.ok(s.getSnapshot().error);
    s.update({ accent: 'red' });
    finishRead('{"version":1,"mode":"dark"}');
    await new Promise((r) => realTimer(r, 15));
    assert.equal(s.getSnapshot().preferences.mode, 'system');
    assert.equal(s.getSnapshot().preferences.accent, 'red');
    assert.match(s.getSnapshot().error, /delayed/);
    finishWrite();
    await new Promise((r) => setImmediate(r));
    assert.equal(s.getSnapshot().saving, false);
    assert.equal(JSON.parse(value).accent, 'red');
  } finally {
    globalThis.setTimeout = realTimer;
  }
});
