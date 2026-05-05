import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAlert,
  completeInstallJob,
  dismissAlerts,
  failInstallJob,
  INSTALL_JOB_TIMEOUT_MS,
  renderAlerts,
  resetInstallJobs,
  setInstallJobStep,
  startInstallJob
} from '../utils/alerts.js';

test('buildAlert targets the shared alert container when dismissed', () => {
  const alert = buildAlert('success', '正在安装 navidrome，完成后会自动显示在仪表盘。');

  assert.match(alert, /id="alert"/);
  assert.match(alert, /data-hx-post="\/dashboard\/alert"/);
  assert.match(alert, /data-hx-target="#alerts"/);
  assert.match(alert, /data-hx-swap="innerHTML"/);
});

test('renderAlerts keeps active install feedback visible until the job completes', () => {
  resetInstallJobs();
  startInstallJob('session-a', 'navidrome');

  const installing = renderAlerts('session-a', {});

  assert.match(installing, /正在安装 navidrome/);
  assert.match(installing, /spinner-border/);

  completeInstallJob('session-a', 'navidrome');
  const completed = renderAlerts('session-a', {});

  assert.match(completed, /navidrome 安装完成/);
  assert.doesNotMatch(completed, /spinner-border/);
});

test('renderAlerts shows install failures instead of hiding the alert', () => {
  resetInstallJobs();
  startInstallJob('session-a', 'nginx-proxy-manager');

  failInstallJob('session-a', 'nginx-proxy-manager', new Error('pull failed'));
  const failed = renderAlerts('session-a', {});

  assert.match(failed, /nginx-proxy-manager 安装失败/);
  assert.match(failed, /pull failed/);
});

test('dismissAlerts clears session alerts and completed install alerts', () => {
  resetInstallJobs();
  const session = { alert: '' };
  startInstallJob('session-a', 'active-app');
  startInstallJob('session-a', 'done-app');
  completeInstallJob('session-a', 'done-app');

  dismissAlerts('session-a', session);
  const html = renderAlerts('session-a', session);

  assert.doesNotMatch(html, /正在安装 active-app/);
  assert.doesNotMatch(html, /done-app 安装完成/);
});

test('dismissAlerts hides active install alerts until their state changes', () => {
  resetInstallJobs();
  const session = { alert: '' };
  startInstallJob('session-a', 'dockge');

  dismissAlerts('session-a', session);
  const hidden = renderAlerts('session-a', session);
  assert.doesNotMatch(hidden, /正在安装 dockge/);

  completeInstallJob('session-a', 'dockge');
  const completed = renderAlerts('session-a', session);
  assert.match(completed, /dockge 安装完成/);
});

test('renderAlerts marks stale installs as timed out instead of showing endless installing', () => {
  resetInstallJobs();
  const now = Date.parse('2026-05-04T02:00:00+08:00');
  startInstallJob('session-a', 'filebrowser', { now });

  const stale = renderAlerts('session-a', {}, {
    now: now + INSTALL_JOB_TIMEOUT_MS + 1
  });

  assert.match(stale, /filebrowser 安装超时/);
  assert.match(stale, /后台任务可能已经无响应/);
  assert.doesNotMatch(stale, /spinner-border/);
});

test('renderAlerts includes expandable install steps for troubleshooting', () => {
  resetInstallJobs();
  startInstallJob('session-a', 'filebrowser', {
    now: Date.parse('2026-05-04T02:00:00+08:00')
  });
  setInstallJobStep('session-a', 'filebrowser', '正在拉取镜像');

  const html = renderAlerts('session-a', {});

  assert.match(html, /查看安装日志/);
  assert.match(html, /开始安装 filebrowser/);
  assert.match(html, /正在拉取镜像/);
});

test('install log timestamps use Asia Shanghai time even when the host timezone is UTC', () => {
  resetInstallJobs();
  const previousTz = process.env.TZ;
  process.env.TZ = 'UTC';

  try {
    const now = Date.parse('2026-05-04T07:17:52Z');
    startInstallJob('session-a', 'qbittorrent', { now });

    const html = renderAlerts('session-a', {});

    assert.match(html, /2026\/5\/4 15:17:52 开始安装 qbittorrent/);
    assert.doesNotMatch(html, /2026\/5\/4 07:17:52/);
  } finally {
    if (previousTz === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = previousTz;
    }
  }
});
