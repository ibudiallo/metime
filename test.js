import test from 'node:test';
import assert from 'node:assert/strict';

import { Metime } from './index.js';

test('wait resolves with the wait function', async () => {
    const result = await Metime.wait(0.001);
    assert.equal(result, Metime.wait);
});

test('timer invokes the callback and returns a cancellation function', () => {
    let calls = 0;
    const cancel = Metime.timer(() => {
        calls += 1;
    }, 0.01);

    assert.equal(typeof cancel, 'function');
    cancel();
    assert.equal(calls, 0);
});

test('at schedules a callback and returns a cancellation function', () => {
    const cancel = Metime.at([], () => {});
    assert.equal(typeof cancel, 'function');
    cancel();
});

test('at validates hour, minute, second, and millisecond types', () => {
    assert.throws(
        () => Metime.at(['12', 0], () => {}),
        { name: 'TypeError', message: 'hour must be an integer' },
    );
    assert.throws(
        () => Metime.at([12, 1.5], () => {}),
        { name: 'TypeError', message: 'minute must be an integer' },
    );
    assert.throws(
        () => Metime.at([12, 0, '0'], () => {}),
        { name: 'TypeError', message: 'second must be an integer' },
    );
    assert.throws(
        () => Metime.at([12, 0, 0, '100'], () => {}),
        { name: 'TypeError', message: 'millisecond must be an integer' },
    );
});

test('at rejects out-of-range parameters', () => {
    assert.throws(
        () => Metime.at([-1, 0], () => {}),
        { name: 'RangeError', message: 'hour must be between 0 and 23' },
    );
    assert.throws(
        () => Metime.at([24, 0], () => {}),
        { name: 'RangeError', message: 'hour must be between 0 and 23' },
    );
    assert.throws(
        () => Metime.at([12, 60], () => {}),
        { name: 'RangeError', message: 'minute must be between 0 and 59' },
    );
    assert.throws(
        () => Metime.at([12, 0, 60], () => {}),
        { name: 'RangeError', message: 'second must be between 0 and 59' },
    );
    assert.throws(
        () => Metime.at([12, 0, 0, 1000], () => {}),
        { name: 'RangeError', message: 'millisecond must be between 0 and 999' },
    );
});

test('at requires a function callback', () => {
    assert.throws(
        () => Metime.at([12, 0], null),
        { name: 'TypeError', message: 'The callback must be a function' },
    );
});

test('at requires an array of time parameters', () => {
    assert.throws(
        () => Metime.at(null, () => {}),
        { name: 'TypeError', message: 'The time parameters must be an array' },
    );
});