import type { Faq, Insight } from '@/lib/insights/types'
import { blocksText, countWords, readingMinutes, type ArticleBlock } from '@/lib/insights/types'

const article = (a: Omit<Insight, 'body' | 'readMinutes' | 'sample' | 'cover' | 'author'> & { blocks: ArticleBlock[] }): Insight => ({
  ...a,
  author: 'KEM Engineering',
  cover: null,
  readMinutes: readingMinutes(countWords(blocksText(a.blocks))),
  body: { kind: 'blocks', value: a.blocks },
  sample: true,
})

/**
 * SAMPLE articles shown until KEM publishes its own in the admin (Content › Insights).
 * They are marked as samples on the site.
 */
export const sampleInsights: Insight[] = [
  article({
    id: 's1',
    slug: 'chilled-water-or-vrf',
    title: 'Chilled water or VRF: choosing the cooling system for your building',
    excerpt: 'Building size, load profile, maintenance and future flexibility decide which system makes sense. Here is how we weigh them.',
    category: 'guides',
    disciplines: ['HV'],
    publishedAt: '2026-10-06',
    blocks: [
      { type: 'p', text: 'Most owners in Lebanon, Africa and the Gulf end up choosing between two families of air conditioning: a central chilled water plant, or variable refrigerant flow (VRF) units serving each zone. Both work well. The right answer depends on the building, not on habit.' },
      { type: 'h2', text: 'When chilled water makes sense' },
      { type: 'ul', items: ['Large buildings with high, steady loads: hotels, hospitals, malls, office towers.', 'Projects that need tight humidity control or a lot of fresh air.', 'Owners with an on-site maintenance team and a long ownership horizon.', 'Sites where a central plant can be shared between several buildings.'] },
      { type: 'h2', text: 'When VRF makes sense' },
      { type: 'ul', items: ['Residential buildings and offices where each tenant pays for their own cooling.', 'Phased projects where floors are fitted out at different times.', 'Buildings without space for a plant room and cooling towers.'] },
      { type: 'h2', text: 'What we look at' },
      { type: 'p', text: 'We model the cooling load hour by hour (ASHRAE methods), compare the first cost, running cost and maintenance of each option over the life of the building, and check practical limits such as refrigerant pipe lengths, roof space and power supply. The result is a short comparison the owner can decide on.' },
      { type: 'quote', text: 'The cheapest system to buy is rarely the cheapest system to own.' },
      { type: 'p', text: 'If you are at concept stage, a one-hour call with our HVAC team is usually enough to narrow the choice.' },
    ],
  }),
  article({
    id: 's2',
    slug: 'what-a-good-mep-tender-package-contains',
    title: 'What a good MEP tender package contains',
    excerpt: 'Clear drawings, a specification that matches them and a bill of quantities contractors can price: the three things that keep tenders comparable.',
    category: 'guides',
    disciplines: ['ES'],
    publishedAt: '2026-09-15',
    blocks: [
      { type: 'p', text: 'Most disputes on site start in the tender package. When drawings, specification and quantities disagree, every contractor prices a different building and the lowest bid is rarely the lowest final cost.' },
      { type: 'h2', text: 'The three parts' },
      { type: 'ul', items: ['Drawings coordinated between disciplines and with the architecture, at a level contractors can price.', 'A specification written for this project, naming standards (ASHRAE, NFPA, BS EN, IEC) and acceptable makes.', 'A bill of quantities measured from the drawings, with clear item descriptions.'] },
      { type: 'h2', text: 'Contract conditions' },
      { type: 'p', text: 'We recommend FIDIC-based conditions, with the MEP particular conditions covering testing and commissioning, spare parts, training and as-built documents. These are the items most often left out of a price.' },
      { type: 'h2', text: 'Before issuing' },
      { type: 'p', text: 'A final check across disciplines catches clashes and gaps before contractors see them. It is far cheaper to fix a drawing than to agree a variation.' },
    ],
  }),
  article({
    id: 's3',
    slug: 'nfpa-sprinkler-design-basics',
    title: 'Sprinkler design basics under NFPA 13',
    excerpt: 'Hazard classification, design density and water supply: the decisions behind every sprinkler layout.',
    category: 'standards',
    disciplines: ['FF'],
    publishedAt: '2026-08-25',
    blocks: [
      { type: 'p', text: 'Sprinkler systems are designed to NFPA 13 on most of our projects, with local civil defence requirements on top. The layout on the drawing is the last step; three decisions come first.' },
      { type: 'h2', text: '1. Hazard classification' },
      { type: 'p', text: 'Each area is classified by what it contains: light hazard for offices and apartments, ordinary hazard for car parks, kitchens and shops, extra hazard for some storage and industrial uses. The class sets the design density and the area the system must cover at once.' },
      { type: 'h2', text: '2. Water supply' },
      { type: 'p', text: 'The fire pump and tank are sized for the most demanding area plus hose streams, for the duration the standard requires. On many sites the tank is the larger constraint than the pump.' },
      { type: 'h2', text: '3. Hydraulic calculation' },
      { type: 'p', text: 'Pipe sizes come from a hydraulic calculation of the most remote area, not from tables. This is what the authority and the insurer will check.' },
      { type: 'p', text: 'Our Check My Design service reviews existing fire fighting designs against NFPA and local requirements before they go to the authority.' },
    ],
  }),
  article({
    id: 's4',
    slug: 'what-drives-mep-construction-cost',
    title: 'What drives MEP construction cost',
    excerpt: 'Building type, specification level and location move the MEP budget far more than any single piece of equipment.',
    category: 'costs',
    disciplines: ['HV', 'EL', 'PL'],
    publishedAt: '2026-07-30',
    blocks: [
      { type: 'p', text: 'MEP systems are often a third or more of a building’s construction cost, and more in hospitals and data rooms. Owners usually ask for a single number early on; the honest answer is a range, and knowing what moves it helps keep it under control.' },
      { type: 'h2', text: 'The big factors' },
      { type: 'ul', items: ['Building type: a hospital needs medical gases, more air changes and backup power; a warehouse needs very little.', 'Specification level: premium equipment, more redundancy and smart building systems all add cost.', 'Location: import duties, logistics and labour vary a lot between Lebanon, Africa and the Gulf.', 'Design decisions: central or distributed plant, cable routes and riser positions.'] },
      { type: 'h2', text: 'Getting a first estimate' },
      { type: 'p', text: 'Our construction cost calculator gives an indicative range by discipline from a few inputs. It is a starting point for budgeting, not a quotation; a proper estimate comes from measured quantities.' },
    ],
  }),
]

/** SAMPLE questions shown until KEM adds its own in the admin (Content › FAQ). */
export const sampleFaqs: Faq[] = [
  { id: 'f1', category: 'general', question: 'What does KEM Engineering do?', answer: 'KEM is an MEP engineering firm based in Beirut. We design and supervise mechanical, electrical and plumbing systems: HVAC, plumbing, fire fighting, electrical power, low current, BMS and smart building, and special systems such as medical gases.' },
  { id: 'f2', category: 'general', question: 'Where do you work?', answer: 'Our office is in Beirut and we work across Lebanon, Africa and the Gulf. Design is done from Beirut; site supervision is arranged for each project.' },
  { id: 'f3', category: 'general', question: 'Which standards do you design to?', answer: 'We design to ASHRAE, NFPA, BS and BS EN, and IEC standards, together with local codes and authority requirements. Contracts are usually based on FIDIC, and we deliver in BIM when the project needs it.' },
  { id: 'f4', category: 'services', question: 'Can you take on only one discipline, such as fire fighting?', answer: 'Yes. You can appoint us for a single discipline, several, or the full MEP scope.' },
  { id: 'f5', category: 'services', question: 'Do you supervise construction?', answer: 'Yes. We review submittals and shop drawings, inspect works on site, witness testing and commissioning, and check as-built documents.' },
  { id: 'f6', category: 'services', question: 'Can you review a design made by someone else?', answer: 'Yes. Check My Design is a peer review of an existing MEP design against the standards and the brief. You receive a written report with comments ranked by importance.' },
  { id: 'f7', category: 'fees', question: 'How are your design fees calculated?', answer: 'Fees depend on the building type and area, the disciplines and stages in scope, and the location. The design fee calculator gives an indicative range in a minute; we confirm the fee in a written proposal.' },
  { id: 'f8', category: 'fees', question: 'Are the calculator results a quotation?', answer: 'No. The calculators give indicative ranges for early budgeting. A quotation comes only from a written proposal for your project.' },
  { id: 'f9', category: 'process', question: 'What do you need from me to start?', answer: 'Architectural drawings (even early ones), the project location and use, and the scope you want. The Start a project form lists everything and lets you upload files securely.' },
  { id: 'f10', category: 'process', question: 'Will you sign an NDA?', answer: 'Yes. We sign your NDA before you share drawings if you need one. Files you upload go to private, encrypted storage and are seen only by the engineers on your request.' },
  { id: 'f11', category: 'tools', question: 'Are the AI assistant’s answers engineering advice?', answer: 'No. The assistant answers general questions about KEM and MEP engineering. Its answers can be wrong and are not a substitute for a design by a qualified engineer.' },
  { id: 'f12', category: 'portal', question: 'What is the client portal?', answer: 'Clients with an active project get a private login to follow their project, download documents and track submittals and approvals. We send the invitation when the project starts.' },
].map((f) => ({ ...f, category: f.category as Faq['category'], sample: true }))
