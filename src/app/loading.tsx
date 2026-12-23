import React from "react";
import { MonExpGrapeLogo } from "@/components/cartoon-illustrations";

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute h-24 w-24 rounded-full bg-fuchsia-500/20 blur-xl animate-pulse"
        />
        <MonExpGrapeLogo className="relative z-10 h-16 w-16 animate-pulse" />
      </div>
      <p className="text-xs uppercase tracking-widest text-zinc-500 font-medium">
        Loading MonExp...
      </p>
    </div>
  );
}
