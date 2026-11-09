import './_group.css';
import { useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { ArrowUpRight, BarChart3, Check, Expand, FormInput, Map, MessageSquareQuote, Store, X } from 'lucide-react';

const PLATFORMS = [
  { id: 'maps', label: 'Maps', icon: Map, image: 'maps.webp', alt: 'Esoko Insyts geofences screen with a mapped collection boundary in Accra, Ghana.' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, image: 'analytics.webp', alt: 'Esoko Insyts reports screen showing response summary, agent location and agent performance.' },
  { id: 'survey', label: 'Survey Builder', icon: FormInput, image: 'survey-builder.webp', alt: 'Esoko Insyts form builder displaying a market price data survey. The access code has been concealed.' },
  { id: 'messaging', label: 'Messaging', icon: MessageSquareQuote, image: 'messaging.webp', alt: 'Esoko messaging screen for composing an SMS with recipient and sender controls.' },
  { id: 'marketplace', label: 'Marketplace', icon: Store, image: 'marketplace.webp', alt: 'Esoko Marketplace product catalog showing agricultural products and commodities.' }
];

const IMPACT_STATS = [
  { end: 5, suffix: 'M+', label: 'Farmers Reached' },
  { end: 40, suffix: '+', label: 'Countries Served' },
  { end: 10000, suffix: '+', label: 'Projects Completed' },
  { end: 500, suffix: 'M+', label: 'Messages Delivered' },
  { end: 2, suffix: 'M+', label: 'Surveys Conducted' },
  { end: 1, suffix: 'M+', label: 'Women Empowered' },
  { end: 100, suffix: 'K+', label: 'Trees Planted' },
  { end: 500, suffix: '+', label: 'Carbon Projects Enabled' }
];

const IMAGE_BASE = '/__mockup/images/esoko-home-real/';

export function Proposed() {
  const [activeId, setActiveId] = useState(PLATFORMS[0].id);
  const [imageError, setImageError] = useState(false);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = PLATFORMS.find((tab) => tab.id === activeId) ?? PLATFORMS[0];

  const chooseTab = (id: string) => {
    setActiveId(id);
    setImageError(false);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = PLATFORMS.findIndex((tab) => tab.id === activeId);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % PLATFORMS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + PLATFORMS.length) % PLATFORMS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = PLATFORMS.length - 1;
    else return;
    event.preventDefault();
    const next = PLATFORMS[nextIndex];
    chooseTab(next.id);
    tabsRef.current?.querySelector<HTMLButtonElement>(`#platform-tab-${next.id}`)?.focus();
  };

  const openViewer = () => {
    setDialogOpen(true);
    dialogRef.current?.showModal();
  };

  const closeViewer = () => {
    dialogRef.current?.close();
    setDialogOpen(false);
  };

  return (
    <main className="esoko-home-real esoko-home-real__preview">
      <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))] px-4 py-3 text-center text-sm text-[hsl(var(--foreground))]">
        <span className="font-semibold">Section preview</span>
        <span className="mx-2 text-[hsl(var(--muted-foreground))]">·</span>
        These are two non-adjacent homepage sections, not a full homepage.
      </div>
      <PlatformSection
        active={active}
        activeId={activeId}
        tabsRef={tabsRef}
        imageError={imageError}
        imageAttempt={imageAttempt}
        dialogOpen={dialogOpen}
        dialogRef={dialogRef}
        onChoose={chooseTab}
        onTabKeyDown={handleTabKeyDown}
        onOpenViewer={openViewer}
        onCloseViewer={closeViewer}
        onImageError={() => setImageError(true)}
        onRetryImage={() => {
          setImageError(false);
          setImageAttempt((attempt) => attempt + 1);
        }}
      />
      <ImpactSection />
    </main>
  );
}

type Platform = (typeof PLATFORMS)[number];

function PlatformSection({
  active,
  activeId,
  tabsRef,
  imageError,
  imageAttempt,
  dialogOpen,
  dialogRef,
  onChoose,
  onTabKeyDown,
  onOpenViewer,
  onCloseViewer,
  onImageError,
  onRetryImage
}: {
  active: Platform;
  activeId: string;
  tabsRef: RefObject<HTMLDivElement | null>;
  imageError: boolean;
  imageAttempt: number;
  dialogOpen: boolean;
  dialogRef: RefObject<HTMLDialogElement | null>;
  onChoose: (id: string) => void;
  onTabKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onOpenViewer: () => void;
  onCloseViewer: () => void;
  onImageError: () => void;
  onRetryImage: () => void;
}) {
  const Icon = active.icon;
  const imageSrc = `${IMAGE_BASE}${active.image}`;

  return (
    <section className="px-4 py-14 md:px-8 md:py-20" aria-labelledby="platform-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="esoko-home-real__eyebrow mb-3">Products in use</div>
            <h1 id="platform-heading" className="font-heading text-3xl font-bold leading-tight tracking-tight text-[hsl(var(--foreground))] md:text-5xl">
              See the Platform in Action
            </h1>
          </div>
          <p className="max-w-md text-base leading-7 text-[hsl(var(--muted-foreground))]">
            Real product screens, from field data collection to market access.
          </p>
        </div>

        <div
          ref={tabsRef}
          role="tablist"
          aria-label="Esoko product screenshots"
          className="esoko-home-real__demo-tabs mb-5"
        >
          {PLATFORMS.map((tab) => {
            const TabIcon = tab.icon;
            const selected = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`platform-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls="platform-panel"
                tabIndex={selected ? 0 : -1}
                className="esoko-home-real__demo-tab inline-flex items-center gap-2"
                onClick={() => onChoose(tab.id)}
                onKeyDown={onTabKeyDown}
              >
                <TabIcon aria-hidden="true" size={17} strokeWidth={1.8} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id="platform-panel"
          role="tabpanel"
          aria-labelledby={`platform-tab-${activeId}`}
          tabIndex={0}
          className="rounded-[var(--radius)] border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 shadow-sm md:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[hsl(var(--foreground))]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--primary))]">
                <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              </span>
              {active.label}
            </div>
            <button
              type="button"
              onClick={onOpenViewer}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
              aria-label={`Enlarge ${active.label} screenshot`}
            >
              <Expand aria-hidden="true" size={16} />
              View larger
            </button>
          </div>
          <div className="esoko-home-real__image-stage relative">
            {imageError ? (
              <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="font-semibold text-[hsl(var(--foreground))]">This screenshot could not be loaded.</p>
                <button type="button" onClick={onRetryImage} className="min-h-11 rounded-full bg-[hsl(var(--primary))] px-5 font-semibold text-white">
                  Try again
                </button>
              </div>
            ) : (
              <img
                key={`${active.image}-${imageAttempt}`}
                src={imageSrc}
                alt={active.alt}
                onError={onImageError}
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">
            Product screenshot · Full screen shown
          </p>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="esoko-home-real__image-dialog"
        aria-labelledby="viewer-title"
        onClose={() => onCloseViewer()}
        onClick={(event) => {
          if (event.target === dialogRef.current) onCloseViewer();
        }}
      >
        <div className="esoko-home-real__dialog-bar">
          <h2 id="viewer-title" className="font-heading text-base font-semibold">{active.label} screenshot</h2>
          <button type="button" className="esoko-home-real__dialog-close" onClick={onCloseViewer} aria-label="Close enlarged screenshot">
            <X aria-hidden="true" size={19} />
          </button>
        </div>
        {dialogOpen && (
          <div className="esoko-home-real__image-dialog-scroll">
            <img src={imageSrc} alt={active.alt} />
          </div>
        )}
      </dialog>
    </section>
  );
}

function ImpactSection() {
  return (
    <section className="esoko-home-real__impact px-4 py-14 md:px-8 md:py-20" aria-labelledby="impact-heading">
      <div className="mx-auto grid max-w-7xl gap-9 md:grid-cols-[0.86fr_1.14fr] md:items-stretch md:gap-14">
        <div className="relative">
          <img
            className="esoko-home-real__impact-photo"
            src={`${IMAGE_BASE}hands-holding-maize-kernels.webp`}
            alt="Hands gently holding harvested maize kernels."
            loading="lazy"
            decoding="async"
          />
          <div className="mt-3 flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
            <Check aria-hidden="true" size={16} className="text-[hsl(var(--primary))]" />
            A closer look at the work behind the numbers
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="esoko-home-real__eyebrow mb-3">Impact</div>
          <h2 id="impact-heading" className="mb-8 max-w-xl font-heading text-3xl font-bold leading-tight tracking-tight text-[hsl(var(--foreground))] md:text-4xl">
            Impact at the Heart of Everything We Do
          </h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 md:gap-x-8 md:gap-y-7">
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="esoko-home-real__stat pt-4">
                <div className="font-heading text-3xl font-bold tracking-tight text-[hsl(var(--brand))] md:text-4xl">
                  {stat.end.toLocaleString('en-US')}{stat.suffix}
                </div>
                <div className="mt-1 text-sm font-medium leading-5 text-[hsl(var(--foreground))] md:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[hsl(var(--muted-foreground))]">
            Agriculture information, in service of people and the land
            <ArrowUpRight aria-hidden="true" size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
