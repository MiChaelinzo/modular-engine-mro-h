import { useState, useMemo } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RealTimeShopFloorMap } from '@/components/RealTimeShopFloorMap'
import { WorkflowDashboard } from '@/components/WorkflowDashboard'
import { MetricsPanel } from '@/components/MetricsPanel'
import { HistoricalCapacityAnalytics } from '@/components/HistoricalCapacityAnalytics'
import { PredictiveCapacityForecast } from '@/components/PredictiveCapacityForecast'
import { AlertConfigPanel } from '@/components/AlertConfigPanel'
import { AlertMonitorPanel } from '@/components/AlertMonitorPanel'
import { Engine } from '@/lib/types'
import { Engine as EngineIcon, ChartLine, Warning, Wrench, ChartBar, Brain, Faders, Bell } from '@phosphor-icons/react'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import { useDataInitialization } from '@/hooks/use-data-initialization'
import { generateHistoricalCapacityData } from '@/lib/capacityAnalytics'
import { useAlertMonitoring } from '@/hooks/use-alert-monitoring'
import { Badge } from '@/components/ui/badge'

function App() {
  const { engines, modules, equipment, workOrders, alerts } = useDataInitialization()
  const [selectedEngine, setSelectedEngine] = useState<Engine | null>(null)

  const safeEngines = engines || []
  const safeModules = modules || []
  const safeEquipment = equipment || []
  const safeWorkOrders = workOrders || []
  const safeAlerts = alerts || []

  const zones = [
    {
      id: 'zone-receiving',
      name: 'Receiving Area',
      type: 'receiving',
      gates: [0],
      color: 'oklch(0.55 0.15 270)',
      capacity: 3
    },
    {
      id: 'zone-inspection',
      name: 'Inspection Zone',
      type: 'inspection',
      gates: [1],
      color: 'oklch(0.70 0.15 190)',
      capacity: 3
    },
    {
      id: 'zone-maintenance',
      name: 'Maintenance Bay',
      type: 'maintenance',
      gates: [2, 3],
      color: 'oklch(0.65 0.20 50)',
      capacity: 6
    },
    {
      id: 'zone-testing',
      name: 'Testing Station',
      type: 'testing',
      gates: [4],
      color: 'oklch(0.75 0.15 210)',
      capacity: 3
    }
  ]

  const zoneCapacities = useMemo(() => {
    return zones.map(zone => {
      const occupancy = zone.gates.reduce((count, gate) => {
        const enginesInGate = safeEngines.filter(e => e.gate === gate).length
        const modulesInGate = safeModules.filter(m => m.gate === gate).length
        return count + enginesInGate + modulesInGate
      }, 0)
      
      const utilizationPercent = (occupancy / zone.capacity) * 100
      
      return {
        id: zone.id,
        name: zone.name,
        currentOccupancy: occupancy,
        capacity: zone.capacity,
        utilizationPercent
      }
    })
  }, [safeEngines, safeModules, zones])

  const alertMonitor = useAlertMonitoring(zoneCapacities)
  const historicalData = useMemo(() => generateHistoricalCapacityData(zones), [zones])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />
      
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-primary flex items-center justify-center">
                  <EngineIcon size={24} weight="duotone" className="text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">SMART Stand MRO</h1>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    Modular Handling Operations System
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-xs text-muted-foreground uppercase">Active Engines</div>
                <div className="text-2xl font-mono font-bold text-accent">{safeEngines.length}</div>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-right">
                <div className="text-xs text-muted-foreground uppercase">Work Orders</div>
                <div className="text-2xl font-mono font-bold text-accent">{safeWorkOrders.length}</div>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-right">
                <div className="text-xs text-muted-foreground uppercase">Capacity Alerts</div>
                <div className="text-2xl font-mono font-bold text-destructive flex items-center gap-2">
                  {alertMonitor.unresolvedAlerts.length}
                  {alertMonitor.unresolvedAlerts.some(a => a.severity === 'critical') && (
                    <Bell size={20} weight="fill" className="text-destructive animate-pulse" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-8 py-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-5xl grid-cols-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <ChartLine size={16} weight="duotone" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="monitor" className="flex items-center gap-2 relative">
              <Bell size={16} weight="duotone" />
              Monitor
              {alertMonitor.unresolvedAlerts.length > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {alertMonitor.unresolvedAlerts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="forecast" className="flex items-center gap-2">
              <Brain size={16} weight="duotone" />
              AI Forecast
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <ChartBar size={16} weight="duotone" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="workflows" className="flex items-center gap-2">
              <EngineIcon size={16} weight="duotone" />
              Workflows
            </TabsTrigger>
            <TabsTrigger value="equipment" className="flex items-center gap-2">
              <Wrench size={16} weight="duotone" />
              Equipment
            </TabsTrigger>
            <TabsTrigger value="safety" className="flex items-center gap-2">
              <Warning size={16} weight="duotone" />
              Safety
            </TabsTrigger>
            <TabsTrigger value="config" className="flex items-center gap-2">
              <Faders size={16} weight="duotone" />
              Config
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Shop Floor View</h2>
              <RealTimeShopFloorMap 
                engines={safeEngines}
                modules={safeModules}
                equipment={safeEquipment}
                onEngineClick={setSelectedEngine}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Active Work Orders</h2>
                <WorkflowDashboard workOrders={safeWorkOrders.slice(0, 2)} />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-4">System Metrics</h2>
                <MetricsPanel equipment={safeEquipment} alerts={safeAlerts} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="monitor" className="space-y-6">
            <AlertMonitorPanel 
              alerts={alertMonitor.activeAlerts}
              onDismiss={alertMonitor.dismissAlert}
              onClearResolved={alertMonitor.clearResolvedAlerts}
              onClearAll={alertMonitor.clearAllAlerts}
            />
          </TabsContent>

          <TabsContent value="forecast" className="space-y-6">
            <PredictiveCapacityForecast zones={zones} historicalData={historicalData} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <HistoricalCapacityAnalytics zones={zones} />
          </TabsContent>

          <TabsContent value="workflows" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">All Work Orders</h2>
              <WorkflowDashboard workOrders={safeWorkOrders} />
            </div>
          </TabsContent>

          <TabsContent value="equipment" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Equipment Status</h2>
              <MetricsPanel equipment={safeEquipment} alerts={[]} />
            </div>
          </TabsContent>

          <TabsContent value="safety" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Safety Monitoring</h2>
              <MetricsPanel equipment={safeEquipment} alerts={safeAlerts} />
            </div>
          </TabsContent>

          <TabsContent value="config" className="space-y-6">
            <AlertConfigPanel />
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!selectedEngine} onOpenChange={() => setSelectedEngine(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <EngineIcon size={28} weight="duotone" className="text-accent" />
              {selectedEngine?.serialNumber} - {selectedEngine?.type}
            </DialogTitle>
          </DialogHeader>
          
          {selectedEngine && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded bg-muted/30 border border-border">
                  <div className="text-xs text-muted-foreground uppercase mb-1">Status</div>
                  <div className="font-mono font-semibold text-lg capitalize">{selectedEngine.status}</div>
                </div>
                <div className="p-4 rounded bg-muted/30 border border-border">
                  <div className="text-xs text-muted-foreground uppercase mb-1">Gate</div>
                  <div className="font-mono font-semibold text-lg">{selectedEngine.gate}</div>
                </div>
                <div className="p-4 rounded bg-muted/30 border border-border">
                  <div className="text-xs text-muted-foreground uppercase mb-1">Weight</div>
                  <div className="font-mono font-semibold text-lg">{selectedEngine.weight} kg</div>
                </div>
                <div className="p-4 rounded bg-muted/30 border border-border">
                  <div className="text-xs text-muted-foreground uppercase mb-1">Health Score</div>
                  <div className="font-mono font-semibold text-lg text-accent">{selectedEngine.healthScore}%</div>
                </div>
              </div>
              
              <div className="p-4 rounded bg-muted/30 border border-border">
                <div className="text-xs text-muted-foreground uppercase mb-2">Maintenance Schedule</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Last Maintenance:</span>
                    <span className="font-mono">{new Date(selectedEngine.lastMaintenance).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Maintenance:</span>
                    <span className="font-mono">{new Date(selectedEngine.nextMaintenance).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App