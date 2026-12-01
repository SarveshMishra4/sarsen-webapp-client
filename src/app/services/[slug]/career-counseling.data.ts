// ================================================================
// career-counseling.data.ts
// INDEPENDENT content + types for the Career Counseling & Strategy page.
//
// Edit this file (and CareerCounselingPage.tsx) freely — nothing here is
// shared with the other services' content or layout.
//
// It is registered in data.tsx (ALL_SERVICES_DATA) so the hub page,
// getServiceBySlug(), and SEO metadata keep working.
//
// ⚠ DRAFT CONTENT: the words, price, and intake questions below are a
// first draft written to match the standard service structure. Review
// every line before launch.
//
// PAYMENT NOTE: the purchase modal only reads these fields:
//   backendId, packageNumber, title, tag, accentColor, accentColorRgb,
//   price, priceDisplay, duration, deliveryFormat, coreServices,
//   deliverables, flexibleServices, maxFlexibleSelections, questions
// ================================================================

export type QuestionType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'multiselect'
  | 'number';

export interface QuestionOption { value: string; label: string; }

export interface ServiceQuestion {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  options?: QuestionOption[];
  required: boolean;
  helpText?: string;
}

export interface FlexibleServiceOption { id: string; label: string; description: string; }
export interface CustomerServiceStep { step: number; title: string; description: string; }

/** "Fewer than 1%" section: dot-grid visual + copy. */
export interface RarityData {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  body: string;
  close: string;
  caption: string;
}

/** Simple titled card used by the problem and audience bentos. */
export interface TextCard { id: string; chip?: string; title: string; body: string; }

export interface ProblemData {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  cards: TextCard[];              // order: lead, small, small, wide
}

export interface BlueprintCard { chip: string; title: string; body: string; points?: string[]; }
export interface BlueprintData {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  intro: string;
  cards: BlueprintCard[];         // order: lead, small, small, wide, full-width
}

export interface AudienceData {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  cards: TextCard[];              // three audiences
  wide: { title: string; body: string; chips: string[] };
}

export interface StepExtra { points?: string[]; badge?: string; }
export interface StepsData {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  extras: StepExtra[];            // aligned with customerServiceRoadmap by index
}

export interface BandData { heading: string; body: string; button: string; }
export interface ClosingData { eyebrow: string; heading: string; headingAccent: string; body: string; }

/** FAQ entry. Use a blank line between paragraphs. */
export interface FaqItem { q: string; a: string; }

export interface CareerCounselingData {
  id: number;
  backendId: string;
  slug: string;
  packageNumber: string;
  title: string;
  tagline: string;
  tag: string;
  accentColor: string;
  accentColorRgb: string;
  targetedFor: string;
  problemStatement: string;
  excerpt: string;
  price: number;
  priceDisplay: string;
  duration: string;
  deliveryFormat: string;
  coreServices: string[];
  flexibleServices: FlexibleServiceOption[] | null;
  maxFlexibleSelections: number | null;
  deliverables: string[];
  outcome: string;
  impactIndices: string[];
  customerServiceRoadmap: CustomerServiceStep[];
  googleSheetsNote: string;
  questions: ServiceQuestion[];
  rarity: RarityData;
  problem: ProblemData;
  blueprint: BlueprintData;
  audience: AudienceData;
  steps: StepsData;
  band: BandData;
  faq: FaqItem[];
  closing: ClosingData;
}

export const CAREER_COUNSELING_DATA: CareerCounselingData = {
  id: 9,
  backendId: '6b0931557cdfb9068852bf45',   // TODO: paste _id of the new Service document from MongoDB
  slug: 'career-counseling-strategy',
  packageNumber: 'Package 3.008',          // TODO: confirm package number
  title: 'Career Counseling & Strategy',
  tagline: 'Confused? Scared of the future?',
  tag: 'Career',
  accentColor: '#ffffff',
  accentColorRgb: '255,255,255',
  targetedFor: 'School students (Class 8–12), college students and job-seekers – anyone who wants a career path built on their interests, the real market and the income they want.',
  problemStatement: 'Everyone has advice. No one has your answer. One wrong choice can cost you years. Align & Accelerate maps who you are to the career that’s easiest to follow and surest to pay.',
  excerpt: 'A 7-day career strategy: your interests and strengths decoded, careers ranked by income potential, and a month-by-month roadmap.',
  price: 500000,            // TODO: PLACEHOLDER Rs. 5,000 (stored in paise) — set the real price, and match it in MongoDB
  priceDisplay: 'Rs. 5000',
  duration: '7 Days',
  deliveryFormat: '2-3 Sessions',

  coreServices: [
    'Career Situation & Goal Mapping',
    'Interests, Strengths & Values Assessment',
    'Market, Salary & Demand Analysis',
    'Careers Ranked by Income Potential',
    'Gap Analysis Against Your Target Career',
    'Skills & Proof Employers Trust',
    'Month-by-Month Career Roadmap',
  ],
  flexibleServices: null,
  maxFlexibleSelections: null,

  deliverables: [
    'Career Clarity Report',
    'Pathway & Decision Document',
    '12-Month Career Action One-Pager',
  ],
  outcome: 'Your personal career blueprint',
  impactIndices: ['Career Clarity Index'],

  customerServiceRoadmap: [
    { step: 1, title: 'Introduction & Context Session', description: 'A short session to understand your situation, your interests and the life and income you want – before the assessment begins.' },
    { step: 2, title: 'Career Assessment', description: 'A structured questionnaire covering your skills, interests, values, and constraints.' },
    { step: 3, title: 'Analysis & Pathway Scoring', description: 'We analyse your responses, map the gaps and rank the careers open to you by income potential – using current salary and demand data.' },
    { step: 4, title: 'Strategy Session', description: 'A focused session to walk through the findings, compare careers and make the decision – with a clear path out the other side.' },
    { step: 5, title: 'Delivery of All Documents', description: 'All three deliverables sent and explained.' },
    { step: 6, title: '90-Day Post-Delivery Review', description: 'Progress against your plan reviewed at the 90-day mark.' },
  ],
  googleSheetsNote: 'Structured career assessment workbook with scoring across skills, interests, values, and pathway fit.',

  questions: [
    {
      id: 'full_name',
      label: 'Your full name',
      type: 'text',
      placeholder: 'e.g. Priya Mehta',
      required: true,
    },
    {
      id: 'current_role',
      label: 'Your current role and organisation',
      type: 'text',
      placeholder: 'e.g. Product Manager at a fintech company',
      required: true,
    },
    {
      id: 'experience',
      label: 'How many years of work experience do you have?',
      type: 'radio',
      required: true,
      options: [
        { value: 'Less than 3 years', label: 'Less than 3 years' },
        { value: '3 to 7 years', label: '3 to 7 years' },
        { value: '8 to 15 years', label: '8 to 15 years' },
        { value: 'More than 15 years', label: 'More than 15 years' },
      ],
    },
    {
      id: 'main_situation',
      label: 'Which best describes your situation right now?',
      type: 'radio',
      required: true,
      options: [
        { value: 'Unsure of my direction', label: 'Unsure of my direction' },
        { value: 'Want to change role or industry', label: 'Want to change role or industry' },
        { value: 'Preparing for a leadership role', label: 'Preparing for a leadership role' },
        { value: 'Considering going independent or starting up', label: 'Considering going independent or starting up' },
        { value: 'Going through a transition (exit, relocation, break)', label: 'Going through a transition (exit, relocation, break)' },
      ],
    },
    {
      id: 'career_goal',
      label: 'In one or two sentences, where do you want your career to be in the next 3 to 5 years?',
      type: 'textarea',
      placeholder: 'Be as specific as you can – it is fine if it is still rough.',
      required: true,
      helpText: 'There is no wrong answer. Honest context makes the strategy more precise.',
    },
    {
      id: 'decision_timeline',
      label: 'When do you need to make your next move?',
      type: 'radio',
      required: true,
      options: [
        { value: 'Within 3 months', label: 'Within 3 months' },
        { value: '3 to 6 months', label: '3 to 6 months' },
        { value: '6 to 12 months', label: '6 to 12 months' },
        { value: 'Just exploring', label: 'Just exploring' },
      ],
    },
    {
      id: 'additional_context',
      label: 'Anything else we should know before we begin?',
      type: 'textarea',
      placeholder: 'e.g. an offer you are weighing, a constraint, a decision you are stuck on…',
      required: false,
      helpText: 'Optional – helps us prepare for your first session.',
    },
  ],

  // ── Page sections (copy from the Align & Accelerate brochure) ──

  rarity: {
    eyebrow: 'The reality',
    heading: 'Less than 1% of Indians',
    headingAccent: 'earn Rs. 1 lakh a month.',
    body: 'Fewer than 1% of 140 crore Indians earn Rs. 12 lakh or more in a year.',
    close: 'It is never luck. You need a strategy.',
    caption: '100 Indians. Fewer than one earns Rs. 1 lakh a month.',
  },

  problem: {
    eyebrow: 'The cost of drifting',
    heading: 'Without a plan, your',
    headingAccent: 'results look like this.',
    cards: [
      {
        id: 'borrowed',
        chip: 'Borrowed dreams',
        title: 'You chose what everyone around you was choosing.',
        body: 'No one ever helped you see the opportunities that exist. So you picked the path that was already in front of you – and called it your own.',
      },
      {
        id: 'degree',
        chip: 'No guarantee',
        title: 'A degree is not a career.',
        body: 'Your degree, whatever it is, does not guarantee one. A certificate gets you in the room. A career strategy gets you ahead.',
      },
      {
        id: 'competition',
        chip: 'Rising competition',
        title: 'Others are preparing right now.',
        body: 'You can’t see them doing it. By the time you realise, it will already be late.',
      },
      {
        id: 'dreams',
        chip: 'Your dreams',
        title: 'Your home. Your car. Your wedding. Your trip abroad.',
        body: 'All of it needs capital. Without a career strategy, every dream dies slowly.',
      },
    ],
  },

  blueprint: {
    eyebrow: 'At Sarsen, we make it possible',
    heading: 'Your personal career blueprint',
    headingAccent: 'in 7 days.',
    intro: 'Walk out with a clear, step-by-step career path built on your interests, the real employment market and the income you want – so your effort doesn’t go to waste.',
    cards: [
      {
        chip: 'Reverse-engineered',
        title: 'We won’t hand you a list of courses.',
        body: 'We start from the life and income you want, then work backwards to the surest path.',
        points: [
          'Interests and aptitude decoded',
          'Careers ranked by income potential',
          'Month-by-month action roadmap',
          'Skills and proof employers trust',
        ],
      },
      {
        chip: 'Know yourself',
        title: 'A career you’ll still love at 35',
        body: 'Interests, strengths and values decoded, so you choose with clarity – not pressure.',
      },
      {
        chip: 'Evidence, not opinion',
        title: 'Data over gossip',
        body: 'Every path is backed by current salary and demand data – not guesswork.',
      },
      {
        chip: 'Know the market',
        title: 'See which careers pay, which are fading, which are booming',
        body: 'Real scope and real salary data, so you aim at where the market is going – not where it was.',
      },
      {
        chip: 'Your edge',
        title: 'Be what you want.',
        body: 'Love sports, science or business? There is a high-income path built around you – not the one society, relatives or exam marks pushed you into.',
      },
    ],
  },

  audience: {
    eyebrow: 'Who is this for?',
    heading: 'Built for anyone choosing',
    headingAccent: 'what comes next.',
    cards: [
      {
        id: 'school',
        chip: 'Class 8–12',
        title: 'School students',
        body: 'Choose the right stream, exam and college before pressure chooses for you. Find what you are wired for while there is still time to build it.',
      },
      {
        id: 'college',
        chip: 'Any year, any degree',
        title: 'College students',
        body: 'Wrong course? Final-year panic? Turn your degree into a direction, and your skills into a salary your parents can be proud of.',
      },
      {
        id: 'jobseekers',
        chip: 'Graduates and dropouts',
        title: 'Job-seekers',
        body: 'Months of applications and silence? Reset, re-align and re-enter with a plan that actually gets replies.',
      },
    ],
    wide: {
      title: 'Love sports? Science? Business? You belong here.',
      body: 'There is no wrong interest – only an unmapped one. Whatever pulls you, a path that pays is waiting.',
      chips: ['Sports', 'Science', 'Business', 'Arts & Tech'],
    },
  },

  steps: {
    eyebrow: 'How it is delivered',
    heading: 'Delivered in six steps,',
    headingAccent: 'from first session to 90-day review.',
    extras: [
      { badge: 'Day 1', points: ['Your situation today', 'The life and income you want', 'Your interests and strengths'] },
      {},
      { points: ['Gap mapping', 'Careers ranked by income potential', 'Current salary and demand data'] },
      { badge: '90 minutes' },
      { badge: '3 documents' },
      { badge: '90 days later' },
    ],
  },

  band: {
    heading: 'The world is evolving. Are you?',
    body: 'Your educators can only teach your syllabus. Nobody can do career strategy for you – and your competitors are already planning.',
    button: 'Book Your Strategy Session',
  },

  faq: [
    {
      q: 'Who is this program for?',
      a: 'School students (Class 8–12), college students in any year or degree, and job-seekers – graduates and dropouts alike. If you are unsure of your direction, or sure but not getting results, this is for you.',
    },
    {
      q: 'Will you just give me a list of courses?',
      a: 'No. We start from the life and income you want and work backwards to the surest path. You leave with careers ranked by income potential and a month-by-month roadmap – not a brochure of courses.',
    },
    {
      q: 'What if I have no idea what I am interested in?',
      a: 'There is no wrong interest – only an unmapped one. A structured assessment covers your interests, strengths, values and skills, so you choose a career you will still love years from now.',
    },
    {
      q: 'How do you know which careers will actually pay?',
      a: 'Every path is backed by current salary and demand data – which careers pay, which are fading and which are booming – instead of guesswork, gossip or what relatives suggest.',
    },
    {
      q: 'How does it work, and how long does it take?',
      a: 'You get your blueprint in 7 days. It starts with an introduction session, then a career assessment and our analysis, followed by a strategy session where you compare careers and decide. You receive all documents afterwards, and we review your progress at the 90-day mark.',
    },
    {
      q: 'What do I get at the end?',
      a: 'Three documents: a Career Clarity Report, a Pathway & Decision Document, and a 12-Month Career Action One-Pager – plus a decision you can defend.',
    },
  ],

  closing: {
    eyebrow: 'Ready when you are',
    heading: 'Take your career seriously.',
    headingAccent: 'Start today.',
    body: 'Book your Career Strategy Session with Sarsen. Someone sacrificed to put you in that classroom – make it count.',
  },
};