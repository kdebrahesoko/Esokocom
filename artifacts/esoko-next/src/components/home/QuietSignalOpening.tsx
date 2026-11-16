import type { ReactNode } from "react";
import { HomepageHero } from "./HomepageHero";
import "./quiet-signal.css";
import "./photo-hero.css";
import "./hero-carousel.css";

/** Server-rendered hero and approved homepage introduction slot. */
export function QuietSignalOpening({ afterHero }: { afterHero?: ReactNode }) {
  return (
    <div className="quiet-signal-opening photo-hero-opening esoko-carousel-home">
      <HomepageHero />
      {afterHero}
    </div>
  );
}
