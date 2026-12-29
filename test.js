import test from 'node:test';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { Metime } from './index.js';

const captureScheduledTimer = (schedule) => {
    const NativeDate = globalThis.Date;
    const nativeSetTimeout = globalThis.setTimeout;
    const now = new NativeDate(2020, 0, 1, 12, 34, 56, 250);
    let scheduled;

    globalThis.Date = class extends NativeDate {
        constructor(...args) {
            super(...(args.length === 0 ? [now.getTime()] : args));
        }
    };
    globalThis.setTimeout = (callback, delay) => {
        scheduled = { callback, delay };
        return 1;
    };

    try {
        const result = schedule();
        return { ...scheduled, result };
    } finally {
        globalThis.Date = NativeDate;
        globalThis.setTimeout = nativeSetTimeout;
    }
};

describe('wait resolves with the wait function', async () => {
    const result = await Metime.wait(0.001);
    assert.equal(result, Metime.wait);
});

describe('timer invokes the callback and returns a cancellation function', () => {
    let calls = 0;
    const cancel = Metime.timer(() => {
        calls += 1;
    }, 0.01);

    assert.equal(typeof cancel, 'function');
    cancel();
    assert.equal(calls, 0);
});

describe("next", () => {
    it('Second should schedule at the next second boundary', () => {
        const callback = () => { };
        const scheduled = captureScheduledTimer(() => Metime.nextSecond(callback));

        assert.equal(scheduled.callback, callback);
        assert.equal(scheduled.delay, 750);
    });

    it('Minute should schedule at the next minute boundary', () => {
        const callback = () => { };
        const scheduled = captureScheduledTimer(() => Metime.nextMinute(callback));

        assert.equal(scheduled.callback, callback);
        assert.equal(scheduled.delay, 3750);
    });

    it('Hour should schedule at the next hour boundary and return a cancellation function', () => {
        const callback = () => { };
        const scheduled = captureScheduledTimer(() => Metime.nextHour(callback));

        assert.equal(scheduled.callback, callback);
        assert.equal(scheduled.delay, 1503750);
        assert.equal(typeof scheduled.result, 'function');
    });
})


describe('at', () => {
    it("should schedule a callback and returns a cancellation function'", () => {
        const cancel = Metime.at([], () => { });
        assert.equal(typeof cancel, 'function');
        cancel();
    });

    it('should schedule a time that has passed for the same time the next day', () => {
        const callback = () => { };
        const scheduled = captureScheduledTimer(
            () => Metime.at([12, 34, 55], callback),
        );

        assert.equal(scheduled.callback, callback);
        assert.equal(scheduled.delay, 86398750);
        assert.equal(typeof scheduled.result, 'function');
    });

    test('should validate hour, minute, second, and millisecond types', () => {
        assert.throws(
            () => Metime.at(['12', 0], () => { }),
            { name: 'TypeError', message: 'hour must be an integer' },
        );
        assert.throws(
            () => Metime.at([12, 1.5], () => { }),
            { name: 'TypeError', message: 'minute must be an integer' },
        );
        assert.throws(
            () => Metime.at([12, 0, '0'], () => { }),
            { name: 'TypeError', message: 'second must be an integer' },
        );
        assert.throws(
            () => Metime.at([12, 0, 0, '100'], () => { }),
            { name: 'TypeError', message: 'millisecond must be an integer' },
        );
    });

    it('should reject out-of-range parameters', () => {
        assert.throws(
            () => Metime.at([-1, 0], () => { }),
            { name: 'RangeError', message: 'hour must be between 0 and 23' },
        );
        assert.throws(
            () => Metime.at([24, 0], () => { }),
            { name: 'RangeError', message: 'hour must be between 0 and 23' },
        );
        assert.throws(
            () => Metime.at([12, 60], () => { }),
            { name: 'RangeError', message: 'minute must be between 0 and 59' },
        );
        assert.throws(
            () => Metime.at([12, 0, 60], () => { }),
            { name: 'RangeError', message: 'second must be between 0 and 59' },
        );
        assert.throws(
            () => Metime.at([12, 0, 0, 1000], () => { }),
            { name: 'RangeError', message: 'millisecond must be between 0 and 999' },
        );
    });

    it('should require a function callback', () => {
        assert.throws(
            () => Metime.at([12, 0], null),
            { name: 'TypeError', message: 'The callback must be a function' },
        );
    });

    it('should require an array of time parameters', () => {
        assert.throws(
            () => Metime.at(null, () => { }),
            { name: 'TypeError', message: 'The time parameters must be an array' },
        );
    });

});

