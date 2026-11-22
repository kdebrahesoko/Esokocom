export const DELIVERY_MODELS = [
  {
    name: "Insyt platform",
    fit: "Your team collects, on our tools",
    description: "Build surveys, collect offline on Android, map plots with GPS, run SMS and IVR surveys, and follow results in dashboards. Onboarding and support are part of the work.",
  },
  {
    name: "Field force",
    fit: "Our people, on your system",
    description: "Recruit, train and manage enumerators, supervisors and quality officers who speak local languages. Teams can work on your platform or a government system.",
  },
  {
    name: "Platform and field force",
    fit: "One team from design through delivery",
    description: "Shape the instruments, configure the tools, plan community sensitization, run fieldwork, review records and hand the data to your team.",
  },
];

export const SERVICES = [
  ["Household profiling and social registries", "Household questionnaires and agreed scoring approaches for social protection and programme planning."],
  ["Beneficiary targeting and registration", "Apply eligibility criteria agreed with programme teams and communities during registration."],
  ["Biometric registration", "Capture fingerprints and photographs where the assignment requires them, with deduplication and adjudication workflows."],
  ["GIS farm mapping", "Map plots and locations with GPS and geotagging, with spatial exports for tools such as ArcGIS."],
  ["Surveys, M&E and impact studies", "Run baseline, midline and endline surveys, panel studies and longer research programmes."],
  ["Phone surveys", "Conduct computer-assisted telephone interviews, SMS and IVR surveys."],
  ["Qualitative research", "Bring field researchers to focus group discussions and key informant interviews."],
  ["Spot checks and verification", "Revisit sampled records to check registration details and coverage."],
  ["Complaints and feedback", "Set up community feedback channels and a way for programme teams to review issues."],
  ["Sensitization campaigns", "Plan community radio, information vans, durbars and house-to-house visits around fieldwork."],
  ["MIS and dashboards", "Track indicators, field activity and progress through web and mobile management information systems."],
  ["Market and price data", "Collect commodity prices across markets and deliver data to client systems or farmers by SMS."],
] as const;

export const FIELD_SEQUENCE = [
  ["Agree the question", "Set the population, geography, instrument, consent approach and hand-off with your programme team."],
  ["Reach people", "Use trained field teams, phone interviews, digital tools or a combination shaped around the assignment."],
  ["Review the records", "Supervisors and quality teams check submissions; records that need attention can be followed up."],
  ["Hand data back", "Deliver in an agreed format, with dashboards or transfer to your systems where required."],
] as const;

export const APPROVED_CLIENT_MARKS = [
  { name: "International Finance Corporation (IFC)", src: "partner-01.webp" },
  { name: "Food and Agriculture Organization (FAO)", src: "partner-04.webp" },
  { name: "Plan International Ghana", src: "partner-05.webp" },
  { name: "Ghana National Household Registry programme", src: "partner-06.webp" },
  { name: "World Bank Group", src: "partner-07.webp" },
  { name: "Tokyo International University", src: "partner-08.webp" },
  { name: "Ministry of Food and Agriculture, Ghana", src: "partner-09.webp" },
  { name: "Ministry of Gender, Children and Social Protection, Ghana", src: "partner-10.webp" },
  { name: "GIZ", src: "partner-11.webp" },
] as const;
