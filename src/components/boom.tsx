"use client";

import { useState } from "react";
import { buttonSecondary } from "@/lib/styles";

export function TriggerErrorBoundary() {
  const [boom, setBoom] = useState(false);
  if (boom) {
    throw new Error("Hold Card rendered the server-error demonstration.");
  }
  return (
    <button type="button" className={buttonSecondary} onClick={() => setBoom(true)}>
      Show the error boundary
    </button>
  );
}
