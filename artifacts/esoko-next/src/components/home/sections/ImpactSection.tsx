import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { NEXT_BASE_PATH } from "@/lib/site-links";

const IMPACT_STATS = [
  { end: 5, suffix: "M+", label: "Farmers Reached" },
  { end: 40, suffix: "+", label: "Countries Served" },
  { end: 10000, suffix: "+", label: "Projects Completed" },
  { end: 500, suffix: "M+", label: "Messages Delivered" },
  { end: 2, suffix: "M+", label: "Surveys Conducted" },
  { end: 1, suffix: "M+", label: "Women Empowered" },
  { end: 100, suffix: "K+", label: "Trees Planted" },
  { end: 500, suffix: "+", label: "Carbon Projects Enabled" },
];

export function ImpactSection() {
  return (
    <section className="home-impact bg-muted px-4 py-14 md:px-8 md:py-20" aria-labelledby="impact-heading">
      <div className="home-impact-layout mx-auto grid max-w-7xl gap-9 md:items-start md:gap-14">
        <div className="relative">
          <Image className="home-impact-photo"
            src={`${NEXT_BASE_PATH}/site-assets/home/impact-community.webp`}
            width={1024} height={683} sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) calc(100vw - 48px), 640px"
            alt="A group of people posing together outside a roofed building." />
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Check aria-hidden="true" size={16} className="shrink-0 text-primary" />
            A closer look at the work behind the numbers
          </p>
        </div>
        <div className="flex flex-col justify-center">
          <p className="mb-3 text-xs font-semibold tracking-wide text-primary">Impact</p>
          <h2 id="impact-heading" className="mb-8 max-w-xl font-heading text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
            Impact at the Heart of Everything We Do
          </h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 md:gap-x-8 md:gap-y-7">
            {IMPACT_STATS.map(stat => (
              <div key={stat.label} className="border-t border-border pt-4">
                <div className="home-impact-value font-heading text-4xl font-bold tracking-tight text-brand md:text-5xl">
                  {stat.end.toLocaleString("en-US")}{stat.suffix}
                </div>
                <div className="mt-1 text-sm font-medium leading-5 text-foreground md:text-base">{stat.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            Agriculture information, in service of people and the land
            <ArrowUpRight aria-hidden="true" size={15} className="shrink-0" />
          </p>
        </div>
      </div>
    </section>
  );
}
