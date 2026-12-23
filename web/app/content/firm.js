// Firm copy that rarely changes: practice areas, story, values, careers.
// (Team, contact details, stats and articles are edited in the dashboard at /admin.)
// Plain JS with no asset imports, so scripts/post-build.mjs can read it too.

export const practiceAreas = [
  {
    slug: 'corporate-commercial-law',
    short: 'Corporate & Commercial',
    title: 'Corporate Commercial Law',
    tagline: 'Comprehensive business legal services',
    intro:
      'Our corporate team provides strategic legal counsel to businesses of all sizes, from start-ups to established corporations. Business law is more than compliance — it is about positioning your company for sustainable growth and success.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Business formation and structuring',
          'Mergers and acquisitions',
          'Commercial contracts and agreements',
          'Corporate governance and compliance',
          'Securities law and private placements',
          'Joint ventures and partnerships',
          'Intellectual property protection',
          'Employment agreements and policies',
        ],
      },
    ],
    edge: {
      label: 'Why our corporate team',
      text: 'We combine deep legal expertise with business acumen, helping you navigate complex transactions while keeping your commercial objectives front and centre.',
    },
  },
  {
    slug: 'real-estate-law',
    short: 'Real Estate',
    title: 'Real Estate Law',
    tagline: 'Complete property law solutions',
    intro:
      'Whether you are buying your first home, developing commercial property or managing a real estate portfolio, our real estate team protects your investment and keeps every transaction moving smoothly.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Residential and commercial property purchases',
          'Property development and zoning',
          'Landlord and tenant law',
          'Real estate financing and mortgages',
          'Property disputes and litigation',
          'Construction law and contracts',
          'Real estate investment structures',
          'Title examination and insurance',
        ],
      },
    ],
    edge: {
      label: 'Our advantage',
      text: 'We handle both transactional work and litigation, providing seamless representation whether you are closing a deal or resolving a dispute.',
    },
  },
  {
    slug: 'energy-oil-and-gas-law',
    short: 'Energy, Oil & Gas',
    title: 'Energy, Oil and Gas Law',
    tagline: 'Specialised energy sector expertise',
    intro:
      'The energy sector demands specialised knowledge of industry regulation, environmental compliance and complex commercial arrangements. Our energy team brings deep sector experience to help clients navigate this dynamic field.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Oil and gas leasing and development',
          'Energy project financing',
          'Regulatory compliance and permitting',
          'Environmental law and sustainability',
          'Power purchase agreements',
          'Pipeline and infrastructure development',
          'Joint operating agreements',
          'Energy industry litigation',
        ],
      },
    ],
    edge: {
      label: 'Industry focus',
      text: 'We stay current with evolving energy regulations and market trends to provide forward-thinking counsel that positions our clients for success.',
    },
  },
  {
    slug: 'start-up-and-non-profit-advisory',
    short: 'Start-up & Non-profit',
    title: 'Start-up & Non-profit Advisory',
    tagline: 'Legal foundations for mission-driven organisations',
    intro:
      'Starting a business or a non-profit requires careful legal planning from day one. We help entrepreneurs and mission-driven organisations establish strong foundations and achieve their goals.',
    groups: [
      {
        title: 'Start-up services',
        items: [
          'Business entity selection and formation',
          'Founder agreements and equity structures',
          'Intellectual property strategy',
          'Employment law compliance',
          'Investment and funding agreements',
          'Commercial contract negotiation',
          'Regulatory compliance',
        ],
      },
      {
        title: 'Non-profit services',
        items: [
          'Governance and board compliance',
          'Grant agreements and compliance',
          'Employment and volunteer policies',
          'Fundraising regulations',
          'Dissolution and merger planning',
        ],
      },
    ],
    edge: {
      label: 'Built to scale',
      text: 'The right structure on day one saves founders time, money and disputes later — we set you up to raise, hire and grow with confidence.',
    },
  },
  {
    slug: 'election-petition-law',
    short: 'Election Petitions',
    title: 'Election Petition Law',
    tagline: 'Electoral process legal representation',
    intro:
      'Our election law team represents clients in electoral disputes and petitions, ensuring that democratic processes are upheld and electoral rights are protected.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Election petition filing and defence',
          'Electoral law compliance',
          'Campaign finance regulations',
          'Voting rights representation',
          'Election observation and monitoring',
          'Administrative law proceedings',
          'Constitutional law matters',
        ],
      },
    ],
    edge: {
      label: 'Time-critical advocacy',
      text: 'Electoral matters run on strict statutory timelines. We move quickly, prepare meticulously and argue with precision.',
    },
  },
  {
    slug: 'employment-law',
    short: 'Employment',
    title: 'Employment Law',
    tagline: 'Workplace legal solutions',
    intro:
      'Employment relationships involve complex rights and obligations. We represent both employers and employees, providing practical solutions to workplace challenges.',
    groups: [
      {
        title: 'For employers',
        items: [
          'Employment policy development',
          'Workplace compliance audits',
          'Discrimination and harassment prevention',
          'Employment contract drafting',
          'Workplace investigations',
          'Termination and severance planning',
        ],
      },
      {
        title: 'For employees',
        items: [
          'Wrongful termination claims',
          'Discrimination and harassment cases',
          'Employment contract review',
          'Severance negotiations',
          'Workplace rights protection',
          'Whistleblower representation',
        ],
      },
    ],
    edge: {
      label: 'Both sides of the table',
      text: 'Advising employers and employees alike gives us a complete view of how workplace disputes start — and how to resolve them.',
    },
  },
  {
    slug: 'criminal-law',
    short: 'Criminal Defence',
    title: 'Criminal Law',
    tagline: 'Strong criminal defence advocacy',
    intro:
      'When facing criminal charges, you need experienced advocates who will fight tirelessly to protect your rights and your freedom — while maintaining the highest professional standards.',
    groups: [
      {
        title: 'Services include',
        items: [
          'White-collar criminal defence',
          'Corporate criminal investigations',
          'Fraud and financial crimes',
          'Regulatory enforcement defence',
          'Criminal appeals',
          'Compliance and prevention programmes',
          'Internal investigations',
        ],
      },
    ],
    edge: {
      label: 'Our approach',
      text: 'We combine thorough investigation, strategic thinking and skilled advocacy to achieve the best possible outcome for every client.',
    },
  },
  {
    slug: 'insolvency-law',
    short: 'Insolvency',
    title: 'Insolvency Law',
    tagline: 'Financial restructuring and bankruptcy solutions',
    intro:
      'Financial distress requires immediate, strategic legal action. Our insolvency team helps businesses and individuals navigate formal proceedings and explore alternatives that lead to recovery.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Business reorganisation and restructuring',
          'Creditor representation',
          'Asset recovery and liquidation',
          'Workout negotiations',
          'Preference and fraudulent transfer litigation',
          'Bankruptcy appeals',
          'Distressed asset acquisitions',
        ],
      },
    ],
    edge: {
      label: 'Strategic focus',
      text: 'We work to preserve value and maximise recovery, helping clients emerge stronger from financial challenges.',
    },
  },
  {
    slug: 'healthcare-law',
    short: 'Healthcare',
    title: 'Healthcare Law',
    tagline: 'Counsel for providers, investors and patients',
    draft: true, // copy drafted for the firm to review and approve
    intro:
      'Healthcare is one of the most heavily regulated sectors in Nigeria. We advise hospitals, clinics, pharmaceutical companies, health-tech start-ups and investors on the rules that govern how care is delivered, funded and protected.',
    groups: [
      {
        title: 'Services include',
        items: [
          'Facility registration, licensing and accreditation',
          'Regulatory compliance with health sector agencies',
          'Health insurance and HMO arrangements',
          'Pharmaceutical and medical device regulation',
          'Patient data protection and confidentiality',
          'Health-tech and telemedicine advisory',
          'Clinical and professional negligence disputes',
          'Healthcare transactions, partnerships and investment',
        ],
      },
    ],
    edge: {
      label: 'Why it matters',
      text: 'Regulatory missteps in healthcare carry real consequences for patients and providers alike. We help you stay compliant while you focus on care.',
    },
  },
]

export const alsoAdvise = ['Litigation & Dispute Resolution', 'Intellectual Property', 'Tax', 'Data Protection', 'Banking & Finance', 'Maritime', 'Family Law', 'Pro Bono']

export const practiceBySlug = (slug) => practiceAreas.find((p) => p.slug === slug)

export const firm = {
  name: 'Strichland Law Practice',
  tagline: 'Law. Strategy. Results.',
  promise:
    'We combine expertise, integrity and strategic thinking to help businesses and individuals navigate legal challenges with confidence.',
  statement:
    'We offer our clients world-class law practice. Our intellect, experience, education and professionalism are at par with some of the largest firms in the country and globally.',
  story: [
    'Strichland Law Practice was founded on the principle that exceptional legal representation should be both accessible and results-oriented. Since our establishment, we have grown into a respected full-service law firm while keeping our commitment to personalised client service and innovative legal solutions.',
    'Our team combines decades of experience with fresh perspectives, so we stay ahead of evolving legal landscapes while honouring time-tested principles of advocacy and counsel.',
    'We believe the practice of law goes beyond paperwork and court appearances. It is about empowering clients with clarity, confidence and solutions. We serve individuals, corporations, start-ups and NGOs with an unwavering commitment to justice and results.',
  ],
  multidisciplinary:
    'Our lawyers have multidisciplinary experience across diverse areas of law and have been internationally recognised and awarded across different sectors. We often draw on our business background to address legal issues.',
  mission:
    "To provide exceptional legal services that protect our clients' interests, advance their goals and contribute to their long-term success — delivering practical, strategic solutions with integrity, professionalism and unwavering dedication.",
  vision: 'To be a trusted legal partner of choice in Nigeria and across international borders.',
  fees: 'We operate an open and structured legal fee plan, so there are no hidden charges or surprises for our clients.',
}

export const whyUs = [
  { title: 'Deep industry knowledge', text: 'Our lawyers understand the nuances of each practice area and the sectors our clients operate in.' },
  { title: 'Personalised service', text: 'Direct access to experienced partners and excellent lawyers — never a faceless file number.' },
  { title: 'Practical solutions', text: 'We focus on achieving your objectives efficiently and cost-effectively.' },
  { title: 'Local expertise', text: 'In-depth understanding of Nigerian laws, courts, regulators and the business environment.' },
]

export const values = [
  { title: 'Professionalism', text: 'To some, professionalism is the way you dress. At Strichland it is so much more — the way we think, the way we act, and a client experience that is unmatched.' },
  { title: 'Integrity', text: 'Our word is our bond. We take responsibility and respect our clients, colleagues and co-workers, with honesty as our watchword.' },
  { title: 'Quick turnaround', text: 'As far as it depends on us, you have our assurance of a quick turnaround — usually 24 hours to deliver your work or give you a status update.' },
  { title: 'Teamwork', text: 'The foundation of our practice. We synergise to achieve a joint and common goal in the resolution of your legal issues.' },
  { title: 'Diversity', text: 'We recruit and retain lawyers of every age, tribe and gender, with different backgrounds and perspectives — for richer strategy on every matter.' },
  { title: 'Respect', text: 'Within and outside the firm, respect is our hallmark — for every client, colleague and friend who comes our way.' },
  { title: 'Fair play', text: 'All our work is conducted with the ethics of the legal profession in mind. We play by the rules and win fairly.' },
]

export const process = [
  { title: 'Schedule a time', text: 'Call, WhatsApp or send us a message. We confirm a consultation slot that works for you — in person at Ikeja GRA or online.' },
  { title: 'Meet your lawyers', text: 'Tell us what is at stake. We listen carefully, ask the right questions and explain your options in plain language.' },
  { title: 'Plan for success', text: 'You receive a clear strategy, a transparent fee plan and a dedicated team — then we get to work and keep you updated.' },
]

export const careers = {
  intro:
    'We are seeking talented lawyers and support staff who share our commitment to excellence and client service — a collaborative environment where you can grow your career while making a meaningful contribution to our clients’ success.',
  standOut: [
    { title: 'We are a meritocracy', text: 'There is no work reserved for “new wigs” — only work for all to do. Demonstrate excellence, knowledge and the ability to link legal issues with principle, and you will do the work of a Senior Associate. You will not wait 8–10 years before doing interesting work.' },
    { title: 'A melting pot of talent', text: 'We provide the ground for your talents to meet opportunity. We support innovation and admire the uniqueness each of our lawyers brings.' },
    { title: 'We celebrate — and dress down on Fridays', text: 'We celebrate our achievements, our lawyers and our milestones. And just as we love our work, we love our weekends too.' },
  ],
  benefits: [
    { title: 'Professional growth', items: ['Mentorship from experienced partners', 'Continuing education and training', 'Clear advancement paths', 'Exposure to diverse, complex matters'] },
    { title: 'Comprehensive benefits', items: ['Competitive compensation', 'HMO', 'Pension', 'Professional development funding'] },
    { title: 'Firm culture', items: ['Collaborative, supportive environment', 'Commitment to work–life balance', 'Pro bono and community involvement', 'Modern technology and resources'] },
  ],
  charities: ['Brown Button Foundation', 'Mothers Delivery Kit'],
}
