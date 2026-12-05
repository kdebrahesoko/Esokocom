/**
 * AI Hub content. Every idea here is a concept under exploration.
 * No status is Live or Pilot: there is no verified evidence for either.
 * Add an idea by appending to AI_SOLUTIONS; the page renders from this file.
 */
export const AI_HUB_TITLE = 'AI Hub: field-grounded AI ideas we are exploring | Esoko';
export const AI_HUB_DESCRIPTION =
  'Esoko is exploring how AI could support farmers, programmes and governments on basic phones and in local languages, with people reviewing every important decision. These are concepts, not live products.';

export type AiStatus = 'Exploring';
export type AudienceId = 'farmers' | 'programmes' | 'governments';

export const AUDIENCES: ReadonlyArray<{ id: AudienceId; name: string; summary: string }> = [
  { id: 'farmers', name: 'Farmers and extension teams', summary: 'Advice that arrives on the phone a farmer already has, in a language they speak.' },
  { id: 'programmes', name: 'Programmes and researchers', summary: 'Faster checks and first drafts for field data, with researchers keeping the final word.' },
  { id: 'governments', name: 'Governments and climate partners', summary: 'Earlier warnings and wider mapping, cross-checked against what field teams see.' },
];

export type AiSolution = {
  id: string;
  name: string;
  audiences: AudienceId[];
  description: string;
  status: AiStatus;
  /** The three-step field-to-human relay shown on each card. */
  relay: { field: string; assist: string; person: string };
  safeguards: string[];
  careful?: boolean;
};

export const AI_SOLUTIONS: AiSolution[] = [
  {
    id: 'agronomic-advisor',
    name: 'Agronomic advisor for farmers and extension agents',
    audiences: ['farmers'],
    description: 'Answers everyday crop questions, such as planting windows, fertiliser timing and common weeds, using reviewed Esoko agronomy content. With the farmer’s agreement it can also use the crop, location and season recorded in a survey.',
    status: 'Exploring',
    relay: { field: 'A crop question by voice, SMS or from an agent’s phone', assist: 'Draft advice from reviewed agronomy content, with the crop and season in view', person: 'Agronomist answers unclear questions and anything about pesticides or animal health' },
    safeguards: ['Advice framed as guidance; product labels and local rules come first', 'Pesticide, dosage and animal-health questions always go to an agronomist', 'Says “I do not know” when the content does not cover the question'],
  },
  {
    id: 'voice-advisory',
    name: 'Local-language voice and text advisory',
    audiences: ['farmers'],
    description: 'A farmer asks a question by voice call, USSD or WhatsApp in a local language and hears or reads guidance drawn from Esoko agronomic content.',
    status: 'Exploring',
    relay: { field: 'A question asked on a basic phone', assist: 'Draft answer from reviewed agronomy content', person: 'Agronomist or call centre agent for unclear cases' },
    safeguards: ['Answers framed as guidance, not a replacement for an extension officer', 'Easy route to a person', 'Accuracy tested in each language before any pilot'],
  },
  {
    id: 'crop-photo-check',
    name: 'Crop photo check for extension agents',
    audiences: ['farmers'],
    description: 'An extension agent sends a leaf photo and receives a possible issue with suggested next steps. Uncertain results go to an agronomist.',
    status: 'Exploring',
    relay: { field: 'Leaf photo from the farm', assist: 'Possible issue and confidence level', person: 'Agronomist confirms uncertain cases' },
    safeguards: ['Never presented as a diagnosis', 'Low-confidence results routed to a person'],
  },
  {
    id: 'tailored-alerts',
    name: 'Tailored weather and price alerts',
    audiences: ['farmers'],
    description: 'Alerts shaped by crop, location and planting stage rather than one message for everyone, delivered through existing SMS and voice channels.',
    status: 'Exploring',
    relay: { field: 'Crop, location and planting stage', assist: 'Message tailored to that context', person: 'Content team approves templates' },
    safeguards: ['Farmer consent for use of profile data', 'Message templates reviewed before sending'],
  },
  {
    id: 'irrigation-advice',
    name: 'Irrigation and water-use advice',
    audiences: ['farmers'],
    description: 'Combines soil-moisture readings from sensors a farmer or partner already uses with local rain forecasts, to suggest when to irrigate and roughly how much water a field may need.',
    status: 'Exploring',
    relay: { field: 'Soil-moisture readings and a local rain forecast', assist: 'Suggested irrigation timing and amount', person: 'Extension officer checks the advice against what the farmer sees' },
    safeguards: ['Uses sensors the farmer or partner already has; no hardware is part of this idea', 'The farmer can override any suggestion'],
  },
  {
    id: 'dcaas-quality',
    name: 'Field data quality flags',
    audiences: ['programmes', 'governments'],
    description: 'Flag interviews that look rushed, locations that do not match the assigned community, duplicate photos or unusual answer patterns, so supervisors can follow up.',
    status: 'Exploring',
    relay: { field: 'Completed interviews from Insyt', assist: 'Flags for records worth a second look', person: 'Supervisor decides what to re-check' },
    safeguards: ['Flags prompt review; they never reject data automatically', 'Enumerators can explain flagged records'],
  },
  {
    id: 'survey-drafting',
    name: 'Survey drafting in Insyt',
    audiences: ['programmes'],
    description: 'Turns a plain-language brief into a draft digital survey with skip logic, consent wording and local-language versions, for a programme team to edit before any enumerator uses it.',
    status: 'Exploring',
    relay: { field: 'A programme brief in plain language', assist: 'Draft questionnaire, skip logic and translations', person: 'Programme lead and a test enumerator review the form before launch' },
    safeguards: ['Consent wording approved by the programme team', 'Translations checked by fluent speakers before use', 'No form goes to the field without a test run'],
  },
  {
    id: 'research-assist',
    name: 'Research transcription, coding and drafting',
    audiences: ['programmes'],
    description: 'Draft English transcripts of local-language interviews, group open answers into themes and prepare first-draft field reports for a researcher to edit.',
    status: 'Exploring',
    relay: { field: 'Recorded interviews and open answers', assist: 'Draft transcript, themes or report', person: 'Researcher checks and edits every output' },
    safeguards: ['Participant consent covers any processing', 'Drafts clearly marked until a researcher signs off'],
  },
  {
    id: 'climate-gis',
    name: 'Climate, mapping and early warning',
    audiences: ['governments'],
    description: 'Satellite crop mapping and flood early-warning models, cross-checked against field-mapped plots, with alerts sent through SMS and voice.',
    status: 'Exploring',
    relay: { field: 'Imagery and field-mapped plots', assist: 'Maps or risk signals', person: 'Partner agency decides when to warn' },
    safeguards: ['Model output compared with field observations', 'Warnings issued by the responsible authority'],
  },
  {
    id: 'pest-scouting-summaries',
    name: 'Pest and disease scouting summaries',
    audiences: ['governments'],
    description: 'Groups scouting reports and photos from field agents into area summaries that show where pest or disease problems may be rising, so plant-health teams can decide where to look.',
    status: 'Exploring',
    relay: { field: 'Scouting reports and photos from field agents', assist: 'Area summary and a list of rising problems', person: 'Plant-health officer decides on any response' },
    safeguards: ['Summaries show data gaps as well as trends', 'Only the responsible authority decides on any response'],
  },
  {
    id: 'feedback-triage',
    name: 'Feedback call summaries and triage',
    audiences: ['programmes', 'governments'],
    description: 'Summarise feedback calls and sort complaints by type and urgency, sending serious cases such as protection concerns straight to a person.',
    status: 'Exploring',
    relay: { field: 'A call to a feedback line', assist: 'Summary and suggested category', person: 'Case handler acts; serious cases go to a person first' },
    safeguards: ['Protection concerns never wait in an automated queue', 'Callers told how their information is used'],
  },
  {
    id: 'credit-insights',
    name: 'Farmer credit insights',
    audiences: ['farmers', 'programmes'],
    description: 'Exploring, with extra care: whether farm and production records could help lending partners understand farmers, only with clear consent.',
    status: 'Exploring',
    careful: true,
    relay: { field: 'Farm records the farmer agrees to share', assist: 'Supporting information, not a score that decides', person: 'Lending officer makes and explains the decision' },
    safeguards: ['Explicit, revocable farmer consent', 'Fairness testing for women, persons with disabilities and remote households', 'No automated lending decisions'],
  },
];

export const PRINCIPLES: ReadonlyArray<[string, string]> = [
  ['People decide', 'Proposed pilots would keep a named person responsible for any decision that affects someone, such as targeting, credit or a protection concern.'],
  ['Consent comes first', 'Data from farmers, respondents or clients would be used for a model only with permission agreed in advance.'],
  ['Test in the language people speak', 'Accuracy would be checked in each local language and channel before anything reaches the field.'],
  ['Check for unfair outcomes', 'Pilots would look for results that disadvantage women, persons with disabilities or remote households.'],
  ['Basic phones stay first-class', 'Ideas should work over voice, SMS and USSD, not only on smartphones.'],
];

export const FAQS: ReadonlyArray<[string, string]> = [
  ['Is any of this available to buy today?', 'Availability and pilot results have not been confirmed for the concepts listed here. Ask us what could be scoped with your team. Esoko’s existing services, such as data collection and advisory messaging, are described on their own pages.'],
  ['What does Exploring mean?', 'A proposed use case for discussion, not a claim that a live product or pilot is available. Scope, validation, cost and timing would need to be confirmed with a partner.'],
  ['Will the agronomic advisor replace extension officers?', 'No. It is designed to support farmers and extension agents with reviewed content, and to pass unclear or high-risk questions to an agronomist. It would only be piloted with partners who keep that human route in place.'],
  ['Would every idea work on a basic phone?', 'No. Voice, SMS and USSD could reach basic phones, subject to a pilot’s design. Photo-based tools and WhatsApp would need a compatible device, possibly used by an extension agent. Channel support would be confirmed before a pilot.'],
  ['Which languages could be covered?', 'That depends on the idea and the partner. Local-language accuracy would be tested before any field use, so we do not promise coverage in advance.'],
  ['How would data be protected?', 'Data handling would be agreed for each pilot, starting with consent and limited use. We describe these as design principles, not certified guarantees.'],
  ['Does eCloud include AI features?', 'We have not verified any AI capability in eCloud. Its public page is a sign-in for existing management dashboard users.'],
  ['How would pricing work?', 'There is no price list for these concepts. A pilot would be scoped and priced with the partner.'],
];

export const ECLOUD_URL = 'https://ecloud.esoko.com/';
