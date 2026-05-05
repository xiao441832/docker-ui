import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSshConfig,
  parseTerminalMessage,
  terminalHost,
  terminalPort,
  terminalKeyPath,
  terminalUsername,
  normalizeTerminalSize
} from '../utils/terminal.js';

test('terminal target is fixed to host.docker.internal:22 by default', () => {
  assert.equal(terminalHost(), 'host.docker.internal');
  assert.equal(terminalPort(), 22);
});

test('terminal uses root and mounted private key by default', () => {
  assert.equal(terminalUsername(), 'root');
  assert.equal(terminalKeyPath(), '/run/secrets/terminal_ssh_key');
});

test('buildSshConfig creates a bounded SSH key config without accepting client credentials or host overrides', () => {
  const config = buildSshConfig({
    username: 'ignored',
    password: 'ignored',
    host: '1.2.3.4',
    port: 2222,
    cols: 500,
    rows: 2
  }, {
    readPrivateKey: (path) => `PRIVATE KEY FROM ${path}`
  });

  assert.equal(config.host, 'host.docker.internal');
  assert.equal(config.port, 22);
  assert.equal(config.username, 'root');
  assert.equal(config.privateKey, 'PRIVATE KEY FROM /run/secrets/terminal_ssh_key');
  assert.equal(config.readyTimeout, 20000);
  assert.equal(config.keepaliveInterval, 10000);
  assert.deepEqual(config.size, { cols: 200, rows: 10 });
});

test('buildSshConfig reports an unavailable private key', () => {
  assert.throws(
    () => buildSshConfig({}, { readPrivateKey: () => { throw new Error('missing key'); } }),
    /SSH 私钥不可用/
  );
});

test('parseTerminalMessage separates JSON control messages from terminal input', () => {
  assert.deepEqual(parseTerminalMessage('ls\r'), { type: 'input', data: 'ls\r' });
  assert.deepEqual(
    parseTerminalMessage(JSON.stringify({ type: 'resize', cols: 100, rows: 30 })),
    { type: 'resize', cols: 100, rows: 30 }
  );
  assert.deepEqual(
    parseTerminalMessage(JSON.stringify({ type: 'connect', username: 'ignored', password: 'ignored', cols: 100, rows: 30 })),
    { type: 'connect', cols: 100, rows: 30 }
  );
});

test('normalizeTerminalSize clamps unsafe dimensions', () => {
  assert.deepEqual(normalizeTerminalSize({ cols: 3, rows: 500 }), { cols: 20, rows: 80 });
  assert.deepEqual(normalizeTerminalSize({ cols: 120, rows: 40 }), { cols: 120, rows: 40 });
});
