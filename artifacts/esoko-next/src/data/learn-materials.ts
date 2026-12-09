import { NEXT_BASE_PATH } from "../lib/site-links.ts";

export type LearnCategorySlug =
  | "poultry-production"
  | "livestock-husbandry"
  | "crop-production"
  | "soil-health"
  | "climate-smart-agriculture";

export type LearnFormat = "Practical Guide" | "Learning Programme" | "Field Reference";
export type LearnLevel = "Beginner" | "Intermediate" | "Commercial";

export interface LearnTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LearnSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: LearnTable;
  callout?: {
    tone: "info" | "caution";
    title: string;
    text: string;
  };
}

export interface LearnMaterial {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  categorySlug: LearnCategorySlug;
  categoryLabel: string;
  enterprise: string;
  format: LearnFormat;
  level: LearnLevel;
  country: string;
  language: string;
  readMinutes: number;
  featured?: boolean;
  image: string;
  imageAlt: string;
  tags: string[];
  author: string;
  reviewer: string;
  publishedAt: string;
  reviewDueAt: string;
  safetyNote: string;
  highlights: { label: string; value: string }[];
  sections: LearnSection[];
}

export interface LearnCategory {
  slug: LearnCategorySlug;
  label: string;
  shortDesc: string;
}

export const LEARN_CATEGORIES: readonly LearnCategory[] = [
  {
    slug: "poultry-production",
    label: "Poultry Production",
    shortDesc: "Broilers, layers, housing, brooding, feeding, vaccination and biosecurity.",
  },
  {
    slug: "livestock-husbandry",
    label: "Livestock & Animal Husbandry",
    shortDesc: "Commercial pig farming, breeds, housing, nutrition, breeding and herd health.",
  },
  {
    slug: "crop-production",
    label: "Crop Production & Agronomy",
    shortDesc: "Maize, land preparation, certified seed, planting calendars and harvest care.",
  },
  {
    slug: "soil-health",
    label: "Soil Health & Fertility",
    shortDesc: "Soil sampling, organic matter, composting and balanced nutrient application.",
  },
  {
    slug: "climate-smart-agriculture",
    label: "Climate-Smart Agriculture",
    shortDesc: "Rainfall planning, water conservation, weather alerts and drought resilience.",
  },
] as const;

const ASSET_ROOT = `${NEXT_BASE_PATH}/site-assets`;

export const LEARN_MATERIALS: readonly LearnMaterial[] = [
  {
    slug: "complete-broiler-poultry-farming-plan-ghana",
    title: "Complete Broiler Poultry Farming Plan – Ghana",
    subtitle: "End-to-end commercial broiler setup from brooding and feed budgeting to biosecurity, KPIs and sales.",
    summary:
      "A structured 6–8 week broiler production plan for Ghana covering scale selection (500–1,000+ birds), breed choice, open-sided housing, brooding temperatures, feeding stages, vaccination planning, weekly weight targets, batch accounting and a 90-day implementation roadmap.",
    categorySlug: "poultry-production",
    categoryLabel: "Poultry Production",
    enterprise: "Broilers",
    format: "Practical Guide",
    level: "Intermediate",
    country: "Ghana",
    language: "English",
    readMinutes: 18,
    featured: true,
    image: `${ASSET_ROOT}/learn/broiler-poultry.webp`,
    imageAlt: "Commercial white broiler chickens inside a clean, well-ventilated open-sided poultry house in Ghana with hanging feeders and bell drinkers.",
    tags: ["broilers", "poultry", "ghana", "brooding", "feed", "biosecurity", "agribusiness"],
    author: "Esoko Agricultural Learning Team",
    reviewer: "Esoko Agronomy & Livestock Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Vaccination schedules, veterinary medicines and stocking densities are planning references only. Confirm your flock health programme with a registered Ghanaian poultry veterinarian and observe all medicine withdrawal periods before slaughter.",
    highlights: [
      { label: "Production cycle", value: "6–8 weeks" },
      { label: "Suggested starter scale", value: "500–1,000 birds" },
      { label: "Target mortality", value: "Below 5%" },
      { label: "Target FCR", value: "1.6–1.9" },
    ],
    sections: [
      {
        id: "cycle-and-scale",
        heading: "1. Production cycle & recommended starting scale",
        paragraphs: [
          "Broiler farming generates revenue through short production cycles of 5–8 weeks per batch depending on breed, target weight and management. Starting with 500 to 1,000 birds allows you to prove your production economics, secure reliable buyers and control operational risks before scaling.",
        ],
        table: {
          caption: "Typical 6–8 week broiler cycle",
          headers: ["Stage", "Key activities"],
          rows: [
            ["Week 1 – Brooding", "Receive day-old chicks, maintain heat, clean water, starter feed and intensive monitoring."],
            ["Weeks 2–3 – Early growth", "Expand feeder space, manage ventilation, monitor weight and follow vet-approved vaccines."],
            ["Weeks 4–5 – Rapid growth", "Transition to grower/finisher feed, track weekly weights and maintain comfortable stocking density."],
            ["Weeks 6–8 – Finishing & sales", "Reach target market weight (2.0–2.8 kg), sell live or process through approved facilities, then clean and rest the house."],
          ],
        },
      },
      {
        id: "breeds-and-housing",
        heading: "2. Breed selection, housing space & equipment",
        paragraphs: [
          "Commercial meat strains such as Ross 308, Cobb 500 and Arbor Acres offer strong growth rates and feed conversion. Always source day-old chicks from reputable hatcheries with clear vaccination and parent-stock records rather than selecting on price alone.",
          "For a tropical open-sided house in Ghana, plan conservatively for 8–10 adult broilers per square metre (approximately 100–125 m² for 1,000 birds) with a concrete drained floor, heat-reducing roof, side curtains, wire mesh against predators, footbaths and a separate isolation area.",
        ],
        table: {
          caption: "Initial equipment schedule for 1,000 broilers",
          headers: ["Equipment", "Suggested quantity"],
          rows: [
            ["Chick feeding trays & chick drinkers", "20–25 each"],
            ["Adult feeders", "30–40"],
            ["Bell drinkers (or nipple system)", "15–20"],
            ["Water storage", "1,000–2,000 litres"],
            ["Thermometers & hygrometers", "2–4 thermometers, 1–2 hygrometers"],
            ["Footbaths, sprayers & scale", "2 footbaths, 1–2 sprayers, 1 weighing scale"],
          ],
        },
      },
      {
        id: "brooding-management",
        heading: "3. Brooding management (Day 1–14)",
        paragraphs: [
          "Prepare, clean and pre-heat the poultry house at least 24 hours before chicks arrive. Provide clean water and starter feed immediately, and check crop filling at 2 hours and 8 hours — aim for at least 95% of chicks with full, soft crops after 24 hours.",
        ],
        table: {
          caption: "Chick-level temperature planning targets",
          headers: ["Age", "Approximate temperature", "Behaviour check"],
          rows: [
            ["Day 1–3", "32–34°C", "Comfortable chicks spread evenly, eat, drink and rest calmly."],
            ["Day 4–7", "30–32°C", "Crowding under heat means too cold; panting at edges means too hot."],
            ["Week 2", "28–30°C", "Grouping to one side signals drafts or uneven heating."],
            ["Week 3+", "26–28°C then ambient", "Maintain comfort through side-curtain ventilation."],
          ],
        },
      },
      {
        id: "feeding-and-water",
        heading: "4. Feeding programme & water management",
        paragraphs: [
          "Feed accounts for roughly 60–70% of total broiler production cost. A well-managed broiler consumes about 4.2 kg of feed over 6–7 weeks (roughly 4.2 tonnes for 1,000 birds before mortality adjustments). Water intake is typically 1.6–2.0 litres per kg of feed and rises sharply in hot weather.",
        ],
        table: {
          caption: "Illustrative 1,000-bird feed budget",
          headers: ["Stage", "Age", "Typical protein", "Feed / 1,000 birds"],
          rows: [
            ["Pre-starter", "Day 1–10", "22–23%", "250 kg"],
            ["Starter", "Day 11–21", "21–22%", "750 kg"],
            ["Grower", "Day 22–35", "19–20%", "1,700 kg"],
            ["Finisher", "Day 36 to sale", "18–19%", "1,500 kg"],
          ],
        },
      },
      {
        id: "health-and-biosecurity",
        heading: "5. Vaccination, biosecurity & weekly weight checks",
        paragraphs: [
          "Work with a local poultry veterinarian to confirm vaccines (Marek's at hatchery, Newcastle disease, Gumboro/IBD and coccidiosis control as indicated). Restrict visitors, maintain disinfectant footbaths, never mix bird ages, and weigh a sample of 30–50 birds weekly to catch growth dips early.",
        ],
        table: {
          caption: "Illustrative weekly live-weight benchmarks",
          headers: ["Age", "Day 7", "Day 14", "Day 21", "Day 28", "Day 35", "Day 42"],
          rows: [
            ["Target weight", "180–200 g", "450–550 g", "850–1,000 g", "1.3–1.6 kg", "1.9–2.2 kg", "2.4–2.8 kg"],
          ],
        },
        callout: {
          tone: "caution",
          title: "Veterinary & food safety standard",
          text: "Do not use antibiotics routinely as growth promoters or without veterinary diagnosis. For dressed or packaged chicken, comply with Ghana veterinary inspection, food safety and approved processing facility requirements.",
        },
      },
      {
        id: "marketing-finance-roadmap",
        heading: "6. Marketing, batch finance & 90-day roadmap",
        paragraphs: [
          "Secure buyers before chicks arrive across at least three channels: wholesale traders, restaurants/hotels/caterers, and retail households. Keep separate accounts per batch to track chick cost, feed deliveries, medication, labour, mortality and net profit per kilogram produced.",
        ],
        bullets: [
          "Days 1–7: Finalise capacity, buyer leads, hatchery/feed quotes and batch budget.",
          "Days 8–21: Prepare housing, ventilation, feeders, drinkers, brooding heat and water tanks.",
          "Days 22–28: Clean, disinfect, lay dry litter, test equipment and confirm veterinary schedule.",
          "Days 29–63: Execute brooding, weekly weighing, feeding transitions and buyer order confirmation.",
          "Days 64–90: Complete sales, reconcile batch accounts, compost litter safely and rest the house.",
        ],
      },
    ],
  },
  {
    slug: "complete-pig-farming-learning-programme-ghana",
    title: "Complete Pig Farming Learning Programme – Ghana",
    subtitle: "A 12-week, 24-module practical training pathway from beginner to commercial pig farm manager.",
    summary:
      "A comprehensive 12-week pig farming curriculum tailored to Ghana: breed selection (Large White, Landrace, Duroc), pigsty design, local feed formulation, breeding and farrowing, African Swine Fever biosecurity, daily operations, KPIs, business planning and smart digital farm management.",
    categorySlug: "livestock-husbandry",
    categoryLabel: "Livestock & Animal Husbandry",
    enterprise: "Pigs",
    format: "Learning Programme",
    level: "Beginner",
    country: "Ghana",
    language: "English",
    readMinutes: 22,
    featured: true,
    image: `${ASSET_ROOT}/learn/pig-farming.webp`,
    imageAlt: "Healthy Large White and Landrace pigs inside a clean, well-ventilated modern concrete pigsty in West Africa.",
    tags: ["pigs", "swine", "livestock", "ghana", "asf-biosecurity", "feed-formulation", "12-week-programme"],
    author: "Esoko Agricultural Learning Team",
    reviewer: "Esoko Livestock & Veterinary Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Ghana's Veterinary Services Directorate identifies African Swine Fever (ASF) as a highly contagious disease with no routine authorised treatment or vaccine in Ghana. Never feed untreated meat swill, enforce strict farm-access biosecurity, and confirm all vaccination schedules with a qualified veterinarian.",
    highlights: [
      { label: "Programme length", value: "12 weeks" },
      { label: "Core modules", value: "24 modules" },
      { label: "Study commitment", value: "5–7 hrs / week" },
      { label: "Recommended Phase 1", value: "10–20 pigs" },
    ],
    sections: [
      {
        id: "breeds-and-lifecycle",
        heading: "Part 1: Pig breeds, selection & life cycle (Modules 1–3)",
        paragraphs: [
          "Commercial pig farming in Ghana commonly evaluates Large White (Yorkshire) and Landrace females for strong maternal performance, crossed with Duroc or Hampshire terminal sires for growth rate and lean meat quality. Indigenous breeds are slower-growing but hardy under low-input systems.",
        ],
        table: {
          caption: "Pig production stages",
          headers: ["Stage", "Approximate age", "Management focus"],
          rows: [
            ["Newborn & suckling piglet", "Birth to 3–4 weeks", "Colostrum intake, warmth, iron supplementation, creep feed."],
            ["Weaner", "3–4 to 8 weeks", "Nutrient-dense starter ration, stress-free weaning, hygiene."],
            ["Grower", "8–16 weeks", "Balanced grower diet, regular weighing and parasite monitoring."],
            ["Finisher", "16 weeks to market", "Energy-focused finisher ration, FCR tracking and buyer scheduling."],
          ],
        },
      },
      {
        id: "housing-and-nutrition",
        heading: "Part 2 & 3: Pigsty design, equipment & local feed formulation (Modules 4–9)",
        paragraphs: [
          "Select a flood-free site away from residential zones and other pig farms with reliable clean water and manure drainage. Design separate boar, gestation, farrowing, nursery, grower, finisher and quarantine pens.",
          "Feed is the largest operating cost. Study Ghanaian feed ingredients — maize, soybean meal, wheat bran, rice bran, fishmeal, palm kernel cake, cassava products and vitamin-mineral premixes — and always have a qualified animal nutritionist validate custom rations.",
        ],
        bullets: [
          "Piglets: high-quality creep feed; Weaners: nutrient-dense starter feed.",
          "Growers & Finishers: staged grower and energy-focused finisher rations.",
          "Pregnant sows: controlled gestation diet; Lactating sows: higher-energy, higher-protein diet.",
          "Practical project: draft farm layouts for 20, 50 and 100 pigs and validate 3 stage rations.",
        ],
      },
      {
        id: "breeding-and-farrowing",
        heading: "Part 4: Breeding, gestation & piglet care (Modules 10–12)",
        paragraphs: [
          "Accurate heat (oestrus) detection, breeding records and farrowing preparation directly drive litter size and piglet survival.",
        ],
        table: {
          caption: "Key reproductive planning references",
          headers: ["Indicator", "Typical reference"],
          rows: [
            ["Sow gestation period", "114 days"],
            ["Oestrus cycle", "Approximately 21 days (heat lasts 2–3 days)"],
            ["Litters per sow per year", "Around 2 under good management"],
            ["Weaning age", "3–6 weeks depending on management system"],
          ],
        },
      },
      {
        id: "asf-and-biosecurity",
        heading: "Part 5: Veterinary care & African Swine Fever biosecurity (Modules 13–15)",
        paragraphs: [
          "There is no universal pig vaccination calendar for Ghana. Work with a registered veterinarian to plan farm-specific prevention (such as erysipelas, parvovirus, leptospirosis and parasite control) and avoid unapproved fixed schedules.",
        ],
        callout: {
          tone: "caution",
          title: "African Swine Fever (ASF) — critical biosecurity rules",
          text: "Control all visitor and vehicle entry, quarantine new stock, disinfect boots and equipment, never feed untreated swill containing meat, prevent contact with wild pigs, and report suspected cases immediately to Ghana's Veterinary Services Directorate.",
        },
      },
      {
        id: "operations-business-smart",
        heading: "Part 6–8: Daily operations, KPIs, phased scaling & smart farming (Modules 16–24)",
        paragraphs: [
          "Maintain daily registers for animal ID, breeding, farrowing, mortality, feed intake, weekly weights, treatments and finances. Track Average Daily Gain (ADG), Feed Conversion Ratio (FCR), pre-weaning mortality and cost per kg produced.",
          "Expand in disciplined phases — starting with 10–20 pigs to master operations before scaling to 50, 100, 250 and 500+ pigs — and adopt digital record keeping, environmental sensors and weight tracking as farm data matures.",
        ],
        table: {
          caption: "12-week structured learning roadmap",
          headers: ["Weeks", "Core focus", "Practical deliverable"],
          rows: [
            ["Weeks 1–2", "Production systems, market & breed selection", "Breed selection report & purchasing checklist"],
            ["Weeks 3–4", "Site selection, pigsty layout & feed formulation", "Farm layout plan & 3 validated rations"],
            ["Weeks 5–6", "Breeding, pregnancy, farrowing & piglet care", "Breeding plan & birth-to-8-week piglet SOP"],
            ["Weeks 7–8", "Veterinary health & ASF biosecurity", "Vet-reviewed health plan & written biosecurity policy"],
            ["Weeks 9–10", "Daily operations, KPIs & financial modelling", "Farm record templates & batch financial model"],
            ["Weeks 11–12", "Marketing, buyer interviews & digital/AI tools", "Buyer shortlist & smart-farm implementation plan"],
          ],
        },
      },
    ],
  },
  {
    slug: "full-layer-poultry-farm-setup-plan",
    title: "Full Layer Poultry Farm Setup Plan",
    subtitle: "Step-by-step commercial egg production blueprint from pullet setup and lighting to daily cash flow.",
    summary:
      "A practical setup guide for commercial layer poultry farming covering production scale (500 to 5,000+ birds), high-yield layer breeds (ISA Brown, Hy-Line Brown, Lohmann Brown), east–west housing and battery cages, feeding phases, vaccination, 16-hour lighting programmes and egg handling.",
    categorySlug: "poultry-production",
    categoryLabel: "Poultry Production",
    enterprise: "Layers",
    format: "Practical Guide",
    level: "Commercial",
    country: "Ghana & Africa",
    language: "English",
    readMinutes: 14,
    featured: true,
    image: `${ASSET_ROOT}/learn/layer-poultry.webp`,
    imageAlt: "Brown commercial layer hens in a bright, clean layer house with fresh brown eggs on collection trays.",
    tags: ["layers", "eggs", "poultry", "battery-cages", "lighting-program", "agribusiness"],
    author: "Esoko Agricultural Learning Team",
    reviewer: "Esoko Agronomy & Livestock Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Vaccination timings and cost figures are illustrative planning guides. Verify local hatchery records, current Ghana/regional input prices and exact vaccination protocols with a licensed poultry veterinarian.",
    highlights: [
      { label: "Laying onset", value: "18–20 weeks" },
      { label: "Peak production", value: "85–95% lay rate" },
      { label: "Layer daily feed", value: "110–120 g / bird" },
      { label: "Layer lighting", value: "16 hrs / day" },
    ],
    sections: [
      {
        id: "goal-and-breeds",
        heading: "1. Production goals & top-performing layer breeds",
        paragraphs: [
          "Layers operate like a disciplined egg-production factory. Define your scale (under 500 birds for learning, 1,000–3,000 birds for a viable commercial enterprise, 5,000+ for full commercial scale), your target buyers (retail shops, markets, hotels and distributors) and egg preference (brown eggs are most popular across Africa).",
        ],
        bullets: [
          "ISA Brown: very high egg output (300+ eggs/year) with strong adaptability.",
          "Hy-Line Brown: efficient feed conversion and consistent shell quality.",
          "Lohmann Brown: hardy and well-suited to commercial management.",
          "White Leghorn: efficient white-egg producer where white eggs have market demand.",
        ],
      },
      {
        id: "housing-and-procurement",
        heading: "2. Housing orientation & chick/pullet procurement",
        paragraphs: [
          "Orient the poultry house East–West to minimise direct solar heat load, maintain strong cross-ventilation and include manure management. While deep litter has lower upfront cost, battery cages (3–4 birds per cage) deliver cleaner eggs, lower disease risk and higher commercial profitability.",
          "Beginners often reduce early brooding risk by purchasing 16–18 week point-of-lay pullets from certified farms, while experienced operators raise day-old chicks from certified hatcheries for higher long-term margins.",
        ],
      },
      {
        id: "feeding-and-lighting",
        heading: "3. Feeding phases & lighting programme",
        paragraphs: [
          "Feed represents 60–70% of total operating cost, with adult layers consuming roughly 110–120 g per bird per day (16–18% protein plus adequate calcium for strong eggshells) alongside continuous clean drinking water.",
          "Egg laying responds directly to day length: provide 23 hours of light for young chicks, reduce gradually during rearing, and maintain a consistent 16 hours of light daily during lay using automatic timers.",
        ],
        table: {
          caption: "Layer feeding phases",
          headers: ["Stage", "Bird age", "Feed type"],
          rows: [
            ["Starter", "0–6 weeks", "Chick mash"],
            ["Grower", "6–16 weeks", "Grower mash"],
            ["Layer", "16+ weeks", "Layer mash (with calcium support)"],
          ],
        },
      },
      {
        id: "vaccination-and-eggs",
        heading: "4. Vaccination plan, egg handling & scaling timeline",
        paragraphs: [
          "Collect eggs 2–3 times daily into clean 30-egg trays, store in a cool dry room and avoid washing unless soiled so natural shell protection is preserved. At 85% production, 1,000 layers yield roughly 850 eggs (~28 trays) per day.",
        ],
        table: {
          caption: "Illustrative layer vaccination & setup timeline",
          headers: ["Age / milestone", "Action"],
          rows: [
            ["Day 1", "Marek's disease (hatchery)"],
            ["Week 2 & Week 6", "Newcastle disease & booster (vet-confirmed)"],
            ["Week 3 & Week 8", "Gumboro (IBD) and Fowl pox"],
            ["Week 16", "Egg drop syndrome (pre-lay check with vet)"],
            ["Months 5–8+", "Laying begins (18–20 wks), revenue starts Month 6, peak production 26–32 wks"],
          ],
        },
        callout: {
          tone: "info",
          title: "Common mistakes to avoid",
          text: "Do not overcrowd cages, skip biosecurity, vary feeding times, neglect lighting timers, or wait until peak lay to build your egg buyer network.",
        },
      },
    ],
  },
  {
    slug: "maize-production-land-preparation-to-harvest",
    title: "Maize Production: Land Preparation to Harvest",
    subtitle: "Practical field guide to certified seed selection, spacing, weed control and post-harvest drying.",
    summary:
      "A concise, mobile-friendly agronomy guide covering timely land preparation, drought-tolerant certified maize varieties, planting geometry, fall armyworm scouting and safe post-harvest storage to protect grain quality.",
    categorySlug: "crop-production",
    categoryLabel: "Crop Production & Agronomy",
    enterprise: "Maize",
    format: "Field Reference",
    level: "Beginner",
    country: "West Africa",
    language: "English",
    readMinutes: 8,
    image: `${ASSET_ROOT}/company-gallery/hands-holding-maize-kernels.webp`,
    imageAlt: "Cupped hands holding clean, dried maize kernels.",
    tags: ["maize", "crops", "agronomy", "planting", "post-harvest", "seed"],
    author: "Esoko Agronomy Team",
    reviewer: "Esoko Agronomy & Extension Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Follow local extension recommendations and product label rates for all seed treatments, fertilisers and crop-protection inputs.",
    highlights: [
      { label: "Recommended spacing", value: "75–80 cm × 40 cm" },
      { label: "Critical weed window", value: "First 3–6 weeks" },
      { label: "Safe storage moisture", value: "12–13%" },
      { label: "Scouting cadence", value: "Weekly from emergence" },
    ],
    sections: [
      {
        id: "seed-and-planting",
        heading: "1. Certified seed selection & planting timing",
        paragraphs: [
          "Match your maize variety maturity (early, medium or full-season) to your local rainfall zone. Plant into moist soil as soon as seasonal rains establish, using certified seed with verified germination rather than recycled grain.",
        ],
        bullets: [
          "Prepare land early to capture the first effective rains and avoid late-season dry spells.",
          "Sow at 75–80 cm between rows and 40 cm between hills (2 seeds per hill, thinned if needed) or 25 cm single-plant spacing.",
          "Check emergence within 7 days and refill gaps promptly for uniform cob maturity.",
        ],
      },
      {
        id: "scouting-and-harvest",
        heading: "2. Weed control, pest scouting & post-harvest care",
        paragraphs: [
          "Keep fields weed-free during the first 3–6 weeks after emergence when competition reduces yield most sharply. Scout weekly for fall armyworm leaf-windowing and frass, applying integrated pest management guidance from local extension officers.",
          "Harvest promptly at physiological maturity, dry cobs cleanly off bare soil to 12–13% grain moisture, and store in hermetic bags or clean, dry ventilated stores to prevent aflatoxin and weevil damage.",
        ],
      },
    ],
  },
  {
    slug: "soil-health-and-balanced-fertiliser-basics",
    title: "Soil Health & Balanced Fertiliser Basics",
    subtitle: "How to sample soil, build organic matter and apply nutrients safely for stronger yields.",
    summary:
      "Learn practical soil sampling methods, how organic matter and composting improve water retention, and the 4R nutrient stewardship principles (Right source, Right rate, Right time, Right place).",
    categorySlug: "soil-health",
    categoryLabel: "Soil Health & Fertility",
    enterprise: "Soil & Inputs",
    format: "Field Reference",
    level: "Beginner",
    country: "Pan-African",
    language: "English",
    readMinutes: 7,
    image: `${ASSET_ROOT}/company-gallery/agricultural-products-and-input-shop-shelves.webp`,
    imageAlt: "Agricultural inputs and soil-care products arranged neatly on farm input shop shelves.",
    tags: ["soil-health", "fertiliser", "compost", "4r-stewardship", "inputs"],
    author: "Esoko Agronomy Team",
    reviewer: "Esoko Agronomy & Extension Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Always wear appropriate protective gear when handling agricultural inputs, store fertilisers dry and away from food, and follow soil-test or local extension recommendations.",
    highlights: [
      { label: "Sampling depth", value: "0–20 cm topsoil" },
      { label: "Core framework", value: "4R stewardship" },
      { label: "Organic boost", value: "Composted manure & residue" },
      { label: "Application timing", value: "Split basal + top-dress" },
    ],
    sections: [
      {
        id: "soil-sampling",
        heading: "1. Taking a representative soil sample",
        paragraphs: [
          "Before buying fertiliser, walk your plot in a zig-zag pattern and collect 10–15 topsoil cores (0–20 cm deep), avoiding anthills, manure heaps and field edges. Mix thoroughly in a clean bucket to form one composite sample for testing.",
        ],
      },
      {
        id: "four-r-stewardship",
        heading: "2. Applying the 4R principles & building organic matter",
        bullets: [
          "Right source: match basal NPK and nitrogen top-dressing to crop needs and soil pH.",
          "Right rate: measure per plant or row rather than broadcasting by guesswork.",
          "Right time: apply when soil is moist and the crop is actively taking up nutrients.",
          "Right place: bury fertiliser 5–7 cm from the plant stem to reduce runoff and volatilisation.",
        ],
      },
    ],
  },
  {
    slug: "climate-smart-farming-and-weather-planning",
    title: "Climate-Smart Farming & Weather Planning",
    subtitle: "Using seasonal forecasts, water conservation and SMS alerts to reduce climate risk.",
    summary:
      "Practical steps for smallholder and commercial farms to adapt to erratic rainfall: pairing local weather forecasts with mulching, tied ridges, timely planting and crop diversification.",
    categorySlug: "climate-smart-agriculture",
    categoryLabel: "Climate-Smart Agriculture",
    enterprise: "Climate & Water",
    format: "Practical Guide",
    level: "Intermediate",
    country: "Ghana & West Africa",
    language: "English",
    readMinutes: 9,
    image: `${ASSET_ROOT}/company-gallery/feature-phone-weather-alert-example.webp`,
    imageAlt: "Feature phone displaying a practical Esoko weather-alert SMS message.",
    tags: ["climate-smart", "weather", "water-conservation", "sms-alerts", "resilience"],
    author: "Esoko Climate & Advisory Team",
    reviewer: "Esoko Agronomy & Climate Review",
    publishedAt: "9 December 2026",
    reviewDueAt: "December 2027",
    safetyNote:
      "Always pair seasonal advisory with official national meteorological warnings (such as GMet alerts in Ghana) when making flood, storm or heatwave safety decisions.",
    highlights: [
      { label: "Moisture retention", value: "Mulching & minimum tillage" },
      { label: "Decision support", value: "7-day & seasonal forecasts" },
      { label: "Delivery channels", value: "SMS, voice & web" },
      { label: "Risk reduction", value: "Crop diversification" },
    ],
    sections: [
      {
        id: "weather-informed-calendar",
        heading: "1. Aligning field operations with weather forecasts",
        paragraphs: [
          "Reliable short-range forecasts help farmers schedule planting, fertiliser application, spraying and harvesting windows — avoiding wasted inputs when heavy downpours or dry spells are forecast.",
        ],
        bullets: [
          "Check official weather warnings before spraying or applying top-dress fertiliser.",
          "Use Esoko's live Weather & Alerts page to review 7-day rainfall probabilities and recent conditions.",
          "Stagger planting dates or pair short- and medium-duration varieties to spread rainfall risk.",
        ],
      },
      {
        id: "water-and-soil-conservation",
        heading: "2. In-field water conservation practices",
        paragraphs: [
          "Keeping crop residues as surface mulch, constructing contour bunds or tied ridges on sloped land, and reducing unnecessary deep tillage slow runoff and keep moisture available in the root zone during mid-season dry spells.",
        ],
      },
    ],
  },
];

export function getLearnMaterialBySlug(slug: string): LearnMaterial | undefined {
  return LEARN_MATERIALS.find((item) => item.slug === slug);
}

export function getRelatedLearnMaterials(material: LearnMaterial, limit = 3): LearnMaterial[] {
  return LEARN_MATERIALS.filter((item) => item.slug !== material.slug)
    .sort((a, b) => {
      const aScore =
        (a.categorySlug === material.categorySlug ? 3 : 0) +
        a.tags.filter((t) => material.tags.includes(t)).length;
      const bScore =
        (b.categorySlug === material.categorySlug ? 3 : 0) +
        b.tags.filter((t) => material.tags.includes(t)).length;
      return bScore - aScore;
    })
    .slice(0, limit);
}
