"use client";

import React, { useEffect, useState } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface OdometerNumberProps {
  value: number;
  className?: string;
}

export function OdometerNumber({ value, className }: OdometerNumberProps) {
  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    stiffness: 90,
    damping: 20,
    mass: 0.8,
  });
  const [displayValue, setDisplayValue] = useState(Math.round(value));

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = springValue.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [springValue]);

  return (
    <span className={cn("tabular-nums inline-block", className)}>
      {formatINR(displayValue)}
    </span>
  );
}
