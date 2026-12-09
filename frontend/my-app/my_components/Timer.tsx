"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Timer({ minutes }: { minutes: number }) {
  const start = minutes * 60 * 1000;

  const [time, setTime] = useState(start);
  const [running, setRunning] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const bellPlayedRef = useRef(false);

  // Initialize audio and start timer
  const startTimer = async () => {
    if (time <= 0) return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }

      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      setRunning(true);
    } catch (error) {
      console.error("Audio initialization failed:", error);
      setRunning(true);
    }
  };

  // Play bell
  const playBell = async () => {
    try {
      const context = audioContextRef.current;
      if (!context) return;

      if (context.state === "suspended") {
        await context.resume();
      }

      const response = await fetch("/bell.mp3");
      if (!response.ok) throw new Error("Failed to load bell.mp3");

      const buffer = await response.arrayBuffer();
      const audioBuffer = await context.decodeAudioData(buffer);

      const source = context.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(context.destination);
      source.start(0);
    } catch (error) {
      console.error("Audio playback failed:", error);
    }
  };

  // Countdown
  useEffect(() => {
    if (!running || time <= 0) return;

    const timeout = setTimeout(() => {
      setTime((prev) => {
        const next = Math.max(0, prev - 1000);

        if (next === 0) {
          setRunning(false);

          if (!bellPlayedRef.current) {
            bellPlayedRef.current = true;
            void playBell();
          }
        }

        return next;
      });
    }, 1000);

    return () => clearTimeout(timeout);
  }, [running, time]);

  // Reset
  const reset = () => {
    setRunning(false);
    setTime(start);
    bellPlayedRef.current = false;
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
        {time < start && (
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
          onClick={() => {
            if (running) {
              setRunning(false);
            } else {
              void startTimer();
            }
          }}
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

