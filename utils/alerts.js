import { formatDateTime } from './time.js';

const ALERTS_CONTAINER_ID = 'alerts';
export const INSTALL_JOB_TIMEOUT_MS = 30 * 60 * 1000;

const installJobs = new Map();
const finalStates = new Set(['success', 'danger', 'warning']);

function nowFromOptions(options = {}) {
    return Number.isFinite(options.now) ? options.now : Date.now();
}

function jobsFor(sessionId) {
    if (!installJobs.has(sessionId)) {
        installJobs.set(sessionId, new Map());
    }
    return installJobs.get(sessionId);
}

function errorMessage(error) {
    if (!error) {
        return '未知错误';
    }
    return String(error.message || error).slice(0, 180);
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatTimestamp(value) {
    return formatDateTime(value);
}

function appendJobLog(job, message, now = Date.now()) {
    job.logs.push(`${formatTimestamp(now)} ${message}`);
    if (job.logs.length > 30) {
        job.logs = job.logs.slice(-30);
    }
}

function updateJob(job, state, type, message, options = {}) {
    const now = nowFromOptions(options);
    job.state = state;
    job.type = type;
    job.spinner = options.spinner ?? false;
    job.message = message;
    job.updatedAt = now;
    job.dismissedState = job.dismissedState === state ? null : job.dismissedState;
    appendJobLog(job, options.logMessage || message, now);
}

function markTimedOutJobs(sessionId, options = {}) {
    const jobs = installJobs.get(sessionId);
    if (!jobs) {
        return;
    }

    const now = nowFromOptions(options);
    for (const job of jobs.values()) {
        if (job.state !== 'installing') {
            continue;
        }

        if (now - job.startedAt <= INSTALL_JOB_TIMEOUT_MS) {
            continue;
        }

        updateJob(
            job,
            'warning',
            'warning',
            `${job.name} 安装超时，后台任务可能已经无响应，请检查安装日志或容器日志。`,
            {
                now,
                spinner: false,
                logMessage: `安装超过 ${Math.round(INSTALL_JOB_TIMEOUT_MS / 60000)} 分钟，已标记为超时`
            }
        );
    }
}

export function buildAlert(type, message, options = {}) {
    const spinner = options.spinner
        ? `<div class="spinner-border text-info nav-link">
                                <span class="visually-hidden">加载中...</span>
                            </div>`
        : '';
    const details = Array.isArray(options.details) && options.details.length
        ? `<details class="mt-1 small text-secondary">
                                <summary class="cursor-pointer">查看安装日志</summary>
                                <pre class="mt-2 mb-0 text-secondary text-start" style="white-space: pre-wrap;">${options.details.map(escapeHtml).join('\n')}</pre>
                            </details>`
        : '';

    return `<div class="alert alert-${type} alert-dismissible py-2 mb-0" role="alert" id="alert">
                        <div class="d-flex">
                            ${spinner}
                            <div>
                            &nbsp;&nbsp;${escapeHtml(message)}
                            ${details}
                            </div>
                        </div>
                        <button type="button" class="btn-close" data-hx-post="/dashboard/alert" data-hx-trigger="click" data-hx-target="#${ALERTS_CONTAINER_ID}" data-hx-swap="innerHTML" aria-label="关闭" style="padding-top: 0.5rem;"></button>
                    </div>`;
}

export function startInstallJob(sessionId, name, options = {}) {
    if (!sessionId || !name) {
        return;
    }

    const now = nowFromOptions(options);
    const job = {
        name,
        type: 'success',
        spinner: true,
        state: 'installing',
        message: `正在安装 ${name}，请稍候。`,
        startedAt: now,
        updatedAt: now,
        dismissedState: null,
        logs: []
    };
    appendJobLog(job, `开始安装 ${name}`, now);
    jobsFor(sessionId).set(name, job);
}

export function setInstallJobStep(sessionId, name, message, options = {}) {
    if (!sessionId || !name) {
        return;
    }

    const job = jobsFor(sessionId).get(name);
    if (!job || job.state !== 'installing') {
        return;
    }

    const now = nowFromOptions(options);
    job.message = `${message}：${name}`;
    job.updatedAt = now;
    appendJobLog(job, message, now);
}

export function completeInstallJob(sessionId, name, options = {}) {
    if (!sessionId || !name) {
        return;
    }

    const job = jobsFor(sessionId).get(name);
    if (!job) {
        return;
    }

    updateJob(job, 'success', 'success', `${name} 安装完成，可在仪表盘打开。`, {
        ...options,
        spinner: false
    });
}

export function failInstallJob(sessionId, name, error, options = {}) {
    if (!sessionId || !name) {
        return;
    }

    const job = jobsFor(sessionId).get(name);
    if (!job) {
        return;
    }

    updateJob(job, 'danger', 'danger', `${name} 安装失败：${errorMessage(error)}`, {
        ...options,
        spinner: false
    });
}

export function renderAlerts(sessionId, session, options = {}) {
    markTimedOutJobs(sessionId, options);

    const alerts = [];
    const jobs = installJobs.get(sessionId);

    if (jobs) {
        for (const job of jobs.values()) {
            if (job.dismissedState === job.state) {
                continue;
            }
            alerts.push(buildAlert(job.type, job.message, {
                spinner: job.spinner,
                details: job.logs
            }));
        }
    }

    if (session?.alert) {
        alerts.push(session.alert);
    }

    return alerts.join('');
}

export function dismissAlerts(sessionId, session) {
    if (session) {
        session.alert = '';
    }

    const jobs = installJobs.get(sessionId);
    if (!jobs) {
        return;
    }

    for (const [name, job] of jobs.entries()) {
        if (finalStates.has(job.state)) {
            jobs.delete(name);
        } else {
            job.dismissedState = job.state;
        }
    }
}

export function resetInstallJobs() {
    installJobs.clear();
}
