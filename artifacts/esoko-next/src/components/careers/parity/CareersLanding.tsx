import type { PublicJob } from "@/lib/careers";
import { CareersListing } from "../CareersViews";
import {
  CareersHeroSection, WhyJoinSection, LifeAtEsokoSection, RecruitmentProcessSection,
  BenefitsSection, DiversitySection, FaqSection, FinalCtaSection,
} from "./CareersSections";

type Search = Record<string, string | string[] | undefined>;

/** Original CareersPage order minus approved removals (Early Careers, Meet Our Team), with the server-rendered published-jobs browser at S4. */
export function CareersLanding({ jobs, search, loadError = false }: { jobs: PublicJob[]; search: Search; loadError?: boolean }) {
  return (
    <main className="esoko-home careers-landing min-h-screen flex flex-col bg-white">
      <CareersHeroSection />
      <WhyJoinSection />
      <LifeAtEsokoSection />
      <CareersListing jobs={jobs} search={search} loadError={loadError} />
      <RecruitmentProcessSection />
      <BenefitsSection />
      <DiversitySection />
      <FaqSection />
      <FinalCtaSection />
    </main>
  );
}
