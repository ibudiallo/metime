# metime

Small time-scheduling helpers for animations, timed activities, and chained
events.

`metime` started as a utility for a web app I built for my kids, where many
parts of the page use timers. It includes helpers for scheduling work relative
to clock boundaries, so independent displays can stay in sync instead of
drifting because their timers started at different points in the app lifecycle.

## Install

```sh
npm install metime
```

## Usage

```js
import { Metime } from 'metime';
```

All delay values are in **seconds**.

### Schedule a one-off timer

`timer(callback, delay)` schedules a callback after the given delay and returns
a function that cancels the timer.

```js
const cancel = Metime.timer(() => {
  console.log('Time is up!');
}, 3);

// If it is no longer needed:
cancel();
```

### Wait before continuing

`wait(delay)` returns a promise that resolves after the delay with the `wait`
function, so it can be used to chain additional delays.

```js
Metime.wait(1)
  .then((wait) => {
    doStuff();
    return wait(2);
  })
  .then(() => {
    doMoreStuffAndOver();
  });
```

### Keep independent clocks in sync

`nextSecond(callback)` schedules a callback at the next whole-second boundary.
Each call is aligned to the clock, rather than to when that particular timer
was started. This is useful for multiple independent displays that should tick
together.

```js
function updateFirstClock() {
  firstClock.textContent = new Date().toLocaleTimeString();
  Metime.nextSecond(updateFirstClock);
}

function updateSecondClock() {
  secondClock.textContent = new Date().toLocaleTimeString();
  Metime.nextSecond(updateSecondClock);
}

Metime.nextSecond(updateFirstClock);
Metime.nextSecond(updateSecondClock);
```

The callbacks above schedule themselves again to keep ticking. `nextSecond`
only schedules one callback per call. Since it aligns to the next clock
boundary, separately started callbacks remain synchronized. As with other
JavaScript timers, execution can be delayed by a busy or throttled event loop.

### Schedule at the next minute or hour

`nextMinute(callback)` and `nextHour(callback)` schedule a callback at the
next minute or hour boundary, respectively.

```js
Metime.nextMinute(() => {
  refreshMinuteSummary();
});

const cancelHourlyUpdate = Metime.nextHour(() => {
  refreshHourlySummary();
});
```

`nextHour` returns a cancellation function. The current `nextSecond` and
`nextMinute` helpers do not return one.

### Schedule at a local time of day

`at([hour, minute, second, millisecond], callback)` schedules a callback for
the specified local time. Values default to zero, so the array can be shortened.
If the requested time has passed when `at()` is called, it schedules for that
same local time on the next calendar day. It returns a cancellation function.

```js
const cancelBedtimeReminder = Metime.at([20, 30], () => {
  showBedtimeReminder();
});

// Cancel it if the reminder is no longer needed:
cancelBedtimeReminder();
```

Valid ranges are hours `0–23`, minutes and seconds `0–59`, and milliseconds
`0–999`. Each supplied value must be an integer.

### Chain an animation, a pause, and another animation

An animation helper can return a promise that fulfills with `Metime.wait` when
the animation finishes. That lets you clean up immediately after the first
animation, pause, and then start the next one:

```js
animation('bounce', 0.3)
  .then((wait) => {
    // The bounce has finished; remove its temporary styles or elements.
    doCleanup();
    return wait(1);
  })
  .then(() => {
    // Start the next animation after the one-second pause.
    return animation('wave', 0.4);
  })
  .then(() => {
    showFinishedState();
  });
```

## Available functions

- `Metime.wait(delay)` — returns a promise that resolves with the `wait`
  function, allowing additional delays to be chained.
- `Metime.timer(callback, delay)` — schedules a callback after a delay and
  returns a cancellation function.
- `Metime.nextSecond(callback)` — schedules a callback at the next second
  boundary.
- `Metime.nextMinute(callback)` — schedules a callback at the next minute
  boundary.
- `Metime.nextHour(callback)` — schedules a callback at the next hour boundary
  and returns a cancellation function.
- `Metime.at([hour, minute, second, millisecond], callback)` — schedules at a
  local time of day (the next day if that time has passed) and returns a
  cancellation function.

All delay values are in seconds. The time values accepted by `Metime.at` are
local time; hour, minute, second, and millisecond values default to zero.