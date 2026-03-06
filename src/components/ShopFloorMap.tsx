import { Engine, Module, HandlingEquipment } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Engine as EngineIcon, Cube, Wrench } from '@phosphor-icons/react'

interface ShopFloorMapProps {
  engines: Engine[]
  modules: Module[]
  equipment: HandlingEquipment[]
  onEngineClick: (engine: Engine) => void
}

export function ShopFloorMap({ engines, modules, equipment, onEngineClick }: ShopFloorMapProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-accent text-accent-foreground'
      case 'maintenance': return 'bg-secondary text-secondary-foreground'
      case 'alert': return 'bg-destructive text-destructive-foreground alert-pulse'
      case 'offline': return 'bg-muted text-muted-foreground'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <Card className="p-6 bg-card relative overflow-hidden">
      <div className="grid-pattern absolute inset-0 opacity-30" />
      
      <div className="relative" style={{ height: '600px' }}>
        <div className="absolute inset-0">
          <div className="grid grid-cols-5 gap-4 h-full">
            {[0, 1, 2, 3, 4].map((gate) => (
              <div key={gate} className="border border-border rounded-lg p-4 relative">
                <div className="text-xs font-mono text-muted-foreground uppercase mb-4">
                  Gate {gate}
                </div>
                
                <div className="space-y-2">
                  {engines.filter(e => e.gate === gate).map((engine) => (
                    <button
                      key={engine.id}
                      onClick={() => onEngineClick(engine)}
                      className="w-full group"
                    >
                      <div className={`p-3 rounded border-2 transition-all ${getStatusColor(engine.status)} hover:scale-105 hover:shadow-lg`}>
                        <div className="flex items-center gap-2 mb-1">
                          <EngineIcon size={20} weight="duotone" />
                          <span className="text-xs font-mono font-semibold">
                            {engine.serialNumber}
                          </span>
                        </div>
                        <div className="text-[10px] font-medium opacity-80">
                          {engine.type}
                        </div>
                        <div className="text-[10px] font-mono mt-1">
                          {engine.weight}kg
                        </div>
                      </div>
                    </button>
                  ))}
                  
                  {modules.filter(m => m.gate === gate).map((module) => (
                    <div
                      key={module.id}
                      className={`p-2 rounded border ${getStatusColor(module.status)}`}
                    >
                      <div className="flex items-center gap-1">
                        <Cube size={16} weight="duotone" />
                        <span className="text-[10px] font-mono">
                          {module.name}
                        </span>
                      </div>
                    </div>
                  ))}
                  
                  {equipment.filter(e => e.gate === gate).map((eq) => (
                    <div
                      key={eq.id}
                      className={`p-2 rounded border ${getStatusColor(eq.status)}`}
                    >
                      <div className="flex items-center gap-1">
                        <Wrench size={16} weight="duotone" />
                        <span className="text-[10px] font-mono">
                          {eq.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex gap-4 mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <Badge className="bg-accent text-accent-foreground">●</Badge>
          <span className="text-xs">Operational</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-secondary text-secondary-foreground">●</Badge>
          <span className="text-xs">Maintenance</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-destructive text-destructive-foreground">●</Badge>
          <span className="text-xs">Alert</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-muted text-muted-foreground">●</Badge>
          <span className="text-xs">Offline</span>
        </div>
      </div>
    </Card>
  )
}
