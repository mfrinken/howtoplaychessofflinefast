import React, { useEffect, useRef, useState } from "react";
import Timer from "./Timer";

const getNow = () =>
    typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();

const toTotalMs = (minutes, seconds, milliSeconds) =>
    (Number(minutes) || 0) * 60_000 + (Number(seconds) || 0) * 1000 + (Number(milliSeconds) || 0) * 10;

const splitTime = (totalMs) => ({
    minutes: Math.floor(totalMs / 60_000),
    seconds: Math.floor((totalMs % 60_000) / 1000),
    milliSeconds: Math.floor((totalMs % 1000) / 10),
});

const sameTime = (a, b) =>
    a.minutes === b.minutes && a.seconds === b.seconds && a.milliSeconds === b.milliSeconds;

function Countdown(props) {
    // props.minutes === [minutes, setMinutes], etc.
    const minutesTuple = props.minutes || [0, () => {}];
    const secondsTuple = props.seconds || [0, () => {}];
    const milliTuple = props.milliSeconds || [0, () => {}];
    const isRunningTuple = props.isRunning || [false, () => {}];

    const [minutes, setMinutes] = minutesTuple;
    const [seconds, setSeconds] = secondsTuple;
    const [milliSeconds, setMilliSeconds] = milliTuple;
    const [isRunning, setIsRunning] = isRunningTuple;

    const initialParts = {
        minutes: Number(minutes) || 0,
        seconds: Number(seconds) || 0,
        milliSeconds: Number(milliSeconds) || 0,
    };
    const initialTimeLeft = toTotalMs(initialParts.minutes, initialParts.seconds, initialParts.milliSeconds);

    const [timeLeft, setTimeLeft] = useState(initialTimeLeft);
    const timeLeftRef = useRef(initialTimeLeft);
    const endTimeRef = useRef(null);
    const lastSyncedRef = useRef(initialParts);
    const prevPropsRef = useRef(initialParts);
    const latestPropsRef = useRef(initialParts);
    latestPropsRef.current = {
        minutes: Number(minutes) || 0,
        seconds: Number(seconds) || 0,
        milliSeconds: Number(milliSeconds) || 0,
    };

    const [showEndScreen, setShowEndScreen] = useState({
        show: false,
        message: "Time is up!",
    });

    // Sync timeLeft when parent updates inputs externally (e.g. reset) while stopped,
    // without overwriting exact sub-centisecond remaining time after a pause.
    useEffect(() => {
        const propParts = latestPropsRef.current;
        const propsChanged = !sameTime(propParts, prevPropsRef.current);
        prevPropsRef.current = propParts;

        if (!isRunning && propsChanged && !sameTime(propParts, lastSyncedRef.current)) {
            const updated = toTotalMs(propParts.minutes, propParts.seconds, propParts.milliSeconds);
            timeLeftRef.current = updated;
            lastSyncedRef.current = propParts;
            setTimeLeft(updated);
            if (updated > 0) {
                setShowEndScreen((prevScreen) =>
                    prevScreen.show ? { ...prevScreen, show: false } : prevScreen
                );
            }
        }
    }, [minutes, seconds, milliSeconds, isRunning]);

    // Run the clock against a monotonic deadline so throttling/jitter cannot cause drift
    useEffect(() => {
        if (!isRunning) {
            return undefined;
        }

        const syncParentTime = (parts) => {
            const prev = lastSyncedRef.current;
            if (prev.minutes !== parts.minutes) setMinutes(parts.minutes);
            if (prev.seconds !== parts.seconds) setSeconds(parts.seconds);
            if (prev.milliSeconds !== parts.milliSeconds) setMilliSeconds(parts.milliSeconds);
            lastSyncedRef.current = parts;
        };

        setShowEndScreen((prevScreen) =>
            prevScreen.show ? { ...prevScreen, show: false } : prevScreen
        );
        endTimeRef.current = getNow() + timeLeftRef.current;

        const interval = setInterval(() => {
            if (endTimeRef.current === null) {
                return;
            }

            const updated = Math.max(endTimeRef.current - getNow(), 0);
            timeLeftRef.current = updated;
            setTimeLeft(updated);
            syncParentTime(splitTime(updated));

            if (updated === 0) {
                clearInterval(interval);
                endTimeRef.current = null;
                setIsRunning(false);
                setShowEndScreen({ show: true, message: "Time is up!" });
            }
        }, 10);

        return () => {
            clearInterval(interval);
            if (endTimeRef.current === null) {
                return;
            }

            const remaining = Math.max(endTimeRef.current - getNow(), 0);
            endTimeRef.current = null;

            // Only flush remaining time on pause/turn-switch; skip if parent already changed props (e.g. reset)
            const parentChangedExternally = !sameTime(latestPropsRef.current, prevPropsRef.current);

            if (!parentChangedExternally) {
                timeLeftRef.current = remaining;
                setTimeLeft(remaining);
                syncParentTime(splitTime(remaining));
            }
        };
    }, [isRunning, setMinutes, setSeconds, setMilliSeconds, setIsRunning]);

    // sanitize helper
    const sanitizeNumber = (raw) => {
        if (raw === undefined || raw === null) return 0;
        const s = String(raw).replace(/\D/g, "");
        return s === "" ? 0 : parseInt(s, 10);
    };

    const applyManualEdit = (nextMinutes, nextSeconds) => {
        const nextMilli = latestPropsRef.current.milliSeconds;
        const updated = toTotalMs(nextMinutes, nextSeconds, nextMilli);
        timeLeftRef.current = updated;
        lastSyncedRef.current = {
            minutes: nextMinutes,
            seconds: nextSeconds,
            milliSeconds: nextMilli,
        };
        if (isRunning && endTimeRef.current !== null) {
            endTimeRef.current = getNow() + updated;
        }
        setTimeLeft(updated);
        setShowEndScreen((prevScreen) =>
            prevScreen.show ? { ...prevScreen, show: false } : prevScreen
        );
    };

    // Handlers update both the parent states and the internal timeLeft (so the clock reflects edits immediately)
    const changeSeconds = (e) => {
        const val = sanitizeNumber(e.target.value);
        const sanitized = Math.min(59, Math.max(0, val));
        applyManualEdit(latestPropsRef.current.minutes, sanitized);
        setSeconds(sanitized);
    };

    const changeMinutes = (e) => {
        const val = sanitizeNumber(e.target.value);
        const sanitized = Math.max(0, val);
        applyManualEdit(sanitized, latestPropsRef.current.seconds);
        setMinutes(sanitized);
    };

    const { minutes: displayMinutes, seconds: displaySeconds, milliSeconds: displayMilli } = splitTime(timeLeft);

    return (
        <div>
            {showEndScreen.show && <h1 className="title">{showEndScreen.message}</h1>}

            <Timer
                milliSeconds={displayMilli}
                seconds={displaySeconds}
                minutes={displayMinutes}
                changeSeconds={changeSeconds}
                changeMinutes={changeMinutes}
            />
        </div>
    );
}

export default Countdown;
