/**
 * Assessment only: execute the unchanged server in a VM with a synthetic
 * filesystem tree and a captured HTTP handler. No socket, app data, DB or
 * production requests. Known unsafe helper/symlink behavior is characterized,
 * not asserted secure. Run: node --test server/tests/path-boundary-assessment.cjs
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

test('direct manifest helper is unsafe, but HTTP header allowlist guards this call', () => {
  assert.equal(boot('').helper('serveManifest', '../outside').body, 'SYNTHETIC_OUTSIDE_MANIFEST');
});
test('lexical root prefix alone accepts sibling names; helper normalization blocks tested traversal', () => {
  assert.equal(path.join(app, 'static-build-sibling/canary.txt').startsWith(staticRoot), true);
  assert.notEqual(boot('').helper('serveStaticFile', '../static-build-sibling/canary.txt').body, 'SYNTHETIC_SIBLING');
});
test('conditional exposure: an existing in-root symlink escapes the static root', () => {
  const res = boot('/mobile').request('/mobile/linked.txt');
  assert.equal(res.status, 200);
  assert.equal(res.body, 'SYNTHETIC_OUTSIDE');
});
