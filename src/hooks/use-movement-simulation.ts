import { useEffect, useRef, useState } from 'react'
import { MovementSimulator } from '@/lib/movementSimulation'
import { Engine, Module, HandlingEquipment, Position } from '@/lib/types'
import { PathPlanner } from '@/lib/pathPlanning'
import { toast } from 'sonner'

export function useMovementSimulation(
  engines: Engine[],
  modules: Module[],
  equipment: HandlingEquipment[]
) {
  const pathPlannerRef = useRef<PathPlanner>(new PathPlanner(1000, 600))
  const simulatorRef = useRef<MovementSimulator>(
    new MovementSimulator(pathPlannerRef.current)
  )
  const [, forceUpdate] = useState<object>({})
  const animationFrameRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    const simulator = simulatorRef.current

    const unsubscribe = simulator.subscribe(() => {
      forceUpdate({})
    })

    const animate = () => {
      simulator.updateSimulation()
      simulator.clearCompletedPaths()
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      unsubscribe()
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  const moveAsset = (
    assetId: string,
    assetType: 'engine' | 'module' | 'equipment',
    currentPosition: Position,
    targetGate: number,
    currentGate: number
  ) => {
    const pathPlanner = pathPlannerRef.current
    
    pathPlanner.updateObstacles(engines, modules, equipment, assetId)
    
    const targetPosition = { 
      x: 100 + targetGate * 200, 
      y: 300 + (Math.random() * 40 - 20) 
    }
    
    const assetRadius = assetType === 'engine' ? 40 : assetType === 'module' ? 25 : 35
    
    const pathResult = pathPlanner.planPath(currentPosition, targetPosition, assetRadius)
    
    simulatorRef.current.setPathResult(assetId, pathResult)
    
    if (!pathResult.collisionFree) {
      toast.warning('Collision risk detected in planned path', {
        description: 'Proceed with caution - path may intersect with obstacles'
      })
    }
    
    simulatorRef.current.startMovement(
      assetId,
      assetType,
      currentPosition,
      targetGate,
      currentGate,
      pathResult.path
    )
  }

  const getUpdatedEngines = (): Engine[] => {
    return engines.map(engine => {
      const position = simulatorRef.current.getPosition(engine.id)
      const path = simulatorRef.current.getActivePath(engine.id)
      
      if (position && path) {
        return {
          ...engine,
          position,
          gate: path.status === 'completed' ? path.endGate : engine.gate,
        }
      }
      
      return engine
    })
  }

  const getUpdatedModules = (): Module[] => {
    return modules.map(module => {
      const position = simulatorRef.current.getPosition(module.id)
      const path = simulatorRef.current.getActivePath(module.id)
      
      if (position && path) {
        return {
          ...module,
          position,
          gate: path.status === 'completed' ? path.endGate : module.gate,
        }
      }
      
      return module
    })
  }

  const getUpdatedEquipment = (): HandlingEquipment[] => {
    return equipment.map(eq => {
      const position = simulatorRef.current.getPosition(eq.id)
      const path = simulatorRef.current.getActivePath(eq.id)
      
      if (position && path) {
        return {
          ...eq,
          position,
          gate: path.status === 'completed' ? path.endGate : eq.gate,
        }
      }
      
      return eq
    })
  }

  const isAssetMoving = (assetId: string): boolean => {
    return simulatorRef.current.isMoving(assetId)
  }

  const getActiveMovements = () => {
    return simulatorRef.current.getActiveMovements()
  }

  const getPathPlanner = () => {
    return pathPlannerRef.current
  }

  const getPathResult = (assetId: string) => {
    return simulatorRef.current.getPathResult(assetId)
  }

  return {
    moveAsset,
    getUpdatedEngines,
    getUpdatedModules,
    getUpdatedEquipment,
    isAssetMoving,
    getActiveMovements,
    getPathPlanner,
    getPathResult,
  }
}
