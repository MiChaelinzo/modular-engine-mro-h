import { useEffect, useRef, useState } from 'react'
import { MovementSimulator } from '@/lib/movementSimulation'
import { Engine, Module, HandlingEquipment, Position } from '@/lib/types'

export function useMovementSimulation(
  engines: Engine[],
  modules: Module[],
  equipment: HandlingEquipment[]
) {
  const simulatorRef = useRef<MovementSimulator>(new MovementSimulator())
  const [, forceUpdate] = useState({})
  const animationFrameRef = useRef<number>()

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
    simulatorRef.current.startMovement(
      assetId,
      assetType,
      currentPosition,
      targetGate,
      currentGate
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

  return {
    moveAsset,
    getUpdatedEngines,
    getUpdatedModules,
    getUpdatedEquipment,
    isAssetMoving,
    getActiveMovements,
  }
}
