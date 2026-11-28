import { useEffect, useEffectEvent, useState } from "react";

type TimerProps = {
  durationSeconds: number;
  onEnd: () => void;
};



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
            {remainingSeconds} seconds remaining
        </div>
    )}