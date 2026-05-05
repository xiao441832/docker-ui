import { Terminal } from '/vendor/@xterm/xterm/lib/xterm.mjs';
import { FitAddon } from '/vendor/@xterm/addon-fit/lib/addon-fit.mjs';

const reconnectButton = document.getElementById('terminal-reconnect-button');
const disconnectButton = document.getElementById('terminal-disconnect-button');
const statusEl = document.getElementById('terminal-status');
const terminalEl = document.getElementById('terminal');

let socket = null;

const term = new Terminal({
  cursorBlink: true,
  convertEol: true,
  fontFamily: 'Consolas, Menlo, Monaco, "Courier New", monospace',
  fontSize: 14,
  theme: {
    background: '#071521',
    foreground: '#d9e6f2',
    cursor: '#e6f2ff',
    selectionBackground: '#215a8f',
    black: '#071521',
    blue: '#3b82f6',
    cyan: '#22d3ee',
    green: '#22c55e',
    magenta: '#a855f7',
    red: '#ef4444',
    white: '#d9e6f2',
    yellow: '#f59e0b'
  }
});

const fitAddon = new FitAddon();
term.loadAddon(fitAddon);
term.open(terminalEl);
term.writeln('远程终端正在自动连接。');

function setStatus(text) {
  statusEl.textContent = text;
}

function setConnected(connected) {
  reconnectButton.disabled = connected;
  disconnectButton.disabled = !connected;
}

function fitAndNotify() {
  fitAddon.fit();
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: 'resize',
      cols: term.cols,
      rows: term.rows
    }));
  }
}

function websocketUrl() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/terminal/ws`;
}

function closeSocket() {
  if (socket) {
    socket.close();
    socket = null;
  }
}

function connectTerminal() {
  closeSocket();
  term.clear();
  term.writeln('正在打开 WebSocket 通道...');
  setStatus('正在连接');
  setConnected(true);

  socket = new WebSocket(websocketUrl());

  socket.addEventListener('open', () => {
    fitAndNotify();
    socket.send(JSON.stringify({
      type: 'connect',
      cols: term.cols,
      rows: term.rows
    }));
    setStatus('已连接 WebSocket，正在使用密钥认证 SSH');
  });

  socket.addEventListener('message', (event) => {
    term.write(String(event.data));
  });

  socket.addEventListener('error', () => {
    term.writeln('\r\n\x1b[31mWebSocket 连接异常。\x1b[0m');
    setStatus('连接异常');
  });

  socket.addEventListener('close', () => {
    setConnected(false);
    setStatus('已断开');
    term.writeln('\r\n\x1b[33m终端连接已关闭。\x1b[0m');
    socket = null;
  });
}

term.onData((data) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: 'input',
      data
    }));
  }
});

term.onResize(({ cols, rows }) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: 'resize',
      cols,
      rows
    }));
  }
});

reconnectButton.addEventListener('click', () => connectTerminal());

disconnectButton.addEventListener('click', () => {
  closeSocket();
});

const resizeObserver = new ResizeObserver(() => fitAndNotify());
resizeObserver.observe(terminalEl);
window.addEventListener('resize', fitAndNotify);
setTimeout(fitAndNotify, 0);
setTimeout(connectTerminal, 50);
