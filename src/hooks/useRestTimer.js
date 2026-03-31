import { useEffect, useMemo, useState } from 'react';

export function useRestTimer(defaultSeconds = 90) {
  const [durationSeconds, setDurationSeconds] = useState(defaultSeconds);
  const [secondsLeft, setSecondsLeft] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setIsRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = String(secondsLeft % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }, [secondsLeft]);

  const start = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(durationSeconds);
    }

    setIsRunning(true);
  };

  const stop = () => {
    setIsRunning(false);
  };

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(durationSeconds);
  };

  const selectPreset = (nextDuration) => {
    setDurationSeconds(nextDuration);
    setSecondsLeft(nextDuration);
    setIsRunning(false);
  };

  return {
    durationSeconds,
    formattedTime,
    isRunning,
    reset,
    selectPreset,
    start,
    stop,
  };
}
