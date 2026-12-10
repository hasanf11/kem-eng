import type { DisciplineCode } from './disciplines'
import type { LocalizedText } from './types'

export type DisciplineDetail = {
  tagline: LocalizedText
  intro: LocalizedText
  scope: LocalizedText[]
  deliverables: LocalizedText[]
  standards: string[]
}

const L = (en: string): LocalizedText => ({ en })

export const disciplineDetails: Record<DisciplineCode, DisciplineDetail> = {
  HV: {
    tagline: L('Comfort, fresh air and smoke-free escape routes, sized for the real climate.'),
    intro: L(
      'KEM designs heating, ventilation and air conditioning systems that keep people comfortable and buildings safe, at the lowest running cost the project allows. Every system starts with a proper load calculation for Beirut, the Gulf or Africa, not a rule of thumb.',
    ),
    scope: [
      L('Cooling and heating load calculations and energy modelling'),
      L('System selection: VRF/VRV, chilled water, packaged and split units'),
      L('Fresh air, ventilation and heat recovery'),
      L('Smoke control, stair pressurisation and car park ventilation with CFD where needed'),
      L('Kitchen exhaust and specialised extract systems'),
      L('Duct and pipe routing coordinated in BIM'),
    ],
    deliverables: [L('Load calculation report'), L('Equipment schedules and specifications'), L('Design drawings and schematics'), L('BOQ and tender documents')],
    standards: ['ASHRAE 62.1', 'ASHRAE 90.1', 'NFPA 92', 'BS EN 12101', 'SMACNA'],
  },
  PL: {
    tagline: L('Clean water in, waste water out, without noise, smell or leaks.'),
    intro: L(
      'From the water tank to the last fixture, KEM designs plumbing systems that deliver enough pressure, enough hot water and reliable drainage. We size storage and pumps for local supply conditions, including intermittent mains water in Lebanon.',
    ),
    scope: [
      L('Cold and hot water supply, storage tanks and booster pumps'),
      L('Water treatment, filtration and softening'),
      L('Solar and central hot water systems'),
      L('Soil, waste, vent and stormwater drainage'),
      L('Sewage treatment plants and grey water reuse'),
      L('Swimming pool, fountain and irrigation MEP'),
    ],
    deliverables: [L('Water demand and storage calculations'), L('Pump and tank selections'), L('Riser diagrams and layouts'), L('BOQ and specifications')],
    standards: ['BS EN 806', 'BS EN 12056', 'IPC', 'UPC'],
  },
  FF: {
    tagline: L('Fire protection that passes inspection and works on the day it is needed.'),
    intro: L(
      'KEM designs fire protection systems to NFPA and local civil defence requirements. We size every system from a hazard classification and hydraulic calculation, and coordinate it with the architecture so sprinklers, hydrants and pump rooms fit where they must.',
    ),
    scope: [
      L('Hazard classification and fire strategy input'),
      L('Wet, dry and pre-action sprinkler systems'),
      L('Hydrants, landing valves and hose reels'),
      L('Fire pump rooms and fire water storage'),
      L('FM-200 and Novec 1230 clean agent systems'),
      L('Kitchen hood suppression and foam systems'),
    ],
    deliverables: [L('Hydraulic calculations'), L('Fire protection drawings'), L('Civil defence submission package'), L('Specifications and BOQ')],
    standards: ['NFPA 13', 'NFPA 14', 'NFPA 20', 'NFPA 2001', 'BS EN 12845'],
  },
  EL: {
    tagline: L('Power that is safe, sized correctly and always available.'),
    intro: L(
      'KEM designs electrical systems from the utility connection to the last socket, including standby power for markets where the grid cannot be relied on. Load schedules, cable sizing and protection coordination are calculated, documented and checked.',
    ),
    scope: [
      L('MV substations, transformers and LV distribution'),
      L('Load schedules, cable sizing and voltage drop'),
      L('Standby generators, synchronisation and ATS'),
      L('UPS and critical power'),
      L('Lighting design, controls and emergency lighting'),
      L('Earthing, lightning protection, solar PV and EV charging'),
    ],
    deliverables: [L('Single-line diagrams'), L('Load schedules and calculations'), L('Lighting calculations'), L('Layouts, specifications and BOQ')],
    standards: ['IEC 60364', 'BS 7671', 'IEC 62305', 'BS 5266', 'EN 12464-1'],
  },
  LC: {
    tagline: L('The networks that keep a building safe, secure and connected.'),
    intro: L(
      'Low current (ELV) systems are where safety, security and data meet. KEM designs them as one integrated network, with structured cabling and containment planned from the start so every system has a route, a rack and a power supply.',
    ),
    scope: [
      L('Addressable fire alarm and detection'),
      L('Structured cabling, data networks and Wi-Fi'),
      L('CCTV and video management'),
      L('Access control, intercom and visitor management'),
      L('Public address and voice evacuation'),
      L('Audio-visual and IPTV'),
    ],
    deliverables: [L('System schematics and riser diagrams'), L('Device layouts'), L('Rack and containment design'), L('Specifications and BOQ')],
    standards: ['NFPA 72', 'BS 5839', 'TIA-568', 'EN 50131', 'EN 54'],
  },
  BM: {
    tagline: L('One brain for the building: monitor, control and save energy.'),
    intro: L(
      'KEM designs building management and smart building systems that connect HVAC, lighting, power and plumbing into one control layer. We work with Siemens BMS and KNX, and design energy metering so owners can see what each system costs to run.',
    ),
    scope: [
      L('Siemens BMS architecture and points schedules'),
      L('KNX home and building automation'),
      L('Energy metering and monitoring dashboards'),
      L('Integration of HVAC, lighting, generators and pumps'),
    ],
    deliverables: [L('BMS architecture and points list'), L('Control sequences'), L('Integration matrix'), L('Specifications and BOQ')],
    standards: ['ISO 16484', 'KNX / EN 50090', 'BACnet', 'Modbus'],
  },
  SP: {
    tagline: L('The systems that make hospitals, hotels and kitchens work.'),
    intro: L(
      'Some buildings need more than the usual MEP. KEM designs special systems for healthcare, hospitality and industry, and coordinates lifts and escalators with every other discipline.',
    ),
    scope: [
      L('Medical gas pipeline systems'),
      L('Steam generation and distribution, laundry systems'),
      L('LPG storage and distribution'),
      L('Lift and escalator coordination'),
    ],
    deliverables: [L('System design and calculations'), L('Layouts and schematics'), L('Specifications and BOQ')],
    standards: ['HTM 02-01', 'NFPA 99', 'NFPA 58', 'EN 81'],
  },
  ES: {
    tagline: L('Design, coordination and handover, done by the same team.'),
    intro: L(
      'Engineering services are how KEM delivers all of the above: complete MEP design packages, BIM models and shop drawings, quantity surveying, and testing and commissioning at handover.',
    ),
    scope: [
      L('Concept, schematic and detailed MEP design'),
      L('BIM modelling, clash detection and shop drawings'),
      L('BOQ, cost estimates and tender documents'),
      L('Testing, commissioning and handover'),
    ],
    deliverables: [L('Design packages'), L('Coordinated BIM model'), L('BOQ and cost plan'), L('Commissioning reports')],
    standards: ['BIM (ISO 19650)', 'FIDIC', 'CIBSE Commissioning Codes', 'ASHRAE Guideline 0'],
  },
}
