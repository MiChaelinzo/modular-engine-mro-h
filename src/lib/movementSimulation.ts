import { Engine, Module, HandlingEquipment, Position, MovementPath, PositionTracking } from './types'
import { PathPlanner, PathPlanResult } from './pathPlanning'

export function calculateDistance(p1: Position, p2: Position): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))
}

export function interpolatePosition(
  start: Position,
  end: Position,
  progress: number
): Position {
  return {
    x: start.x + (end.x - start.x) * progress,
    y: start.y + (end.y - start.y) * progress,
  }
}

export function calculateVelocity(distance: number, duration: number): number {
  return duration > 0 ? distance / duration : 0
}

export function generateGatePosition(gate: number): Position {
  const baseX = 100 + gate * 200
  const baseY = 300
  const jitter = Math.random() * 40 - 20
  
  return { x: baseX, y: baseY + jitter }
}

export function createMovementPath(
  assetId: string,
  assetType: 'engine' | 'module' | 'equipment',
  currentPosition: Position,
  targetGate: number,
  currentGate: number,
  plannedPath?: Position[]
): MovementPath {
  const targetPosition = generateGatePosition(targetGate)
  
  let distance: number
  if (plannedPath && plannedPath.length > 0) {
    distance = 0
    for (let i = 0; i < plannedPath.length - 1; i++) {
      distance += calculateDistance(plannedPath[i], plannedPath[i + 1])
    }
  } else {
    distance = calculateDistance(currentPosition, targetPosition)
  }
  
  const duration = distance / 50 * 1000
  const speed = calculateVelocity(distance, duration)

  return {
    id: `path-${assetId}-${Date.now()}`,
    assetId,
    assetType,
    startPosition: currentPosition,
    endPosition: targetPosition,
    startGate: currentGate,
    endGate: targetGate,
    startTime: Date.now(),
    duration,
    status: 'planned',
    speed,
  }
}

export function updatePositionAlongPath(
  path: MovementPath,
  currentTime: number
): { position: Position; isComplete: boolean; progress: number } {
  const elapsed = currentTime - path.startTime
  const progress = Math.min(elapsed / path.duration, 1)
  const position = interpolatePosition(path.startPosition, path.endPosition, progress)
  
  return {
    position,
    isComplete: progress >= 1,
    progress,
  }
}

export function createPositionTracking(
  assetId: string,
  assetType: 'engine' | 'module' | 'equipment',
  currentPosition: Position,
  targetPosition: Position,
  isMoving: boolean
): PositionTracking {
  const distance = calculateDistance(currentPosition, targetPosition)
  const velocity = isMoving ? 50 : 0
  const accuracy = 1.5 + Math.random() * 0.5

  return {
    assetId,
    assetType,
    currentPosition,
    targetPosition,
    accuracy,
    timestamp: Date.now(),
    velocity,
    isMoving,
  }
}

export function generateRandomMovement(): { gate: number } {
  return {
    gate: Math.floor(Math.random() * 5),
  }
}

export class MovementSimulator {
  private activePaths: Map<string, MovementPath> = new Map()
  private positionCache: Map<string, Position> = new Map()
  private callbacks: Set<() => void> = new Set()
  private pathPlanner: PathPlanner
  private plannedPaths: Map<string, Position[]> = new Map()
  private pathResults: Map<string, PathPlanResult> = new Map()

  constructor(pathPlanner?: PathPlanner) {
    this.pathPlanner = pathPlanner || new PathPlanner()
  }

  startMovement(
    assetId: string,
    assetType: 'engine' | 'module' | 'equipment',
    currentPosition: Position,
    targetGate: number,
    currentGate: number,
    plannedPath?: Position[]
  ): MovementPath {
    const path = createMovementPath(assetId, assetType, currentPosition, targetGate, currentGate, plannedPath)
    this.activePaths.set(assetId, path)
    this.positionCache.set(assetId, currentPosition)
    
    if (plannedPath) {
      this.plannedPaths.set(assetId, plannedPath)
    }
    
    path.status = 'in-progress'
    this.notifyListeners()
    
    return path
  }

  updateSimulation(): void {
    const currentTime = Date.now()
    let hasChanges = false

    this.activePaths.forEach((path, assetId) => {
      const plannedPath = this.plannedPaths.get(assetId)
      
      if (plannedPath && plannedPath.length > 0) {
        const elapsed = currentTime - path.startTime
        const progress = Math.min(elapsed / path.duration, 1)
        
        const totalSegments = plannedPath.length - 1
        const currentSegment = Math.floor(progress * totalSegments)
        const segmentProgress = (progress * totalSegments) - currentSegment
        
        if (currentSegment < plannedPath.length - 1) {
          const position = interpolatePosition(
            plannedPath[currentSegment],
            plannedPath[currentSegment + 1],
            segmentProgress
          )
          this.positionCache.set(assetId, position)
        } else {
          this.positionCache.set(assetId, plannedPath[plannedPath.length - 1])
        }
        
        if (progress >= 1 && path.status === 'in-progress') {
          path.status = 'completed'
          hasChanges = true
        }
      } else {
        const { position, isComplete } = updatePositionAlongPath(path, currentTime)
        this.positionCache.set(assetId, position)
        
        if (isComplete && path.status === 'in-progress') {
          path.status = 'completed'
          hasChanges = true
        }
      }
    })

    if (hasChanges || this.activePaths.size > 0) {
      this.notifyListeners()
    }
  }

  getPosition(assetId: string): Position | undefined {
    return this.positionCache.get(assetId)
  }

  getActivePath(assetId: string): MovementPath | undefined {
    return this.activePaths.get(assetId)
  }

  isMoving(assetId: string): boolean {
    const path = this.activePaths.get(assetId)
    return path ? path.status === 'in-progress' : false
  }

  clearCompletedPaths(): void {
    this.activePaths.forEach((path, assetId) => {
      if (path.status === 'completed') {
        this.activePaths.delete(assetId)
        this.plannedPaths.delete(assetId)
        this.pathResults.delete(assetId)
      }
    })
  }

  subscribe(callback: () => void): () => void {
    this.callbacks.add(callback)
    return () => this.callbacks.delete(callback)
  }

  private notifyListeners(): void {
    this.callbacks.forEach(callback => callback())
  }

  getActiveMovements(): MovementPath[] {
    return Array.from(this.activePaths.values())
  }

  getPathPlanner(): PathPlanner {
    return this.pathPlanner
  }

  setPathResult(assetId: string, result: PathPlanResult): void {
    this.pathResults.set(assetId, result)
  }

  getPathResult(assetId: string): PathPlanResult | undefined {
    return this.pathResults.get(assetId)
  }
}
