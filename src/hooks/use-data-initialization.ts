import { useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Engine, Module, HandlingEquipment, WorkOrder, SafetyAlert } from '@/lib/types'

export function useDataInitialization() {
  const [engines, setEngines] = useKV<Engine[]>('engines', [])
  const [modules, setModules] = useKV<Module[]>('modules', [])
  const [equipment, setEquipment] = useKV<HandlingEquipment[]>('equipment', [])
  const [workOrders, setWorkOrders] = useKV<WorkOrder[]>('workOrders', [])
  const [alerts, setAlerts] = useKV<SafetyAlert[]>('alerts', [])

  useEffect(() => {
    if (!engines || engines.length === 0) {
      const sampleEngines: Engine[] = [
        {
          id: 'eng-001',
          type: 'Trent XWB-84k',
          serialNumber: 'TXW84-3421',
          status: 'operational',
          position: { x: 150, y: 300 },
          gate: 0,
          weight: 3200,
          lastMaintenance: '2024-01-15',
          nextMaintenance: '2024-07-15',
          healthScore: 94,
        },
        {
          id: 'eng-002',
          type: 'Trent 700',
          serialNumber: 'T700-8912',
          status: 'maintenance',
          position: { x: 350, y: 290 },
          gate: 1,
          weight: 2950,
          lastMaintenance: '2024-02-20',
          nextMaintenance: '2024-08-20',
          healthScore: 87,
        },
        {
          id: 'eng-003',
          type: 'Trent XWB-97k',
          serialNumber: 'TXW97-5634',
          status: 'operational',
          position: { x: 550, y: 310 },
          gate: 2,
          weight: 3500,
          lastMaintenance: '2024-03-10',
          nextMaintenance: '2024-09-10',
          healthScore: 96,
        },
      ]
      setEngines(sampleEngines)
    }

    if (!modules || modules.length === 0) {
      const sampleModules: Module[] = [
        {
          id: 'mod-001',
          name: 'HP Compressor',
          engineId: 'eng-002',
          type: 'compressor',
          weight: 850,
          status: 'maintenance',
          position: { x: 370, y: 320 },
          gate: 1,
        },
        {
          id: 'mod-002',
          name: 'Combustor',
          engineId: 'eng-002',
          type: 'combustor',
          weight: 620,
          status: 'operational',
          position: { x: 370, y: 260 },
          gate: 1,
        },
      ]
      setModules(sampleModules)
    }

    if (!equipment || equipment.length === 0) {
      const sampleEquipment: HandlingEquipment[] = [
        {
          id: 'eq-001',
          name: 'Smart Stand Alpha',
          status: 'operational',
          position: { x: 750, y: 300 },
          gate: 3,
          loadCycles: 1240,
          maxLoadCycles: 10000,
          structuralHealth: 92,
          lastCalibration: '2024-02-01',
          currentLoad: 0,
          maxLoad: 3500,
        },
        {
          id: 'eq-002',
          name: 'Smart Stand Beta',
          status: 'operational',
          position: { x: 950, y: 310 },
          gate: 4,
          loadCycles: 3890,
          maxLoadCycles: 10000,
          structuralHealth: 88,
          lastCalibration: '2024-01-15',
          currentLoad: 0,
          maxLoad: 3500,
        },
      ]
      setEquipment(sampleEquipment)
    }

    if (!workOrders || workOrders.length === 0) {
      const sampleWorkOrders: WorkOrder[] = [
        {
          id: 'wo-001',
          engineId: 'eng-002',
          title: 'Full Module Replacement - Compressor',
          status: 'in-progress',
          priority: 'high',
          assignedGate: 1,
          technicianCount: 8,
          estimatedDays: 12,
          progressPercentage: 45,
          startDate: '2024-03-01',
          dueDate: '2024-03-13',
          tasks: [
            {
              id: 'task-001',
              title: 'Remove HP Compressor',
              status: 'completed',
              dependencies: [],
              estimatedHours: 16,
              assignedTechnicians: ['tech-001', 'tech-002'],
            },
            {
              id: 'task-002',
              title: 'Inspect Mounting Points',
              status: 'in-progress',
              dependencies: ['task-001'],
              estimatedHours: 8,
              assignedTechnicians: ['tech-003'],
            },
            {
              id: 'task-003',
              title: 'Install New Compressor',
              status: 'pending',
              dependencies: ['task-002'],
              estimatedHours: 20,
              assignedTechnicians: ['tech-001', 'tech-002', 'tech-004'],
            },
          ],
        },
        {
          id: 'wo-002',
          engineId: 'eng-003',
          title: 'Routine Inspection & Calibration',
          status: 'pending',
          priority: 'medium',
          assignedGate: 2,
          technicianCount: 4,
          estimatedDays: 5,
          progressPercentage: 0,
          startDate: '2024-03-15',
          dueDate: '2024-03-20',
          tasks: [
            {
              id: 'task-004',
              title: 'Visual Inspection',
              status: 'pending',
              dependencies: [],
              estimatedHours: 4,
              assignedTechnicians: ['tech-005'],
            },
            {
              id: 'task-005',
              title: 'Sensor Calibration',
              status: 'pending',
              dependencies: ['task-004'],
              estimatedHours: 6,
              assignedTechnicians: ['tech-006'],
            },
          ],
        },
      ]
      setWorkOrders(sampleWorkOrders)
    }

    if (!alerts || alerts.length === 0) {
      const sampleAlerts: SafetyAlert[] = [
        {
          id: 'alert-001',
          level: 'warning',
          title: 'Load Cycle Threshold Approaching',
          description: 'Smart Stand Beta approaching 40% of maximum load cycles. Schedule maintenance inspection.',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          equipmentId: 'eq-002',
          resolved: false,
        },
      ]
      setAlerts(sampleAlerts)
    }
  }, [])

  return {
    engines: engines || [],
    modules: modules || [],
    equipment: equipment || [],
    workOrders: workOrders || [],
    alerts: alerts || [],
  }
}
