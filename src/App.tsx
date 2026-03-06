import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ShopFloorMap } from '@/components/ShopFloorMap'
import { WorkflowDashboard } from '@/components/WorkflowDashboard'
import { MetricsPanel } from '@/components/MetricsPanel'
import { Engine, Module, HandlingEquipment, WorkOrder, SafetyAlert } from '@/lib/types'
import { Engine as EngineIcon, ChartLine, Warning, Wrench } from '@phosphor-icons/react'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'

function App() {
  const [engines] = useKV<Engine[]>('engines', [])
  const [modules] = useKV<Module[]>('modules', [])
  const [equipment] = useKV<HandlingEquipment[]>('equipment', [])
  const [workOrders] = useKV<WorkOrder[]>('workOrders', [])
  const [alerts] = useKV<SafetyAlert[]>('alerts', [])
  
  const [selectedEngine, setSelectedEngine] = useState<Engine | null>(null)

  const safeEngines = engines || []
  const safeModules = modules || []
  const safeEquipment = equipment || []
  const safeWorkOrders = workOrders || []
  const safeAlerts = alerts || []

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
                <div className="text-xs text-muted-foreground uppercase">Alerts</div>
                <div className="text-2xl font-mono font-bold text-destructive">
                  {safeAlerts.filter(a => !a.resolved).length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-8 py-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <ChartLine size={16} weight="duotone" />
              Overview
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
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Shop Floor View</h2>
              <ShopFloorMap 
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