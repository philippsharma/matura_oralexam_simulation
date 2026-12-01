import { useEffect, useEffectEvent, useState } from "react";

type TimerProps = {
  durationSeconds: number;
  onEnd: () => void;
  alerts?: {
    atSecondsLeft: number;
    onReach: (remaining: number) => void;
  }[]
};


function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function Timer({durationSeconds, onEnd, alerts=[]}: TimerProps) {
    const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);
    const sorted = [...alerts].sort((a, b) => b.atSecondsLeft - a.atSecondsLeft);

    const handleEnd = useEffectEvent(onEnd);
    const handleAlerts = useEffectEvent((remaining: number, next: number) => {
        while (next < sorted.length && remaining <= sorted[next].atSecondsLeft) {
            sorted[next].onReach(remaining);
            next++;
        }
        return next;
    });

    useEffect(() => {
        const endsAt = Date.now() + durationSeconds * 1000;
        let next = 0;
        const id = setInterval(() => {
            const currentTime = Date.now();
            const remaining = currentTime >= endsAt ? 0 : Math.ceil((endsAt - currentTime) / 1000);
            setRemainingSeconds(remaining);
            next = handleAlerts(remaining, next);
            if (currentTime >= endsAt) {
                clearInterval(id);
                handleEnd();
            }
        }, 1000);

        return () => clearInterval(id);
    }, [durationSeconds]);
    return (
        <div>
            {formatTime(remainingSeconds)}
        </div>
    )}