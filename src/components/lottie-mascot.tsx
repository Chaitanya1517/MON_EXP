"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Lottie } from "lottie-react";
import { cn } from "@/lib/utils";

export type MascotVariant = "thinking" | "coin" | "piggy" | "wallet";

function makeBouncingCircleLottie(
  fillRgba: [number, number, number, number],
  strokeRgba: [number, number, number, number],
  accentRgba: [number, number, number, number]
): Record<string, unknown> {
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 60,
    w: 120,
    h: 120,
    nm: "MonExpMascot",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "Body",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: {
            a: 1,
            k: [
              { t: 0, s: [60, 64, 0], e: [60, 52, 0] },
              { t: 30, s: [60, 52, 0], e: [60, 64, 0] },
              { t: 60, s: [60, 64, 0] },
            ],
          },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [100, 96, 100], e: [104, 104, 100] },
              { t: 30, s: [104, 104, 100], e: [100, 96, 100] },
              { t: 60, s: [100, 96, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                p: { a: 0, k: [0, 0] },
                s: { a: 0, k: [64, 64] },
                nm: "Outer",
              },
              {
                ty: "st",
                c: { a: 0, k: strokeRgba },
                o: { a: 0, k: 100 },
                w: { a: 0, k: 4 },
              },
              {
                ty: "fl",
                c: { a: 0, k: fillRgba },
                o: { a: 0, k: 100 },
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "CoinGroup",
          },
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                p: { a: 0, k: [0, 0] },
                s: { a: 0, k: [22, 22] },
                nm: "Spark",
              },
              {
                ty: "fl",
                c: { a: 0, k: accentRgba },
                o: { a: 0, k: 100 },
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "CenterAccent",
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: "Shadow",
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 0, s: [45], e: [20] },
              { t: 30, s: [20], e: [45] },
              { t: 60, s: [45] },
            ],
          },
          p: { a: 0, k: [60, 102, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [100, 100, 100], e: [76, 100, 100] },
              { t: 30, s: [76, 100, 100], e: [100, 100, 100] },
              { t: 60, s: [100, 100, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                p: { a: 0, k: [0, 0] },
                s: { a: 0, k: [48, 8] },
              },
              {
                ty: "fl",
                c: { a: 0, k: [0.39, 0.4, 0.95, 0.35] },
                o: { a: 0, k: 100 },
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "ShadowEllipse",
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
    ],
  };
}

const VARIANT_DATA: Record<MascotVariant, Record<string, unknown>> = {
  thinking: makeBouncingCircleLottie(
    [0.12, 0.14, 0.25, 1],
    [0.39, 0.4, 0.95, 1],
    [0.65, 0.71, 0.99, 1]
  ),
  coin: makeBouncingCircleLottie(
    [0.2, 0.16, 0.08, 1],
    [0.96, 0.62, 0.04, 1],
    [0.99, 0.83, 0.3, 1]
  ),
  piggy: makeBouncingCircleLottie(
    [0.06, 0.18, 0.14, 1],
    [0.06, 0.73, 0.51, 1],
    [0.43, 0.91, 0.72, 1]
  ),
  wallet: makeBouncingCircleLottie(
    [0.11, 0.13, 0.22, 1],
    [0.51, 0.55, 0.97, 1],
    [0.2, 0.83, 0.6, 1]
  ),
};

function LottieInner({
  variant,
  src,
  className,
}: {
  variant: MascotVariant;
  src?: string;
  className?: string;
}) {
  const [remoteData, setRemoteData] = useState<Record<string, unknown> | null>(
    null
  );

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    fetch(src)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json && typeof json === "object") {
          setRemoteData(json as Record<string, unknown>);
        }
      })
      .catch(() => {
        // Fallback silently to bundled Lottie JSON
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  const data = remoteData ?? VARIANT_DATA[variant];

  return (
    <Lottie
      src={data}
      loop
      autoplay
      className={cn("w-full h-full", className)}
    />
  );
}

export function LottieMascot({
  variant = "coin",
  src,
  className,
}: {
  variant?: MascotVariant;
  src?: string;
  className?: string;
}) {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "rounded-full bg-zinc-900/60 border border-white/5",
            className
          )}
        />
      }
    >
      <div className={cn("flex items-center justify-center", className)}>
        <LottieInner variant={variant} src={src} />
      </div>
    </Suspense>
  );
}
