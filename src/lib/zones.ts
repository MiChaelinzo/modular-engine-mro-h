import { WorkZone } from './types'

export const WORK_ZONES: WorkZone[] = [
  {
    id: 'zone-receiving',
    name: 'Receiving Area',
    type: 'receiving',
    gates: [0],
    color: 'oklch(0.55 0.15 270)',
    colorLight: 'oklch(0.55 0.15 270 / 0.15)',
    description: 'Initial engine intake and documentation',
    capacity: 3,
    currentOccupancy: 0
  },
  {
    id: 'zone-inspection',
    name: 'Inspection Zone',
    type: 'inspection',
    gates: [1],
    color: 'oklch(0.70 0.15 190)',
    colorLight: 'oklch(0.70 0.15 190 / 0.15)',
    description: 'Initial assessment and diagnostic evaluation',
    capacity: 3,
    currentOccupancy: 0
  },
  {
    id: 'zone-maintenance',
    name: 'Maintenance Bay',
    type: 'maintenance',
    gates: [2, 3],
    color: 'oklch(0.65 0.20 50)',
    colorLight: 'oklch(0.65 0.20 50 / 0.15)',
    description: 'Primary servicing and repair operations',
    capacity: 6,
    currentOccupancy: 0
  },
  {
    id: 'zone-testing',
    name: 'Testing Station',
    type: 'testing',
    gates: [4],
    color: 'oklch(0.75 0.15 210)',
    colorLight: 'oklch(0.75 0.15 210 / 0.15)',
    description: 'Post-maintenance validation and certification',
    capacity: 3,
    currentOccupancy: 0
  }
]

export function getZoneForGate(gate: number): WorkZone | undefined {
  return WORK_ZONES.find(zone => zone.gates.includes(gate))
}

export function getZoneColor(gate: number): string {
  const zone = getZoneForGate(gate)
  return zone ? zone.color : 'oklch(0.30 0.03 250)'
}

export function getZoneLightColor(gate: number): string {
  const zone = getZoneForGate(gate)
  return zone ? zone.colorLight : 'oklch(0.30 0.03 250 / 0.1)'
}
