const DEFAULT_TIME_ZONE = 'Asia/Shanghai';

export function appTimeZone() {
    const configuredTimeZone = process.env.APP_TIMEZONE || DEFAULT_TIME_ZONE;

    try {
        new Intl.DateTimeFormat('zh-CN', { timeZone: configuredTimeZone }).format(new Date());
        return configuredTimeZone;
    } catch {
        return DEFAULT_TIME_ZONE;
    }
}

export function formatDateTime(value) {
    return new Date(value).toLocaleString('zh-CN', {
        hour12: false,
        timeZone: appTimeZone()
    });
}
