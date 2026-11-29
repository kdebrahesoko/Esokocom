/**
 * Permanent regression suite: execute the server in a VM with a synthetic
 * filesystem tree and a captured HTTP handler. No socket, app data, DB or
 * production requests. Original characterization cases now require safe
 * rejection. Run: node --test server/tests/path-boundary-assessment.cjs
 */
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'serve.js'), 'utf8');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'esoko-boundary-'));
const app = path.join(root, 'app');
const staticRoot = path.join(app, 'static-build');
const write = (name, data) => {
  fs.mkdirSync(path.dirname(name), { recursive: true });
  fs.writeFileSync(name, data);
};
write(path.join(app, 'server/templates/landing-page.html'), 'SYNTHETIC LANDING');
write(path.join(app, 'app.json'), '{"expo":{"name":"Fixture"}}');
for (const platform of ['ios', 'android']) {
  write(path.join(staticRoot, platform, 'manifest.json'), `{"platform":"${platform}"}`);
}
write(path.join(staticRoot, 'asset.js'), 'PUBLIC_FIXTURE');
write(path.join(app, 'outside/manifest.json'), 'SYNTHETIC_OUTSIDE_MANIFEST');
write(path.join(app, 'static-build-sibling/canary.txt'), 'SYNTHETIC_SIBLING');
write(path.join(app, 'outside/canary.txt'), 'SYNTHETIC_OUTSIDE');
fs.symlinkSync(path.join(app, 'outside/canary.txt'), path.join(staticRoot, 'linked.txt'));
fs.symlinkSync(path.join(app, 'static-build-sibling'), path.join(staticRoot, 'sibling-link'));
fs.symlinkSync(path.join(staticRoot, 'asset.js'), path.join(staticRoot, 'internal-link.js'));
after(() => fs.rmSync(root, { recursive: true, force: true }));

function boot(basePath) {
  let handler;
  const sandbox = {
    require(name) {
      if (name === 'http') return {
        createServer(fn) {
          handler = fn;
          return { listen() {} }; // Deliberately never open a port.
        },
      };
      if (name === 'fs') return fs;
      if (name === 'path') return path;
      throw new Error(`Unexpected import: ${name}`);
    },
    __dirname: path.join(app, 'server'),
    process: { env: { BASE_PATH: basePath, PORT: '0' } },
    console: { log() {} },
    URL,
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(source, context, { timeout: 1000 });
  const response = () => ({
    status: null, body: '',
    writeHead(status) { this.status = status; },
    end(body = '') { this.body = String(body); },
  });
  return {
    request(url, platform) {
      const res = response();
      handler({ url, headers: { host: 'fixture.invalid', 'expo-platform': platform } }, res);
      return res;
    },
    helper(name, value) {
      const res = response();
      context.fixtureValue = value;
      context.fixtureResponse = res;
      vm.runInContext(`${name}(fixtureValue, fixtureResponse)`, context, { timeout: 1000 });
      return res;
    },
  };
}

for (const base of ['', '/mobile']) {
  const server = boot(base);
  test(`${base || '/'}: approved assets and manifests remain readable`, () => {
    assert.equal(server.request(`${base}/asset.js`).body, 'PUBLIC_FIXTURE');
    for (const platform of ['ios', 'android']) {
      assert.equal(server.request(`${base}/manifest`, platform).body, `{"platform":"${platform}"}`);
    }
  });
  test(`${base || '/'}: platform header cannot reach outside manifest`, () => {
    for (const header of ['../outside', '..%2foutside', '/outside', 'ios/../../outside', 'IOS', ['ios']]) {
      const res = server.request(`${base}/manifest`, header);
      assert.notEqual(res.body, 'SYNTHETIC_OUTSIDE_MANIFEST');
      assert.notEqual(res.status, 200);
    }
  });
  test(`${base || '/'}: raw, encoded and double-encoded traversal cannot read canaries`, () => {
    const attempts = [
      '/../outside/canary.txt', '/../static-build-sibling/canary.txt',
      '/%2e%2e/outside/canary.txt', '/..%2foutside/canary.txt',
      '/%2e%2e%2foutside%2fcanary.txt', '/%252e%252e%252foutside/canary.txt',
      '/..\\outside\\canary.txt', '/%2e%2e%5coutside%5ccanary.txt',
      '/%00/../outside/canary.txt', '//outside/canary.txt',
    ];
    for (const attempt of attempts) {
      const res = server.request(base + attempt);
      assert.ok(!res.body.includes('SYNTHETIC_OUTSIDE') && !res.body.includes('SYNTHETIC_SIBLING'), attempt);
      assert.notEqual(res.status, 200, attempt);
    }
  });
}

test('direct manifest helper rejects traversal through its own platform allowlist', () => {
  const server = boot('');
  for (const platform of ['../outside', 'IOS', ['ios'], undefined]) {
    const res = server.helper('serveManifest', platform);
    assert.equal(res.status, 400);
    assert.ok(!res.body.includes('SYNTHETIC_OUTSIDE_MANIFEST'));
  }
});
test('separator-aware boundary rejects sibling-prefix collisions', () => {
  assert.equal(path.join(app, 'static-build-sibling/canary.txt').startsWith(staticRoot), true);
  const res = boot('').helper('serveStaticFile', '../static-build-sibling/canary.txt');
  assert.equal(res.status, 403);
  assert.notEqual(res.body, 'SYNTHETIC_SIBLING');
});
test('original symlink characterization now refuses an outside target', () => {
  const res = boot('/mobile').request('/mobile/linked.txt');
  assert.equal(res.status, 403);
  assert.ok(!res.body.includes('SYNTHETIC_OUTSIDE'));
});
test('outside symlinks are refused at root and under the mobile prefix', () => {
  for (const base of ['', '/mobile']) {
    const server = boot(base);
    for (const file of ['/linked.txt', '/sibling-link/canary.txt']) {
      const res = server.request(base + file);
      assert.equal(res.status, 403);
      assert.ok(!res.body.includes('SYNTHETIC_'));
    }
    assert.equal(server.request(`${base}/internal-link.js`).body, 'PUBLIC_FIXTURE');
  }
});
test('platform manifest file symlinks cannot escape the static folder', () => {
  const manifest = path.join(staticRoot, 'ios/manifest.json');
  const original = fs.readFileSync(manifest);
  fs.unlinkSync(manifest);
  fs.symlinkSync(path.join(app, 'outside/manifest.json'), manifest);
  try {
    const res = boot('/mobile').request('/mobile/manifest', 'ios');
    assert.equal(res.status, 403);
    assert.ok(!res.body.includes('SYNTHETIC_OUTSIDE'));
  } finally {
    fs.unlinkSync(manifest);
    fs.writeFileSync(manifest, original);
  }
});
test('directories, missing files and broken symlinks return not found', () => {
  fs.symlinkSync(path.join(app, 'does-not-exist'), path.join(staticRoot, 'broken-link'));
  const server = boot('');
  for (const file of ['/ios', '/missing.txt', '/broken-link']) {
    assert.equal(server.request(file).status, 404);
  }
});
