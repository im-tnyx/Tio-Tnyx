const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__DEV__ = true;
const originalLoad = Module._load;
const extensions = {
  '.ts': require.extensions['.ts'],
  '.tsx': require.extensions['.tsx'],
};
let os = 'light';
const listeners = new Set();
let saved;
let reads = 0;
let writes = 0;
const navigation = [];
const announcements = [];
const trees = [];
let theme;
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
            listeners.add(cb);
            return () => listeners.delete(cb);
          },
          () => os,
        ),
      AccessibilityInfo: {
        announceForAccessibility: (message) => announcements.push(message),
        isReduceTransparencyEnabled: async () => true,
        addEventListener: () => ({ remove() {} }),
      },
    };
  if (name === '@react-native-async-storage/async-storage')
    return {
      getItem: async () => {
        reads++;
        return saved;
      },
      setItem: async (_key, value) => {
        writes++;
        saved = value;
      },
    };
  if (name === 'expo-font') return { loadAsync: async () => {} };
  if (name === 'expo-glass-effect')
    return {
      GlassView: 'GlassView',
      isGlassEffectAPIAvailable: () => false,
      isLiquidGlassAvailable: () => false,
    };
  if (name === 'react-native-safe-area-context')
    return {
      SafeAreaView: 'SafeAreaView',
      SafeAreaProvider: 'SafeAreaProvider',
    };
  if (name === 'expo-router')
    return {
      Slot: 'Slot',
      router: {
        push: (path) => navigation.push(['push', path]),
        replace: (path) => navigation.push(['replace', path]),
      },
    };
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
const { ThemeProvider, useTheme } = require('../src/theme/ThemeProvider.tsx');
const model = require('../src/theme/model.ts');
const Welcome = require('../src/app/welcome.tsx').default;
const Home = require('../src/app/index.tsx').default;
const Root = require('../src/app/_layout.tsx').default;
function Probe() {
  const current = useTheme();
  React.useEffect(() => {
    theme = current;
  }, [current]);
  return null;
}
async function render(Screen = Welcome, preferences = {}) {
  saved = JSON.stringify({ version: 1, ...model.defaults, ...preferences });
  let tree;
  await act(async () => {
    tree = create(
      React.createElement(
        ThemeProvider,
        null,
        React.createElement(Probe),
        React.createElement(Screen),
      ),
    );
  });
  trees.push(tree);
  return tree;
}
const button = (tree, label) =>
  tree.root
    .findAllByType('Pressable')
    .find((node) => node.props.accessibilityLabel === label);
const text = (tree) =>
  tree.root
    .findAllByType('Text')
    .map((node) => node.children.join(''))
    .join('\n');
const style = (value) =>
  Object.assign({}, ...[value].flat(Infinity).filter(Boolean));
test.beforeEach(() => {
  os = 'light';
  reads = 0;
  writes = 0;
  navigation.length = 0;
  announcements.length = 0;
  globalThis.__DEV__ = true;
});
test.afterEach(async () => {
  await act(async () => {
    for (const tree of trees.splice(0)) tree.unmount();
  });
  globalThis.__DEV__ = true;
});
test.after(() => {
  Module._load = originalLoad;
  for (const [extension, handler] of Object.entries(extensions)) {
    if (handler) require.extensions[extension] = handler;
    else delete require.extensions[extension];
  }
});

test('Welcome follows real provider modes, accents, fonts and Solid fallback', async () => {
  for (const mode of model.modes)
    for (const accent of model.accents)
      for (const font of model.fonts) {
        const tree = await render(Welcome, {
          mode,
          accent,
          font,
          surface: 'glass',
        });
        const resolved = model.resolveMode(mode, os);
        assert.equal(
          tree.root.findByType('SafeAreaView').props.style.backgroundColor,
          model.semantic(resolved, accent).canvas,
        );
        assert.equal(tree.root.findAllByType('GlassView').length, 0);
        const primary = button(tree, 'Get Started');
        assert.equal(
          primary.children[0].props.style.backgroundColor,
          theme.colors.actionPrimary,
        );
        const label = primary.findByType('Text');
        assert.equal(
          style(label.props.style).color,
          theme.colors.actionForeground,
        );
        assert.equal(
          style(label.props.style).fontFamily,
          font === 'system'
            ? 'System'
            : font === 'inter'
              ? 'TnyxInterSemibold'
              : 'TnyxNunitoSemibold',
        );
        await act(async () => tree.unmount());
        trees.pop();
      }
  const tree = await render(Welcome, { mode: 'system' });
  await act(async () => {
    os = 'dark';
    for (const cb of listeners) cb();
  });
  assert.equal(
    tree.root.findByType('SafeAreaView').props.style.backgroundColor,
    model.semantic('dark', 'neutral').canvas,
  );
});

test('safe-area scroll layout and expanding pill preserve targets without fixed text heights', async () => {
  const tree = await render();
  const scroll = tree.root.findByType('ScrollView');
  assert.equal(scroll.props.contentContainerStyle.flexGrow, 1);
  assert.equal(scroll.props.contentContainerStyle.width, '100%');
  const skip = button(tree, 'Skip for now →');
  assert.equal(skip.parent.parent.props.style.alignItems, 'flex-end');
  for (const label of ['Get Started', 'Skip for now →', 'Log In']) {
    const node = button(tree, label);
    const s = node.props.style({ pressed: false });
    assert.ok(s.minHeight >= 48 && s.minWidth >= 48);
    assert.equal(s.maxWidth, '100%');
    assert.equal(node.props.accessibilityRole, 'button');
    assert.equal(node.findByType('Text').props.numberOfLines, undefined);
    assert.equal(node.findByType('Text').props.allowFontScaling, undefined);
  }
  const primary = button(tree, 'Get Started');
  assert.equal(primary.props.style({ pressed: false }).width, '100%');
  assert.equal(primary.children[0].props.style.minHeight, 46);
  assert.equal(primary.children[0].props.style.height, undefined);
  assert.ok(primary.children[0].props.style.borderRadius >= 23);
  assert.equal(
    style(primary.findByType('Text').props.style).textAlign,
    'center',
  );
  const login = button(tree, 'Log In');
  assert.equal(login.parent.parent.props.style.flexWrap, 'wrap');
  const prefix = tree.root
    .findAllByType('Text')
    .find((n) => n.children.join('') === 'Already have an account?');
  assert.equal(prefix.props.onPress, undefined);
  assert.ok(text(tree).includes('Your fitness. Your progress. Your way.'));
});

test('focus and pressed cues remain visible on primary and text actions', async () => {
  for (const mode of ['light', 'dark']) {
    const tree = await render(Welcome, { mode });
    for (const label of ['Get Started', 'Skip for now →', 'Log In']) {
      let node = button(tree, label);
      assert.ok(node.props.style({ pressed: true }).opacity < 1);
      await act(async () => node.props.onFocus());
      node = button(tree, label);
      assert.equal(
        node.children[0].props.style.borderColor,
        label === 'Get Started'
          ? theme.colors.actionForeground
          : theme.colors.focusRing,
      );
      await act(async () => node.props.onBlur());
      assert.equal(
        button(tree, label).children[0].props.style.borderColor,
        'transparent',
      );
    }
  }
});

test('each action announces honest feedback with no writes, navigation or network requests', async () => {
  const originalFetch = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = () => {
    requests++;
    throw Error('Unexpected network');
  };
  try {
    const tree = await render();
    const initialReads = reads;
    for (const [label, destination] of [
      ['Get Started', 'Signup'],
      ['Log In', 'Login'],
      ['Skip for now →', 'Guest quick onboarding'],
      ['Skip for now →', 'Guest quick onboarding'],
    ]) {
      await act(async () => button(tree, label).props.onPress());
      assert.ok(text(tree).includes(`${destination} is not implemented yet.`));
      assert.ok(
        announcements.at(-1).includes(`${destination} is not implemented yet.`),
      );
      assert.ok(announcements.at(-1).includes('no data was saved'));
    }
    assert.equal(announcements.length, 4);
    assert.equal(reads, initialReads);
    assert.equal(writes, 0);
    assert.equal(requests, 0);
    assert.deepEqual(navigation, []);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('existing Home opens the only preview route and retains Appearance controls', async () => {
  const tree = await render(Home);
  assert.ok(text(tree).includes('Appearance'));
  assert.ok(button(tree, 'Retry saving appearance') === undefined);
  assert.ok(button(tree, 'Reset to Monochrome'));
  await act(async () => button(tree, 'Open Welcome preview').props.onPress());
  assert.deepEqual(navigation, [['push', '/welcome']]);
  const welcome = await render();
  await act(async () =>
    button(welcome, 'Back to Appearance preview').props.onPress(),
  );
  assert.deepEqual(navigation.at(-1), ['replace', '/']);
});

test('production root remains fail-closed and direct Welcome cannot mount preview state', async () => {
  globalThis.__DEV__ = false;
  let tree, root;
  await act(async () => {
    tree = create(React.createElement(Welcome));
    root = create(React.createElement(Root));
  });
  trees.push(tree, root);
  assert.equal(tree.toJSON(), null);
  assert.ok(
    text(root).includes('This foundation is not a production application.'),
  );
  assert.equal(root.root.findAllByType('Slot').length, 0);
  assert.equal(root.root.findAllByType(ThemeProvider).length, 0);
  assert.equal(reads, 0);
  assert.equal(writes, 0);
  assert.deepEqual(navigation, []);
});
