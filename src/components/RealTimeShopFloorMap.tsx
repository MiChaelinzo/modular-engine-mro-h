import { useState, useEffect, useMemo } from 'react'
import { Engine, Module, HandlingEquipment, Position, WorkZone } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Engine as EngineIcon, Cube, Wrench, Target, Play, Pause, ArrowsClockwise, Users, CheckCircle, WarningCircle } from '@phosphor-icons/react'
import { useMovementSimulation } from '@/hooks/use-movement-simulation'
import { PathPlanningVisualization } from '@/components/PathPlanningVisualization'
import { toast } from 'sonner'
import { WORK_ZONES, getZoneForGate } from '@/lib/zones'

interface RealTimeShopFloorMapProps {
  engines: Engine[]
  modules: Module[]
  equipment: HandlingEquipment[]
  onEngineClick: (engine: Engine) => void
}

export function RealTimeShopFloorMap({ 
  engines, 
  modules, 
  equipment, 
  onEngineClick 
}: RealTimeShopFloorMapProps) {
  const simulation = useMovementSimulation(engines, modules, equipment)
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null)

  const updatedEngines = simulation.getUpdatedEngines()
  const updatedModules = simulation.getUpdatedModules()
  const updatedEquipment = simulation.getUpdatedEquipment()
  const activeMovements = simulation.getActiveMovements()

  const zoneCapacities = useMemo(() => {
    return WORK_ZONES.map(zone => {
      const occupancy = zone.gates.reduce((count, gate) => {
        const enginesInGate = updatedEngines.filter(e => e.gate === gate).length
        const modulesInGate = updatedModules.filter(m => m.gate === gate).length
        return count + enginesInGate + modulesInGate
      }, 0)
      
      const utilizationPercent = (occupancy / zone.capacity) * 100
      
      return {
        ...zone,
        currentOccupancy: occupancy,
        utilizationPercent,
        status: utilizationPercent >= 100 ? 'full' : 
                utilizationPercent >= 80 ? 'high' : 
                utilizationPercent >= 50 ? 'medium' : 'low'
      }
    })
  }, [updatedEngines, updatedModules])

  const startSimulation = () => {
    setIsSimulating(true)
    toast.success('Automated movement simulation started')

    const interval = setInterval(() => {
      const allAssets = [
        ...engines.map(e => ({ id: e.id, type: 'engine' as const, position: e.position, gate: e.gate })),
        ...modules.map(m => ({ id: m.id, type: 'module' as const, position: m.position, gate: m.gate })),
        ...equipment.map(eq => ({ id: eq.id, type: 'equipment' as const, position: eq.position, gate: eq.gate })),
      ]

      if (allAssets.length > 0) {
        const randomAsset = allAssets[Math.floor(Math.random() * allAssets.length)]
        const newGate = Math.floor(Math.random() * 5)
        
        if (newGate !== randomAsset.gate && !simulation.isAssetMoving(randomAsset.id)) {
          simulation.moveAsset(
            randomAsset.id,
            randomAsset.type,
            randomAsset.position,
            newGate,
            randomAsset.gate
          )
          
          const assetType = randomAsset.type === 'engine' ? 'Engine' : 
                           randomAsset.type === 'module' ? 'Module' : 'Equipment'
          toast.info(`${assetType} ${randomAsset.id.split('-')[0]} moving to Gate ${newGate}`)
        }
      }
    }, 3000)

    setSimulationInterval(interval)
  }

  const stopSimulation = () => {
    setIsSimulating(false)
    if (simulationInterval) {
      clearInterval(simulationInterval)
      setSimulationInterval(null)
    }
    toast.info('Automated movement simulation paused')
  }

  const moveAssetManually = (
    assetId: string,
    assetType: 'engine' | 'module' | 'equipment',
    currentPosition: Position,
    currentGate: number
  ) => {
    const newGate = (currentGate + 1) % 5
    simulation.moveAsset(assetId, assetType, currentPosition, newGate, currentGate)
    toast.success(`Manual movement initiated to Gate ${newGate}`)
  }

  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval)
      }
    }
  }, [simulationInterval])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-accent text-accent-foreground'
      case 'maintenance': return 'bg-secondary text-secondary-foreground'
      case 'alert': return 'bg-destructive text-destructive-foreground alert-pulse'
      case 'offline': return 'bg-muted text-muted-foreground'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const isMoving = (assetId: string) => simulation.isAssetMoving(assetId)

  const getCapacityColor = (status: string) => {
    switch (status) {
      case 'full': return 'text-destructive'
      case 'high': return 'text-secondary'
      case 'medium': return 'text-accent'
      case 'low': return 'text-muted-foreground'
      default: return 'text-muted-foreground'
    }
  }

  const getCapacityBgColor = (status: string) => {
    switch (status) {
      case 'full': return 'bg-destructive'
      case 'high': return 'bg-secondary'
      case 'medium': return 'bg-accent'
      case 'low': return 'bg-muted'
      default: return 'bg-muted'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            onClick={isSimulating ? stopSimulation : startSimulation}
            variant={isSimulating ? "destructive" : "default"}
            className="gap-2"
          >
            {isSimulating ? (
              <>
                <Pause size={16} weight="fill" />
                Pause Simulation
              </>
            ) : (
              <>
                <Play size={16} weight="fill" />
                Start Simulation
              </>
            )}
          </Button>
          
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline" className="gap-2">
              <ArrowsClockwise 
                size={14} 
                weight="bold" 
                className={isSimulating ? 'animate-spin' : ''} 
              />
              {activeMovements.length} Active Movements
            </Badge>
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground font-mono">
          Real-Time Position Tracking • ±1.5m accuracy
        </div>
      </div>

      <Card className="p-4 bg-muted/30">
        <div className="flex items-center gap-2 mb-3">
          <Users size={18} weight="duotone" className="text-accent" />
          <h3 className="text-sm font-semibold">Zone Capacity Overview</h3>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {zoneCapacities.map((zone) => (
            <div key={zone.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: zone.color }}
                  />
                  <span className="text-xs font-medium">{zone.name}</span>
                </div>
                <div className={`flex items-center gap-1 ${getCapacityColor(zone.status)}`}>
                  {zone.status === 'full' ? (
                    <WarningCircle size={14} weight="fill" />
                  ) : zone.status === 'high' ? (
                    <WarningCircle size={14} weight="duotone" />
                  ) : (
                    <CheckCircle size={14} weight="duotone" />
                  )}
                </div>
              </div>
              <div className={`h-2 w-full overflow-hidden rounded-full bg-primary/20 relative`}>
                <div
                  className={`h-full transition-all ${getCapacityBgColor(zone.status)}`}
                  style={{ width: `${Math.min(zone.utilizationPercent, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold">
                  {zone.currentOccupancy}/{zone.capacity}
                </span>
                <span className={`font-mono ${getCapacityColor(zone.status)}`}>
                  {Math.round(zone.utilizationPercent)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6 bg-card relative overflow-hidden">
        <div className="grid-pattern absolute inset-0 opacity-30" />
        
        <div className="relative" style={{ height: '600px' }}>
          <svg 
            className="absolute inset-0 pointer-events-none z-10" 
            style={{ width: '100%', height: '100%' }}
            preserveAspectRatio="none"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
                className="fill-accent"
              >
                <polygon points="0 0, 10 3, 0 6" />
              </marker>
              <marker
                id="arrowhead-warning"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
                className="fill-destructive"
              >
                <polygon points="0 0, 10 3, 0 6" />
              </marker>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {activeMovements.map((movement) => {
              const pathResult = simulation.getPathResult(movement.assetId)
              if (!pathResult || !pathResult.path || pathResult.path.length < 2) return null
              
              const containerWidth = 100
              const containerHeight = 100
              
              const pathPoints = pathResult.path.map(pos => {
                const xPercent = (pos.x / 1000) * 100
                const yPercent = (pos.y / 600) * 100
                return `${xPercent},${yPercent}`
              }).join(' ')
              
              const isWarning = !pathResult.collisionFree
              const strokeColor = isWarning ? 'rgb(255, 77, 77)' : 'rgb(154, 205, 242)'
              const markerId = isWarning ? 'arrowhead-warning' : 'arrowhead'
              
              return (
                <g key={movement.id}>
                  <polyline
                    points={pathPoints}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="0.3"
                    strokeOpacity="0.3"
                    strokeDasharray="2,2"
                    vectorEffect="non-scaling-stroke"
                  />
                  <polyline
                    points={pathPoints}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="0.5"
                    strokeOpacity="0.8"
                    markerEnd={`url(#${markerId})`}
                    vectorEffect="non-scaling-stroke"
                    filter="url(#glow)"
                  >
                    <animate
                      attributeName="stroke-dasharray"
                      values="0,10;10,0"
                      dur="1s"
                      repeatCount="indefinite"
                    />
                  </polyline>
                  
                  {pathResult.path.map((pos, idx) => {
                    if (idx === 0 || idx === pathResult.path.length - 1) return null
                    const xPercent = (pos.x / 1000) * 100
                    const yPercent = (pos.y / 600) * 100
                    return (
                      <circle
                        key={`waypoint-${movement.id}-${idx}`}
                        cx={`${xPercent}%`}
                        cy={`${yPercent}%`}
                        r="0.4"
                        fill={strokeColor}
                        opacity="0.6"
                        vectorEffect="non-scaling-stroke"
                      />
                    )
                  })}
                </g>
              )
            })}
          </svg>
          
          <div className="absolute inset-0">
            <div className="grid grid-cols-5 gap-4 h-full">
              {[0, 1, 2, 3, 4].map((gate) => {
                const zone = getZoneForGate(gate)
                const zoneCapacity = zoneCapacities.find(z => z.gates.includes(gate))
                const gateOccupancy = updatedEngines.filter(e => e.gate === gate).length + 
                                     updatedModules.filter(m => m.gate === gate).length
                const gateCapacity = zoneCapacity ? Math.ceil(zoneCapacity.capacity / zoneCapacity.gates.length) : 5
                const gateUtilization = (gateOccupancy / gateCapacity) * 100
                
                return (
                  <div 
                    key={gate} 
                    className="border-2 rounded-lg p-4 relative backdrop-blur-sm transition-all"
                    style={{
                      backgroundColor: zone ? zone.colorLight : 'oklch(0.30 0.03 250 / 0.1)',
                      borderColor: zone ? zone.color : 'oklch(0.30 0.03 250)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs font-mono uppercase flex items-center gap-2 font-semibold" style={{ color: zone ? zone.color : 'oklch(0.65 0.01 270)' }}>
                        <Target size={14} weight="duotone" />
                        Gate {gate}
                      </div>
                      <Badge 
                        variant="outline" 
                        className="text-[9px] px-1.5 py-0.5 font-mono font-semibold"
                        style={{
                          borderColor: zone ? zone.color : 'oklch(0.30 0.03 250)',
                          color: zone ? zone.color : 'oklch(0.65 0.01 270)',
                          backgroundColor: zone ? zone.colorLight : 'oklch(0.30 0.03 250 / 0.1)',
                        }}
                      >
                        {gateOccupancy}/{gateCapacity}
                      </Badge>
                    </div>
                    {zone && (
                      <div className="text-[9px] font-medium mb-2 opacity-80" style={{ color: zone.color }}>
                        {zone.name.toUpperCase()}
                      </div>
                    )}
                    
                    <div className="mb-3">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-black/10 relative">
                        <div
                          className="h-full transition-all"
                          style={{ 
                            width: `${Math.min(gateUtilization, 100)}%`,
                            backgroundColor: zone ? zone.color : 'oklch(0.65 0.01 270)',
                            opacity: 0.7
                          }}
                        />
                      </div>
                    </div>
                  
                  <div className="space-y-2">
                    {updatedEngines.filter(e => e.gate === gate).map((engine) => {
                      const moving = isMoving(engine.id)
                      return (
                        <div key={engine.id} className="group relative">
                          <button
                            onClick={() => onEngineClick(engine)}
                            onDoubleClick={() => moveAssetManually(engine.id, 'engine', engine.position, engine.gate)}
                            className="w-full"
                          >
                            <div className={`p-3 rounded border-2 transition-all ${getStatusColor(engine.status)} ${moving ? 'ring-2 ring-accent ring-offset-2 ring-offset-background animate-pulse' : 'hover:scale-105 hover:shadow-lg'}`}>
                              <div className="flex items-center gap-2 mb-1">
                                <EngineIcon size={20} weight="duotone" />
                                <span className="text-xs font-mono font-semibold">
                                  {engine.serialNumber}
                                </span>
                                {moving && (
                                  <ArrowsClockwise size={14} weight="bold" className="ml-auto animate-spin" />
                                )}
                              </div>
                              <div className="text-[10px] font-medium opacity-80">
                                {engine.type}
                              </div>
                              <div className="text-[10px] font-mono mt-1">
                                {engine.weight}kg
                              </div>
                              {moving && (
                                <div className="text-[9px] font-mono mt-1 text-accent-foreground">
                                  IN TRANSIT
                                </div>
                              )}
                            </div>
                          </button>
                        </div>
                      )
                    })}
                    
                    {updatedModules.filter(m => m.gate === gate).map((module) => {
                      const moving = isMoving(module.id)
                      return (
                        <div
                          key={module.id}
                          onDoubleClick={() => moveAssetManually(module.id, 'module', module.position, module.gate)}
                          className={`p-2 rounded border cursor-pointer ${getStatusColor(module.status)} ${moving ? 'ring-2 ring-accent animate-pulse' : ''}`}
                        >
                          <div className="flex items-center gap-1">
                            <Cube size={16} weight="duotone" />
                            <span className="text-[10px] font-mono">
                              {module.name}
                            </span>
                            {moving && (
                              <ArrowsClockwise size={12} weight="bold" className="ml-auto animate-spin" />
                            )}
                          </div>
                        </div>
                      )
                    })}
                    
                    {updatedEquipment.filter(e => e.gate === gate).map((eq) => {
                      const moving = isMoving(eq.id)
                      return (
                        <div
                          key={eq.id}
                          onDoubleClick={() => moveAssetManually(eq.id, 'equipment', eq.position, eq.gate)}
                          className={`p-2 rounded border cursor-pointer ${getStatusColor(eq.status)} ${moving ? 'ring-2 ring-accent animate-pulse' : ''}`}
                        >
                          <div className="flex items-center gap-1">
                            <Wrench size={16} weight="duotone" />
                            <span className="text-[10px] font-mono">
                              {eq.name}
                            </span>
                            {moving && (
                              <ArrowsClockwise size={12} weight="bold" className="ml-auto animate-spin" />
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                )
              })}
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mr-2">
              Asset Status:
            </div>
          </div>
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
          
          <div className="w-px h-6 bg-border mx-2" />
          
          <div className="flex items-center gap-2">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mr-2">
              Work Zones:
            </div>
          </div>
          {WORK_ZONES.map((zone) => (
            <div key={zone.id} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded"
                style={{ backgroundColor: zone.color }}
              />
              <span className="text-xs">{zone.name}</span>
            </div>
          ))}
          
          <div className="flex items-center gap-2 ml-auto">
            <ArrowsClockwise size={14} weight="bold" />
            <span className="text-xs text-muted-foreground">Double-click assets to manually move</span>
          </div>
        </div>
      </Card>

      {activeMovements.length > 0 && (
        <Card className="p-4 bg-muted/30">
          <div className="flex items-center gap-2 mb-3">
            <Target size={16} weight="duotone" className="text-accent" />
            <h3 className="text-sm font-semibold">Active Movements ({activeMovements.length})</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {activeMovements.map((movement) => {
              const engine = updatedEngines.find(e => e.id === movement.assetId)
              const module = updatedModules.find(m => m.id === movement.assetId)
              const equip = updatedEquipment.find(eq => eq.id === movement.assetId)
              
              const displayName = engine ? engine.serialNumber : 
                                 module ? module.name : 
                                 equip ? equip.name : 
                                 movement.assetId
              
              const pathResult = simulation.getPathResult(movement.assetId)
              
              return (
                <div key={movement.id} className="flex items-center gap-3 p-2 rounded bg-background/50 border border-border">
                  <div className="flex-1">
                    <div className="text-xs font-mono font-semibold">
                      {displayName}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Gate {movement.startGate} → Gate {movement.endGate}
                    </div>
                    {pathResult && (
                      <div className="text-[9px] text-muted-foreground mt-1">
                        {pathResult.collisionFree ? '✓ Clear path' : '⚠ Collision risk'}
                      </div>
                    )}
                  </div>
                  <ArrowsClockwise size={16} weight="bold" className="text-accent animate-spin" />
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {activeMovements.length > 0 && activeMovements[0] && (
        <PathPlanningVisualization
          pathResult={simulation.getPathResult(activeMovements[0].assetId) || null}
          obstacles={simulation.getPathPlanner().getDynamicObstacles()}
          startPosition={activeMovements[0].startPosition}
          endPosition={activeMovements[0].endPosition}
        />
      )}
    </div>
  )
}
