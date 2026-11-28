import { useEffect, useEffectEvent, useState } from "react";

type TimerProps = {
  durationSeconds: number;
  onEnd: () => void;
};


function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function Timer({durationSeconds, onEnd}: TimerProps) {
    const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);
    
    const handleEnd = useEffectEvent(onEnd);

    useEffect(() => {
        const endsAt = Date.now() + durationSeconds * 1000;
        const id = setInterval(() => {
            const remaining = Date.now() >= endsAt ? 0 : Math.ceil((endsAt - Date.now()) / 1000);
            setRemainingSeconds(remaining);
            if (Date.now() >= endsAt) {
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