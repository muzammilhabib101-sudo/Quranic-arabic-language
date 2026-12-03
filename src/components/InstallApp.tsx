"use client";

import { useEffect, useState } from "react";
import { DownloadSimple, X } from "@phosphor-icons/react";
import { asset } from "@/lib/base-path";

// Chrome/Edge/Android fire this before showing their own install UI.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Mode = "hidden" | "prompt" | "ios";

/**
 * Registers the service worker and shows an "Install app" button whenever the
 * browser allows installing. On iPhone/iPad (no install API) it explains the
 * Share → Add to Home Screen steps instead. Hidden once the app is installed.
 */
export default function InstallApp({
  labels,
}: {
  labels: { install: string; installIos: string; close: string };
}) {
  const [mode, setMode] = useState<Mode>("hidden");
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register(asset("/sw.js"), { scope: asset("/"), updateViaCache: "none" })
        .catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state once on mount
    if (isIos) setMode("ios");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
      setMode("prompt");
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setMode("hidden");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;

  async function install() {
    if (mode === "ios") {
      setShowHelp((v) => !v);
      return;
    }
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null);
    if (outcome === "accepted") setMode("hidden");
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={install}
        aria-label={labels.install}
        title={labels.install}
        aria-expanded={mode === "ios" ? showHelp : undefined}
        className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-accent px-3 text-accent transition-colors hover:bg-accent hover:text-accent-ink"
      >
        <DownloadSimple size={20} aria-hidden />
        <span className="hidden whitespace-nowrap text-sm font-medium xl:inline">{labels.install}</span>
      </button>
      {showHelp && (
        <div
          role="dialog"
          aria-label={labels.install}
          className="absolute end-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-surface p-4 text-sm shadow-lg"
        >
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            aria-label={labels.close}
            className="absolute end-1 top-1 grid size-9 place-items-center text-muted hover:text-text"
          >
            <X size={16} aria-hidden />
          </button>
          <p className="pe-6">{labels.installIos}</p>
        </div>
      )}
    </div>
  );
}
