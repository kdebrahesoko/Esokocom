"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function LearnShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setStatus("copied");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("copied");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setStatus("copied");
      } catch {
        setStatus("error");
      }
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary bg-background px-5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {status === "copied" ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            Link copied
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share or copy link
          </>
        )}
      </button>
      <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
        {status === "copied"
          ? "Ready to paste and share."
          : status === "error"
            ? "Could not copy automatically. Copy the URL from your browser address bar."
            : ""}
      </span>
    </div>
  );
}
