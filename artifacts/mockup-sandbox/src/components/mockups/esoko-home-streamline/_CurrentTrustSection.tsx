import { createElement, useRef, useState, type ComponentProps, type ComponentType } from "react";
import { useReducedMotion } from "./_use-reduced-motion";

/*
 * Source extraction boundary: the original section imports Framer Motion,
 * which is not installed in the sandbox and must not add a dependency.
 * This local element shim drops motion-only props while retaining source JSX,
 * content, classes, and interactions. useInView returns true so all content
 * is immediately visible in this static approval baseline.
 */
type MotionProps = {
  initial?: unknown;
  animate?: unknown;
  transition?: unknown;
  [key: string]: unknown;
};

const motion = new Proxy({} as Record<string, ComponentType<MotionProps>>, {
  get: (_target, tag: string) =>
    function MotionElement({ initial: _initial, animate: _animate, transition: _transition, ...props }: MotionProps) {
      return createElement(tag, props as Parameters<typeof createElement>[1]);
    },
});

function useInView(..._args: unknown[]) {
  return true;
}

const ASSET_BASE = "/__mockup/images/esoko-home-streamline";
/* ─── Partner logos ─────────────────────────────────────────────────── */
const LOGOS = [
  { src: "/partner-01.webp", alt: "International Finance Corporation (IFC)" },
  { src: "/partner-02.webp", alt: "Ghana Meteorological Agency" },
  { src: "/partner-03.webp", alt: "Yara" },
  { src: "/partner-04.webp", alt: "Food and Agriculture Organization of the United Nations (FAO)" },
  { src: "/partner-05.webp", alt: "Plan International" },
  { src: "/partner-06.webp", alt: "Ghana National Household Registry (GNHR)" },
  { src: "/partner-07.webp", alt: "World Bank" },
  { src: "/partner-08.webp", alt: "Tokyo International University" },
  { src: "/partner-09.webp", alt: "Ministry of Food and Agriculture, Ghana" },
  { src: "/partner-10.webp", alt: "Ministry of Gender, Children and Social Protection, Ghana" },
  { src: "/partner-11.webp", alt: "Deutsche Gesellschaft für Internationale Zusammenarbeit (GIZ)" },
  { src: "/partner-12.webp", alt: "United States Agency for International Development (USAID)" },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function fadeUpProps(
  reduced: boolean,
  inView: boolean,
  delay: number,
): ComponentProps<typeof motion.div> {
  if (reduced) {
    return { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } };
  }
  return {
    initial: { opacity: 0, y: 24 },
    animate: inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 0.65, ease: EASE, delay },
  };
}

function dividerProps(
  reduced: boolean,
  inView: boolean,
): ComponentProps<typeof motion.div> {
  if (reduced) {
    return { initial: { scaleX: 1, opacity: 1 }, animate: { scaleX: 1, opacity: 1 } };
  }
  return {
    initial: { scaleX: 0, opacity: 0 },
    animate: inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 },
    transition: { duration: 0.8, ease: EASE, delay: 0.35 },
  };
}

function cardProps(
  reduced: boolean,
  inView: boolean,
  index: number,
): ComponentProps<typeof motion.div> {
  if (reduced) {
    return { initial: { opacity: 1, y: 0, scale: 1 }, animate: { opacity: 1, y: 0, scale: 1 } };
  }
  return {
    initial: { opacity: 0, y: 20, scale: 0.96 },
    animate: inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.96 },
    transition: { duration: 0.5, ease: EASE, delay: 0.55 + index * 0.06 },
  };
}

function LogoCard({
  logo,
  index,
  inView,
  reduced,
}: {
  logo: { src: string; alt: string };
  index: number;
  inView: boolean;
  reduced: boolean;
}) {
  const cardCls = reduced
    ? "group flex-shrink-0 w-[160px] h-[100px] mx-3 flex items-center justify-center bg-white rounded-[20px] border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] px-4 py-4 cursor-default"
    : "group flex-shrink-0 flex items-center justify-center w-[160px] h-[100px] bg-white rounded-[20px] border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] px-7 py-6 mx-3 cursor-default transition-[transform,box-shadow] duration-[350ms] ease-out hover:shadow-[0_8px_32px_rgba(22,101,52,0.18),0_0_0_1.5px_rgba(22,101,52,0.15)] hover:-translate-y-1 hover:scale-105";
  const imgCls = reduced
    ? "h-10 w-auto max-w-[110px] object-contain"
    : "h-10 w-auto max-w-[110px] object-contain grayscale opacity-75 transition-[filter,opacity] duration-[350ms] ease-out group-hover:grayscale-0 group-hover:opacity-100";

  return (
    <motion.div {...cardProps(reduced, inView, index)} className={cardCls}>
      <img
        src={`${ASSET_BASE}${logo.src}`}
        alt={logo.alt}
        loading="lazy"
        width={110}
        height={40}
        className={imgCls}
      />
    </motion.div>
  );
}

/** Source TrustSection, copied with local assets and a local motion/hook boundary. */
export function CurrentTrustSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-80px" });
  const reduced = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const track = [...LOGOS, ...LOGOS];

  return (
    <section
      ref={sectionRef}
      className="relative py-20 overflow-hidden border-b border-gray-100"
      style={{ background: "linear-gradient(160deg, #ffffff 0%, #f0fdf4 45%, #dcfce7 100%)" }}
      aria-label="Trusted partners"
      data-testid="trusted-partners"
    >
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-[0.12]" style={{ background: "radial-gradient(circle, #16a34a, transparent 70%)", filter: "blur(48px)" }} />
      <div aria-hidden className="pointer-events-none absolute top-1/2 -right-32 w-96 h-96 rounded-full opacity-[0.09]" style={{ background: "radial-gradient(circle, #15803d, transparent 70%)", filter: "blur(64px)", transform: "translateY(-50%)" }} />
      <div aria-hidden className="pointer-events-none absolute -bottom-16 left-1/3 w-64 h-64 rounded-full opacity-[0.08]" style={{ background: "radial-gradient(circle, #4ade80, transparent 70%)", filter: "blur(40px)" }} />

      <div className="container mx-auto px-6 text-center mb-12">
        <motion.h2
          {...(fadeUpProps(reduced, inView, 0) as ComponentProps<typeof motion.h2>)}
          className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight leading-tight"
        >
          Trusted by Governments, NGOs and
          <br className="hidden sm:block" /> Enterprises Across Africa
        </motion.h2>
        <motion.div
          {...dividerProps(reduced, inView)}
          className="mx-auto mt-5 mb-6 h-[3px] w-20 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 origin-center"
        />
        <motion.p
          {...(fadeUpProps(reduced, inView, 0.45) as ComponentProps<typeof motion.p>)}
          className="mx-auto max-w-2xl text-base md:text-lg text-gray-500 leading-relaxed"
        >
          For more than 18 years, Esoko has partnered with governments, development
          agencies, NGOs, financial institutions, and private enterprises to digitally
          transform agriculture and improve the livelihoods of millions of farmers
          across Africa.
        </motion.p>
      </div>

      {!reduced && (
        <div className="hidden md:flex justify-center mb-4">
          <button
            type="button"
            onClick={() => setUserPaused(value => !value)}
            aria-pressed={userPaused}
            className="text-sm text-emerald-800 underline underline-offset-4 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            {userPaused ? "Resume logo scrolling" : "Pause logo scrolling"}
          </button>
        </div>
      )}
      <p className="md:hidden text-center text-sm text-emerald-800 mb-4">Swipe to explore our partners</p>
      <div
        className="partner-logo-viewport w-full overflow-x-auto hide-scrollbar py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        role="region"
        aria-label="Partner logo carousel"
        tabIndex={0}
        style={{
          maskImage: "linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)",
        }}
      >
        <div
          className={`partner-logo-track flex items-center ${reduced ? "" : "animate-marquee"} ${paused || userPaused ? "animate-marquee-paused" : ""}`}
          style={{ width: "max-content" }}
        >
          {(reduced ? LOGOS : track).map((logo, index) => (
            <div
              key={index}
              className={index >= LOGOS.length ? "partner-logo-copy" : undefined}
              aria-hidden={index >= LOGOS.length ? true : undefined}
            >
              <LogoCard logo={logo} index={index % LOGOS.length} inView={inView} reduced={reduced} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
