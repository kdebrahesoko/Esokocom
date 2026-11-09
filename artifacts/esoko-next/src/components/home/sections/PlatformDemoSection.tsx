"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { Map, BarChart3, FormInput, MessageSquareQuote, Store, Expand, X } from "lucide-react";
import { NEXT_BASE_PATH } from "@/lib/site-links";
import "./platform-showcase.css";

const IMAGE_BASE = `${NEXT_BASE_PATH}/site-assets/home/platform/`;
const PLATFORMS = [
  { id: "maps", label: "Maps", icon: Map, image: "maps.webp", width: 1899, height: 912, alt: "Esoko Insyt geofences screen with a mapped collection boundary in Accra, Ghana." },
  { id: "analytics", label: "Analytics", icon: BarChart3, image: "analytics.webp", width: 1906, height: 885, alt: "Esoko Insyt reports showing response summary, agent location and agent performance." },
  { id: "survey", label: "Survey Builder", icon: FormInput, image: "survey-builder.webp", width: 1876, height: 889, alt: "Esoko Insyt market price survey builder. The access code has been concealed." },
  { id: "messaging", label: "Messaging", icon: MessageSquareQuote, image: "messaging.webp", width: 1903, height: 888, alt: "Esoko Messaging screen with SMS composition, recipient and sender controls." },
  { id: "marketplace", label: "Marketplace", icon: Store, image: "marketplace.webp", width: 1327, height: 925, alt: "Esoko Marketplace catalog of agricultural products and commodities." },
] as const;

export function PlatformDemoSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = PLATFORMS[activeIndex];
  const Icon = active.icon;
  const imageKey = `${active.image}-${attempt}`;
  const failed = failedImage === imageKey;
  const loading = loadedImage !== imageKey && !failed;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    let next = activeIndex;
    if (event.key === "ArrowRight") next = (next + 1) % PLATFORMS.length;
    else if (event.key === "ArrowLeft") next = (next - 1 + PLATFORMS.length) % PLATFORMS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = PLATFORMS.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    tabsRef.current?.querySelector<HTMLButtonElement>(`#platform-tab-${PLATFORMS[next].id}`)?.focus();
  }

  function openViewer() {
    setViewerOpen(true);
    dialogRef.current?.showModal();
  }

  return (
    <section id="demo" className="home-platform px-4 py-14 md:px-8 md:py-20" aria-labelledby="platform-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold tracking-wide text-primary">Products in use</p>
            <h2 id="platform-heading" className="font-heading text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              See the Platform in Action
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            Real product screens, from field data collection to market access.
          </p>
        </div>
        <div ref={tabsRef} role="tablist" aria-label="Esoko product screenshots" className="home-platform-tabs mb-5">
          {PLATFORMS.map((tab, index) => (
            <button
              key={tab.id} type="button" role="tab" id={`platform-tab-${tab.id}`}
              aria-selected={index === activeIndex} aria-controls="platform-panel"
              tabIndex={index === activeIndex ? 0 : -1} className="home-platform-tab inline-flex items-center gap-2"
              onClick={() => setActiveIndex(index)} onKeyDown={handleTabKeyDown}
            >
              <tab.icon aria-hidden="true" size={17} strokeWidth={1.8} />
              {tab.label}
            </button>
          ))}
        </div>
        <div id="platform-panel" role="tabpanel" aria-labelledby={`platform-tab-${active.id}`}
          tabIndex={0} className="rounded-lg border border-border bg-background p-3 shadow-sm md:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-primary">
                <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              </span>
              {active.label}
            </div>
            <button type="button" onClick={openViewer} disabled={failed}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              aria-label={`Enlarge ${active.label} screenshot`}>
              <Expand aria-hidden="true" size={16} />View larger
            </button>
          </div>
          <div className="home-platform-stage relative" aria-busy={loading}>
            {failed ? (
              <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="font-semibold text-foreground">This screenshot could not be loaded.</p>
                <button type="button" onClick={() => setAttempt(value => value + 1)}
                  className="min-h-11 rounded-full bg-primary px-5 font-semibold text-primary-foreground">Try again</button>
              </div>
            ) : (
              <>
                {loading && <span className="home-platform-loading" role="status">Loading {active.label} screenshot…</span>}
                <Image key={imageKey} src={IMAGE_BASE + active.image} alt={active.alt}
                  width={active.width} height={active.height}
                  sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1440px) calc(100vw - 104px), 1238px"
                  className="block h-auto w-full" onLoad={() => setLoadedImage(imageKey)}
                  onError={() => setFailedImage(imageKey)} />
              </>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Product screenshot · Full screen shown</p>
        </div>
      </div>
      <dialog ref={dialogRef} className="home-platform-dialog" aria-labelledby="platform-viewer-title"
        onClose={() => setViewerOpen(false)}
        onClick={event => { if (event.target === dialogRef.current) dialogRef.current?.close(); }}>
        <div className="home-platform-dialog-bar">
          <h3 id="platform-viewer-title" className="font-heading text-base font-semibold">{active.label} screenshot</h3>
          <button type="button" className="home-platform-dialog-close" onClick={() => dialogRef.current?.close()}
            aria-label="Close enlarged screenshot"><X aria-hidden="true" size={19} /></button>
        </div>
        {viewerOpen && (
          <div className="home-platform-dialog-scroll" tabIndex={0} aria-label="Scrollable enlarged screenshot">
            <Image src={IMAGE_BASE + active.image} width={active.width} height={active.height}
              sizes="1200px" alt={active.alt} onError={() => setFailedImage(imageKey)} />
            {failed && <p role="alert" className="p-4">This screenshot could not be loaded. Close this view and try again.</p>}
          </div>
        )}
      </dialog>
    </section>
  );
}
