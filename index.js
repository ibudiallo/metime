const mustBeFunc = (fn) => {
    if (typeof fn !== 'function') {
        throw new TypeError('The callback must be a function');
    }
}

const timer = (fn, delay) => {
    mustBeFunc(fn);
    const id = setTimeout(fn, delay * 1000);
    return () => clearTimeout(id);
};

const wait = (delay) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(wait);
        }, delay * 1000);
    });
};

const nextSecond = (fn) => {
    const time = new Date();
    const delay = 1 - (time.getMilliseconds() / 1000);
    timer(fn, delay);
};

const nextMinute = (fn) => {
    const time = new Date();
    const delay = 60 - time.getSeconds() - (time.getMilliseconds() / 1000);
    timer(fn, delay);
};

const nextHour = (fn) => {
    const t = new Date();
    const delay = 3600 - (t.getMinutes() * 60)
        - (t.getSeconds())
        - (t.getMilliseconds() / 1000);
    return timer(fn, delay);
};

const at = (params, fn) => {
    if (!Array.isArray(params)) {
        throw new TypeError('The time parameters must be an array');
    }

    const [hour = 0, minute = 0, second = 0, millisecond = 0] = params;

    const limits = [
        [hour, 0, 23, 'hour'],
        [minute, 0, 59, 'minute'],
        [second, 0, 59, 'second'],
        [millisecond, 0, 999, 'millisecond'],
    ];

    for (const [value, minimum, maximum, name] of limits) {
        if (!Number.isInteger(value)) {
            throw new TypeError(`${name} must be an integer`);
        }
        if (value < minimum || value > maximum) {
            throw new RangeError(`${name} must be between ${minimum} and ${maximum}`);
        }
    }

    const now = new Date();
    const end = new Date(now);
    end.setHours(hour, minute, second, millisecond);

    let delay = (end.getTime() - now.getTime()) / 1000;
    if (delay < 0) {
        end.setDate(end.getDate() + 1);
        delay = (end.getTime() - now.getTime()) / 1000;
    }
    return timer(fn, delay);
};

export const Metime = {
    wait, timer, nextSecond, nextMinute, nextHour, at,
};