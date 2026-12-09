"use client";

import { useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

export default function Timer({ minutes }: { minutes: number }) {
  const start = minutes * 60 * 1000
  const [time, setTime] = useState(start);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || time <= 0) return;

    const interval = setTimeout(() => {
      const nextTime = Math.max(0, time - 1000);

      setTime(nextTime);

      if (nextTime === 0) {
        setRunning(false);

        const audio = new Audio("/bell.mp3");
        audio.play().catch(console.error);
      }
    }, 1000);

    return () => clearTimeout(interval);
  }, [running, time]);  

  const reset = () => {
    setRunning(false);
    setTime(minutes * 60 * 1000);

  };

  const mins = Math.floor(time / 60000);
  const secs = Math.floor((time % 60000) / 1000);

  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <div className="flex w-full items-center justify-between py-2">
      <span className="font-mono text-3xl font-medium tabular-nums">
        {formattedTime}
      </span>
      <div className="flex gap-2">
      { time < start && (
        <Button
          variant="outline"
          size="icon"
          className="size-14 rounded-full"
          onClick={reset}
          aria-label="Reset timer"
        >
          <RotateCcw className="size-6" />
        </Button>
      )}
        <Button
          size="icon"
          className="size-14 rounded-full border-primary border-4 bg-transparent"
          onClick={() => setRunning(prev => !prev)}
          disabled={time === 0}
          aria-label={running ? "Pause timer" : "Start timer"}
        >
          {running && time > 0 ? (
            <Pause className="size-6 stroke-primary fill-primary" />
          ) : (
            <Play className="size-6 stroke-primary fill-primary" />
          )}
        </Button>
      </div>
    </div>
  );
}
