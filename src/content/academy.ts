import type { Reel } from '@/lib/academy/reels'

/**
 * SAMPLE academy entries shown until KEM adds its own reel links in the admin.
 * They have no video and are marked as samples on the page.
 */
export const sampleReels: Reel[] = [
  { id: 's1', code: '', kind: 'reel', discipline: 'HV', topic: 'basics', title: 'VRF or chilled water: which suits your building?', summary: 'How building size, load profile and maintenance shape the choice.', cover: null, sample: true },
  { id: 's2', code: '', kind: 'reel', discipline: 'FF', topic: 'codes', title: 'Sprinkler coverage under NFPA 13 in 60 seconds', summary: 'Hazard classes, spacing and why the riser room matters.', cover: null, sample: true },
  { id: 's3', code: '', kind: 'reel', discipline: 'EL', topic: 'design', title: 'Sizing a generator for a residential tower', summary: 'Essential loads, lifts, pumps and the step load that trips undersized sets.', cover: null, sample: true },
  { id: 's4', code: '', kind: 'reel', discipline: 'PL', topic: 'site', title: 'Pressure testing water pipes on site', summary: 'What a proper test looks like before the ceilings close.', cover: null, sample: true },
  { id: 's5', code: '', kind: 'reel', discipline: 'BM', topic: 'products', title: 'What a BMS actually controls', summary: 'From chillers to lighting scenes: one dashboard for the whole building.', cover: null, sample: true },
  { id: 's6', code: '', kind: 'reel', discipline: 'LC', topic: 'maintenance', title: 'Fire alarm maintenance checklist', summary: 'The monthly and yearly checks that keep a system compliant.', cover: null, sample: true },
]
