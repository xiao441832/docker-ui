import { readFileSync } from 'fs';
import { Client } from 'ssh2';
import { WebSocket, WebSocketServer } from 'ws';

const TERMINAL_WS_PATH = '/terminal/ws';
const DEFAULT_HOST = 'host.docker.internal';
const DEFAULT_PORT = 22;
const DEFAULT_USERNAME = 'root';
const DEFAULT_KEY_PATH = '/run/secrets/terminal_ssh_key';

export function terminalHost() {
    return process.env.TERMINAL_SSH_HOST || DEFAULT_HOST;
}

export function terminalPort() {
    const port = Number(process.env.TERMINAL_SSH_PORT || DEFAULT_PORT);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : DEFAULT_PORT;
}

export function terminalUsername() {
    return String(process.env.TERMINAL_SSH_USER || DEFAULT_USERNAME).trim() || DEFAULT_USERNAME;
}

export function terminalKeyPath() {
    return String(process.env.TERMINAL_SSH_KEY_PATH || DEFAULT_KEY_PATH).trim() || DEFAULT_KEY_PATH;
}

export function normalizeTerminalSize(size = {}) {
    const cols = Number(size.cols);
    const rows = Number(size.rows);

    return {
        cols: Number.isInteger(cols) ? Math.min(Math.max(cols, 20), 200) : 80,
        rows: Number.isInteger(rows) ? Math.min(Math.max(rows, 10), 80) : 24
    };
}

function readTerminalPrivateKey(path) {
    return readFileSync(path, 'utf8');
}

export function buildSshConfig(payload = {}, deps = {}) {
    const keyPath = terminalKeyPath();
    const readPrivateKey = deps.readPrivateKey || readTerminalPrivateKey;
    let privateKey = '';

    try {
        privateKey = readPrivateKey(keyPath);
    } catch (err) {
        throw new Error(`SSH 私钥不可用：${keyPath}`);
    }

    return {
        host: terminalHost(),
        port: terminalPort(),
        username: terminalUsername(),
        privateKey,
        passphrase: process.env.TERMINAL_SSH_KEY_PASSPHRASE || undefined,
        readyTimeout: 20000,
        keepaliveInterval: 10000,
        keepaliveCountMax: 3,
        size: normalizeTerminalSize(payload)
    };
}

export function parseTerminalMessage(message) {
    const text = Buffer.isBuffer(message) ? message.toString('utf8') : String(message);

    try {
        const parsed = JSON.parse(text);
        if (parsed?.type === 'connect') {
            return {
                type: 'connect',
                ...normalizeTerminalSize(parsed)
            };
        }
        if (parsed?.type === 'resize') {
            return {
                type: 'resize',
                ...normalizeTerminalSize(parsed)
            };
        }
        if (parsed?.type === 'input') {
            return {
                type: 'input',
                data: String(parsed.data || '')
            };
        }
    } catch {}

    return {
        type: 'input',
        data: text
    };
}

function writeTerminal(ws, message) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
    }
}

function closeSsh(ssh, shell) {
    try { shell?.end(); } catch {}
    try { ssh?.end(); } catch {}
}

function openShell(ws, ssh, config) {
    ssh.shell({
        term: 'xterm-256color',
        cols: config.size.cols,
        rows: config.size.rows
    }, (err, stream) => {
        if (err) {
            writeTerminal(ws, `\r\n\x1b[31m打开 shell 失败：${err.message}\x1b[0m\r\n`);
            ssh.end();
            return;
        }

        ws.terminalShell = stream;
        writeTerminal(ws, '\r\n\x1b[32mSSH 已连接。\x1b[0m\r\n');

        stream.on('data', (data) => writeTerminal(ws, data.toString('utf8')));
        stream.stderr?.on('data', (data) => writeTerminal(ws, data.toString('utf8')));
        stream.on('close', () => {
            writeTerminal(ws, '\r\n\x1b[33m宿主机 shell 已关闭。\x1b[0m\r\n');
            ssh.end();
        });
    });
}

function connectSsh(ws, payload) {
    let config;
    try {
        config = buildSshConfig(payload);
    } catch (err) {
        writeTerminal(ws, `\r\n\x1b[31m${err.message}\x1b[0m\r\n`);
        return;
    }

    const ssh = new Client();
    ws.terminalSsh = ssh;

    writeTerminal(ws, `\r\n正在通过 SSH 密钥连接 ${config.username}@${config.host}:${config.port}...\r\n`);

    ssh.on('ready', () => openShell(ws, ssh, config));
    ssh.on('error', (err) => {
        writeTerminal(ws, `\r\n\x1b[31mSSH 连接失败：${err.message}\x1b[0m\r\n`);
    });
    ssh.on('close', () => {
        writeTerminal(ws, '\r\n\x1b[33mSSH 连接已断开。\x1b[0m\r\n');
    });

    ssh.connect({
        host: config.host,
        port: config.port,
        username: config.username,
        privateKey: config.privateKey,
        passphrase: config.passphrase,
        readyTimeout: config.readyTimeout,
        keepaliveInterval: config.keepaliveInterval,
        keepaliveCountMax: config.keepaliveCountMax
    });
}

function handleTerminalMessage(ws, message) {
    const payload = parseTerminalMessage(message);

    if (payload.type === 'connect') {
        if (ws.terminalSsh) {
            writeTerminal(ws, '\r\n\x1b[33mSSH 已经在连接中。\x1b[0m\r\n');
            return;
        }
        connectSsh(ws, payload);
        return;
    }

    if (payload.type === 'resize') {
        ws.terminalShell?.setWindow(payload.rows, payload.cols, 0, 0);
        return;
    }

    if (payload.type === 'input') {
        ws.terminalShell?.write(payload.data);
    }
}

export function attachTerminalServer(server, sessionMiddleware) {
    const wss = new WebSocketServer({ noServer: true });

    server.on('upgrade', (req, socket, head) => {
        let pathname = '';
        try {
            pathname = new URL(req.url, 'http://localhost').pathname;
        } catch {
            socket.destroy();
            return;
        }

        if (pathname !== TERMINAL_WS_PATH) {
            return;
        }

        sessionMiddleware(req, {}, () => {
            if (!req.session?.user || req.session?.role !== 'admin') {
                socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
                socket.destroy();
                return;
            }

            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit('connection', ws, req);
            });
        });
    });

    wss.on('connection', (ws) => {
        writeTerminal(ws, '远程终端已准备就绪，正在等待自动连接。\r\n');
        ws.on('message', (message) => handleTerminalMessage(ws, message));
        ws.on('close', () => closeSsh(ws.terminalSsh, ws.terminalShell));
        ws.on('error', () => closeSsh(ws.terminalSsh, ws.terminalShell));
    });

    return wss;
}
