export type CancelTimer = () => void;
export type Callback = () => void;
export type WaitFunction = (delay: number) => Promise<WaitFunction>;
export type AtTime = readonly [
    hour?: number,
    minute?: number,
    second?: number,
    millisecond?: number,
];

export interface MetimeAPI {
    wait: WaitFunction;
    timer: (callback: Callback, delay: number) => CancelTimer;
    nextSecond: (callback: Callback) => void;
    nextMinute: (callback: Callback) => void;
    nextHour: (callback: Callback) => CancelTimer;
    at: (time: AtTime, callback: Callback) => CancelTimer;
}

export declare const Metime: MetimeAPI;
