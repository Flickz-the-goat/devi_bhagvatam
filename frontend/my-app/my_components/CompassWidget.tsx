"use client";

import { cn } from "cn";
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";

const CX = 100;
const CY = 100;
const R = 77;
const TICK_COUNT = 72;

const CARDINAL_LABELS = [
  { text: "N", deg: 0 },
  { text: "E", deg: 90 },
  { text: "S", deg: 180 },
  { text: "W", deg: 270 },
] as const;

type DeviceOrientationWithCompass = DeviceOrientationEvent & {
  webkitCompassHeading?: number;
};

type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>;
};

function normalizeHeading(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}

function svgCoord(value: number) {
  return Number(value.toFixed(2));
}

function getDirection(degrees: number) {
  const directions = [
    "N",
    "NE",
    "E",
    "SE",
    "S",
    "SW",
    "W",
    "NW",
  ];

  return directions[
    Math.round(normalizeHeading(degrees) / 45) % 8
  ];
}

function readHeading(event: DeviceOrientationEvent): number | null {
  const e = event as DeviceOrientationWithCompass;

  // iOS Safari
  if (
    typeof e.webkitCompassHeading === "number" &&
    Number.isFinite(e.webkitCompassHeading)
  ) {
    return normalizeHeading(e.webkitCompassHeading);
  }

  // Absolute orientation
  if (
    event.absolute &&
    typeof event.alpha === "number" &&
    Number.isFinite(event.alpha)
  ) {
    return normalizeHeading(360 - event.alpha);
  }

  return null;
}

function CompassFace() {
  return (
    <g aria-hidden="true">
      {Array.from({ length: TICK_COUNT }, (_, tick) => {
        const deg = tick * (360 / TICK_COUNT);
        const rad = ((deg - 90) * Math.PI) / 180;

        const major = deg % 30 === 0;
        const medium = deg % 10 === 0;

        const inner = R - (major ? 11 : medium ? 7 : 3);
        const outer = R - 1;

        return (
          <line
            key={tick}
            x1={svgCoord(CX + inner * Math.cos(rad))}
            y1={svgCoord(CY + inner * Math.sin(rad))}
            x2={svgCoord(CX + outer * Math.cos(rad))}
            y2={svgCoord(CY + outer * Math.sin(rad))}
            stroke="currentColor"
            strokeWidth={major ? 1.8 : medium ? 1.2 : 0.8}
            strokeLinecap="round"
            opacity={major ? 0.9 : medium ? 0.55 : 0.25}
          />
        );
      })}

      {CARDINAL_LABELS.map(({ text, deg }) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const lr = R - 22;

        return (
          <text
            key={text}
            x={svgCoord(CX + lr * Math.cos(rad))}
            y={svgCoord(CY + lr * Math.sin(rad))}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="currentColor"
            fontSize="12"
            fontWeight="600"
          >
            {text}
          </text>
        );
      })}
    </g>
  );
}

function CompassNeedle() {
  return (
    <g aria-hidden="true">
      {/* North */}
      <path
        d="M100 42 L106 100 L100 94 L94 100 Z"
        fill="#FF453A"
      />

      {/* South */}
      <path
        d="M100 158 L94 100 L100 106 L106 100 Z"
        fill="currentColor"
        opacity="0.65"
      />

      {/* Pivot */}
      <circle
        cx="100"
        cy="100"
        r="5"
        fill="currentColor"
      />

      <circle
        cx="100"
        cy="100"
        r="2"
        fill="#FF453A"
      />
    </g>
  );
}

export type CompassWidgetProps = Readonly<
  {
    heading?: number;
  } & ComponentPropsWithoutRef<"div">
>;

export const CompassWidget = forwardRef<
  HTMLDivElement,
  CompassWidgetProps
>(({ className, heading: fallbackHeading = 0, ...props }, ref) => {
  const [heading, setHeading] = useState(
    normalizeHeading(fallbackHeading),
  );

  const [supported, setSupported] = useState(true);
  const [permissionRequired, setPermissionRequired] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [active, setActive] = useState(false);

  const listeningRef = useRef(false);
  const eventNameRef = useRef<
    "deviceorientationabsolute" | "deviceorientation"
  >("deviceorientation");

  const onOrientation = useCallback((event: DeviceOrientationEvent) => {
    const next = readHeading(event);

    if (next === null) return;

    setHeading((previous) => {
      // Avoid unnecessary React renders from tiny sensor fluctuations.
      if (Math.abs(previous - next) < 0.5) return previous;
      return next;
    });

    setActive(true);
  }, []);

  const startListening = useCallback(() => {
    if (listeningRef.current) return;

    if (!("DeviceOrientationEvent" in window)) {
      setSupported(false);
      return;
    }

    const absoluteSupported =
      "ondeviceorientationabsolute" in window;

    eventNameRef.current = absoluteSupported
      ? "deviceorientationabsolute"
      : "deviceorientation";

    window.addEventListener(
      eventNameRef.current,
      onOrientation as EventListener,
    );

    listeningRef.current = true;
  }, [onOrientation]);

  const stopListening = useCallback(() => {
    if (!listeningRef.current) return;

    window.removeEventListener(
      eventNameRef.current,
      onOrientation as EventListener,
    );

    listeningRef.current = false;
  }, [onOrientation]);

  const enableCompass = useCallback(async () => {
    if (!window.isSecureContext) {
      setPermissionDenied(true);
      return;
    }

    try {
      const OrientationEvent =
        window.DeviceOrientationEvent as OrientationConstructor;

      if (typeof OrientationEvent.requestPermission === "function") {
        const result = await OrientationEvent.requestPermission();

        if (result !== "granted") {
          setPermissionDenied(true);
          return;
        }
      }

      setPermissionDenied(false);
      setPermissionGranted(true);
      startListening();
    } catch (error) {
      console.error("Compass permission error:", error);
      setPermissionDenied(true);
    }
  }, [startListening]);

  useEffect(() => {
    if (!("DeviceOrientationEvent" in window)) {
      setSupported(false);
      return;
    }

    const OrientationEvent =
      window.DeviceOrientationEvent as OrientationConstructor;

    const needsPermission =
      typeof OrientationEvent.requestPermission === "function";

    setPermissionRequired(needsPermission);

    if (!needsPermission) {
      setPermissionGranted(true);
      startListening();
    }

    return stopListening;
  }, [startListening, stopListening]);

  useEffect(() => {
    return () => stopListening();
  }, [stopListening]);

  const showEnableButton =
    permissionRequired && !permissionGranted && !permissionDenied;

  return (
    <div
      ref={ref}
      data-slot="minimal-compass-widget"
      className={cn(
        "mx-auto w-full max-w-[320px]",
        "rounded-3xl bg-card p-4 sm:p-6",
        "select-none",
        className,
      )}
      {...props}
    >
      {/* Compass */}
      <div className="relative mx-auto w-full max-w-[260px] aspect-square">
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full text-foreground"
          role="img"
          aria-label={`Compass heading ${Math.round(heading)} degrees`}
        >
          {/* Outer ring */}
          <circle
            cx={CX}
            cy={CY}
            r="91"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.12"
          />

          {/* Inner ring */}
          <circle
            cx={CX}
            cy={CY}
            r="62"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.08"
          />

          {/* Rotating dial */}
          <g
            transform={`rotate(${-heading} ${CX} ${CY})`}
          >
            <CompassFace />
          </g>

          {/* Fixed north indicator */}
          <path
            d="M100 3 L95 12 L105 12 Z"
            fill="#FF453A"
          />

          {/* Rotating needle */}
          <g
            transform={`rotate(${-heading} ${CX} ${CY})`}
          >
            <CompassNeedle />
          </g>
        </svg>
      </div>

      {/* Heading */}
      <div className="mt-4 text-center">
        <p className="text-xl font-medium tracking-widest text-white">
          {getDirection(heading)}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          {Math.round(heading)}°
        </p>
      </div>

      {/* Enable permission */}
      {showEnableButton && (
        <button
          type="button"
          onClick={() => void enableCompass()}
          className="
            mt-5 min-h-11 w-full rounded-full
            bg-primary px-4 py-2
            text-sm font-medium text-primary-foreground
            transition-opacity hover:opacity-90
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-ring
          "
        >
          Enable compass
        </button>
      )}

      {/* Status */}
      {!supported && (
        <p className="mt-4 text-center text-xs text-destructive">
          Device orientation is not supported by this browser.
        </p>
      )}

      {permissionDenied && (
        <p className="mt-4 text-center text-xs text-destructive">
          Compass access unavailable. Check browser permissions
          and ensure you are using HTTPS.
        </p>
      )}

      {permissionGranted && !active && supported && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Waiting for compass sensor...
        </p>
      )}
    </div>
  );
});

CompassWidget.displayName = "CompassWidget";

