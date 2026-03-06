import { Position, Engine, Module, HandlingEquipment } from './types'

export interface PathNode {
  position: Position
  g: number
  h: number
  f: number
  parent: PathNode | null
}

export interface Obstacle {
  id: string
  position: Position
  radius: number
  type: 'static' | 'dynamic'
  velocity?: { x: number; y: number }
  priority: number
}

export interface CollisionResult {
  hasCollision: boolean
  collisionPoint?: Position
  collisionTime?: number
  obstacleId?: string
}

export interface PathPlanResult {
  success: boolean
  path: Position[]
  distance: number
  estimatedTime: number
  collisionFree: boolean
  alternativeRoutes?: Position[][]
}

const GRID_RESOLUTION = 20
const SAFETY_MARGIN = 30
const OBSTACLE_RADIUS_ENGINE = 40
const OBSTACLE_RADIUS_MODULE = 25
const OBSTACLE_RADIUS_EQUIPMENT = 35
const MAX_VELOCITY = 50

export class PathPlanner {
  private gridWidth: number
  private gridHeight: number
  private obstacles: Map<string, Obstacle> = new Map()
  private staticObstacles: Obstacle[] = []

  constructor(width: number = 1000, height: number = 600) {
    this.gridWidth = width
    this.gridHeight = height
    this.initializeStaticObstacles()
  }

  private initializeStaticObstacles(): void {
    const wallThickness = 20
    
    this.staticObstacles = [
      { id: 'wall-top', position: { x: this.gridWidth / 2, y: 0 }, radius: wallThickness, type: 'static', priority: 100 },
      { id: 'wall-bottom', position: { x: this.gridWidth / 2, y: this.gridHeight }, radius: wallThickness, type: 'static', priority: 100 },
      { id: 'wall-left', position: { x: 0, y: this.gridHeight / 2 }, radius: wallThickness, type: 'static', priority: 100 },
      { id: 'wall-right', position: { x: this.gridWidth, y: this.gridHeight / 2 }, radius: wallThickness, type: 'static', priority: 100 },
    ]
  }

  updateObstacles(
    engines: Engine[],
    modules: Module[],
    equipment: HandlingEquipment[],
    movingAssetId?: string
  ): void {
    this.obstacles.clear()

    engines.forEach(engine => {
      if (engine.id !== movingAssetId) {
        this.obstacles.set(engine.id, {
          id: engine.id,
          position: engine.position,
          radius: OBSTACLE_RADIUS_ENGINE,
          type: 'dynamic',
          priority: 10,
        })
      }
    })

    modules.forEach(module => {
      if (module.id !== movingAssetId) {
        this.obstacles.set(module.id, {
          id: module.id,
          position: module.position,
          radius: OBSTACLE_RADIUS_MODULE,
          type: 'dynamic',
          priority: 8,
        })
      }
    })

    equipment.forEach(eq => {
      if (eq.id !== movingAssetId) {
        this.obstacles.set(eq.id, {
          id: eq.id,
          position: eq.position,
          radius: OBSTACLE_RADIUS_EQUIPMENT,
          type: 'dynamic',
          priority: 9,
        })
      }
    })
  }

  planPath(start: Position, goal: Position, assetRadius: number = 30): PathPlanResult {
    const startNode: PathNode = {
      position: start,
      g: 0,
      h: this.heuristic(start, goal),
      f: 0,
      parent: null,
    }
    startNode.f = startNode.g + startNode.h

    const openSet: PathNode[] = [startNode]
    const closedSet: Set<string> = new Set()
    const maxIterations = 1000
    let iterations = 0

    while (openSet.length > 0 && iterations < maxIterations) {
      iterations++

      openSet.sort((a, b) => a.f - b.f)
      const current = openSet.shift()!

      const currentKey = this.positionKey(current.position)
      if (closedSet.has(currentKey)) continue

      if (this.distance(current.position, goal) < GRID_RESOLUTION) {
        const path = this.reconstructPath(current)
        const smoothedPath = this.smoothPath(path, assetRadius)
        const distance = this.calculatePathDistance(smoothedPath)
        const collisionFree = this.validatePathCollisionFree(smoothedPath, assetRadius)
        
        return {
          success: true,
          path: smoothedPath,
          distance,
          estimatedTime: distance / MAX_VELOCITY,
          collisionFree,
        }
      }

      closedSet.add(currentKey)

      const neighbors = this.getNeighbors(current.position)
      
      for (const neighborPos of neighbors) {
        const neighborKey = this.positionKey(neighborPos)
        
        if (closedSet.has(neighborKey)) continue
        
        if (this.isPositionBlocked(neighborPos, assetRadius)) continue

        const g = current.g + this.distance(current.position, neighborPos)
        const h = this.heuristic(neighborPos, goal)
        const f = g + h

        const existingNode = openSet.find(n => this.positionKey(n.position) === neighborKey)
        
        if (!existingNode || g < existingNode.g) {
          const neighborNode: PathNode = {
            position: neighborPos,
            g,
            h,
            f,
            parent: current,
          }
          
          if (!existingNode) {
            openSet.push(neighborNode)
          } else {
            existingNode.g = g
            existingNode.f = f
            existingNode.parent = current
          }
        }
      }
    }

    const straightPath = [start, goal]
    const distance = this.distance(start, goal)
    
    return {
      success: false,
      path: straightPath,
      distance,
      estimatedTime: distance / MAX_VELOCITY,
      collisionFree: false,
    }
  }

  private heuristic(a: Position, b: Position): number {
    return this.distance(a, b)
  }

  private distance(a: Position, b: Position): number {
    return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2))
  }

  private positionKey(pos: Position): string {
    const gridX = Math.floor(pos.x / GRID_RESOLUTION)
    const gridY = Math.floor(pos.y / GRID_RESOLUTION)
    return `${gridX},${gridY}`
  }

  private getNeighbors(pos: Position): Position[] {
    const neighbors: Position[] = []
    const directions = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
      { x: 1, y: 1 },
      { x: -1, y: -1 },
      { x: 1, y: -1 },
      { x: -1, y: 1 },
    ]

    for (const dir of directions) {
      const newPos: Position = {
        x: pos.x + dir.x * GRID_RESOLUTION,
        y: pos.y + dir.y * GRID_RESOLUTION,
      }

      if (this.isWithinBounds(newPos)) {
        neighbors.push(newPos)
      }
    }

    return neighbors
  }

  private isWithinBounds(pos: Position): boolean {
    return pos.x >= 0 && pos.x <= this.gridWidth && pos.y >= 0 && pos.y <= this.gridHeight
  }

  private isPositionBlocked(pos: Position, assetRadius: number): boolean {
    const requiredClearance = assetRadius + SAFETY_MARGIN

    for (const obstacle of this.obstacles.values()) {
      const dist = this.distance(pos, obstacle.position)
      if (dist < requiredClearance + obstacle.radius) {
        return true
      }
    }

    for (const obstacle of this.staticObstacles) {
      const dist = this.distance(pos, obstacle.position)
      if (dist < requiredClearance + obstacle.radius) {
        return true
      }
    }

    return false
  }

  private reconstructPath(node: PathNode): Position[] {
    const path: Position[] = []
    let current: PathNode | null = node

    while (current !== null) {
      path.unshift(current.position)
      current = current.parent
    }

    return path
  }

  private smoothPath(path: Position[], assetRadius: number): Position[] {
    if (path.length <= 2) return path

    const smoothed: Position[] = [path[0]]
    let current = 0

    while (current < path.length - 1) {
      let farthest = current + 1

      for (let i = path.length - 1; i > current + 1; i--) {
        if (this.isLineOfSightClear(path[current], path[i], assetRadius)) {
          farthest = i
          break
        }
      }

      smoothed.push(path[farthest])
      current = farthest
    }

    return smoothed
  }

  private isLineOfSightClear(start: Position, end: Position, assetRadius: number): boolean {
    const steps = 10
    const dx = (end.x - start.x) / steps
    const dy = (end.y - start.y) / steps

    for (let i = 0; i <= steps; i++) {
      const pos: Position = {
        x: start.x + dx * i,
        y: start.y + dy * i,
      }

      if (this.isPositionBlocked(pos, assetRadius)) {
        return false
      }
    }

    return true
  }

  private calculatePathDistance(path: Position[]): number {
    let distance = 0
    for (let i = 0; i < path.length - 1; i++) {
      distance += this.distance(path[i], path[i + 1])
    }
    return distance
  }

  private validatePathCollisionFree(path: Position[], assetRadius: number): boolean {
    for (const pos of path) {
      if (this.isPositionBlocked(pos, assetRadius)) {
        return false
      }
    }
    return true
  }

  checkCollision(
    position: Position,
    velocity: { x: number; y: number },
    assetRadius: number,
    timeHorizon: number = 5
  ): CollisionResult {
    const futurePosition: Position = {
      x: position.x + velocity.x * timeHorizon,
      y: position.y + velocity.y * timeHorizon,
    }

    for (const obstacle of this.obstacles.values()) {
      const dist = this.distance(futurePosition, obstacle.position)
      const combinedRadius = assetRadius + obstacle.radius + SAFETY_MARGIN

      if (dist < combinedRadius) {
        const collisionTime = this.calculateCollisionTime(
          position,
          velocity,
          obstacle.position,
          assetRadius,
          obstacle.radius
        )

        return {
          hasCollision: true,
          collisionPoint: futurePosition,
          collisionTime,
          obstacleId: obstacle.id,
        }
      }
    }

    return { hasCollision: false }
  }

  private calculateCollisionTime(
    position: Position,
    velocity: { x: number; y: number },
    obstaclePos: Position,
    assetRadius: number,
    obstacleRadius: number
  ): number {
    const dx = obstaclePos.x - position.x
    const dy = obstaclePos.y - position.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const combinedRadius = assetRadius + obstacleRadius + SAFETY_MARGIN
    const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y)

    if (speed === 0) return Infinity

    const timeToContact = (distance - combinedRadius) / speed
    return Math.max(0, timeToContact)
  }

  findAlternativeRoutes(
    start: Position,
    goal: Position,
    assetRadius: number,
    numRoutes: number = 3
  ): Position[][] {
    const routes: Position[][] = []
    const offsets = [
      { x: 0, y: 0 },
      { x: 50, y: 50 },
      { x: -50, y: 50 },
      { x: 50, y: -50 },
      { x: -50, y: -50 },
    ]

    for (let i = 0; i < Math.min(numRoutes, offsets.length); i++) {
      const waypoint: Position = {
        x: (start.x + goal.x) / 2 + offsets[i].x,
        y: (start.y + goal.y) / 2 + offsets[i].y,
      }

      const path1 = this.planPath(start, waypoint, assetRadius)
      const path2 = this.planPath(waypoint, goal, assetRadius)

      if (path1.success && path2.success) {
        const fullPath = [...path1.path, ...path2.path.slice(1)]
        routes.push(fullPath)
      }
    }

    return routes
  }

  getDynamicObstacles(): Obstacle[] {
    return Array.from(this.obstacles.values()).filter(o => o.type === 'dynamic')
  }

  getStaticObstacles(): Obstacle[] {
    return this.staticObstacles
  }
}
