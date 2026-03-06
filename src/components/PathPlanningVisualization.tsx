import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Position } from '@/lib/types'
import { PathPlanResult, Obstacle } from '@/lib/pathPlanning'
import { Path, Warning, CheckCircle, ArrowRight, Clock } from '@phosphor-icons/react'

interface PathPlanningVisualizationProps {
  pathResult: PathPlanResult | null
  obstacles: Obstacle[]
  startPosition: Position | null
  endPosition: Position | null
  onReplan?: () => void
}

export function PathPlanningVisualization({
  pathResult,
  obstacles,
  startPosition,
  endPosition,
  onReplan,
}: PathPlanningVisualizationProps) {
  if (!pathResult || !startPosition || !endPosition) {
    return null
  }

  const formatTime = (seconds: number): string => {
    if (seconds < 60) {
      return `${Math.round(seconds)}s`
    }
    const minutes = Math.floor(seconds / 60)
    const secs = Math.round(seconds % 60)
    return `${minutes}m ${secs}s`
  }

  const formatDistance = (meters: number): string => {
    return `${Math.round(meters)}m`
  }

  return (
    <Card className="p-4 bg-muted/30 border-accent/20">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Path size={20} weight="duotone" className="text-accent" />
            <h3 className="text-sm font-semibold">Path Planning Analysis</h3>
          </div>
          
          <div className="flex items-center gap-2">
            {pathResult.collisionFree ? (
              <Badge className="bg-accent text-accent-foreground gap-1">
                <CheckCircle size={14} weight="fill" />
                Clear Path
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <Warning size={14} weight="fill" />
                Collision Risk
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="p-3 rounded bg-background/50 border border-border">
            <div className="text-xs text-muted-foreground uppercase mb-1 flex items-center gap-1">
              <ArrowRight size={12} weight="bold" />
              Distance
            </div>
            <div className="text-lg font-mono font-semibold text-foreground">
              {formatDistance(pathResult.distance)}
            </div>
          </div>

          <div className="p-3 rounded bg-background/50 border border-border">
            <div className="text-xs text-muted-foreground uppercase mb-1 flex items-center gap-1">
              <Clock size={12} weight="bold" />
              Est. Time
            </div>
            <div className="text-lg font-mono font-semibold text-foreground">
              {formatTime(pathResult.estimatedTime)}
            </div>
          </div>

          <div className="p-3 rounded bg-background/50 border border-border">
            <div className="text-xs text-muted-foreground uppercase mb-1">
              Waypoints
            </div>
            <div className="text-lg font-mono font-semibold text-foreground">
              {pathResult.path.length}
            </div>
          </div>

          <div className="p-3 rounded bg-background/50 border border-border">
            <div className="text-xs text-muted-foreground uppercase mb-1">
              Obstacles
            </div>
            <div className="text-lg font-mono font-semibold text-foreground">
              {obstacles.filter(o => o.type === 'dynamic').length}
            </div>
          </div>
        </div>

        {!pathResult.success && (
          <div className="p-3 rounded bg-destructive/10 border border-destructive/30 flex items-start gap-2">
            <Warning size={16} weight="fill" className="text-destructive mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-destructive">Path Planning Failed</div>
              <div className="text-xs text-destructive/80 mt-1">
                No collision-free path found. Using direct route with collision warnings.
              </div>
            </div>
          </div>
        )}

        {!pathResult.collisionFree && pathResult.success && (
          <div className="p-3 rounded bg-destructive/10 border border-destructive/30 flex items-start gap-2">
            <Warning size={16} weight="fill" className="text-destructive mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-destructive">Collision Risk Detected</div>
              <div className="text-xs text-destructive/80 mt-1">
                Current path may intersect with obstacles. Proceed with caution.
              </div>
            </div>
          </div>
        )}

        {pathResult.alternativeRoutes && pathResult.alternativeRoutes.length > 0 && (
          <div className="p-3 rounded bg-accent/10 border border-accent/30">
            <div className="text-xs text-accent-foreground font-semibold mb-1">
              {pathResult.alternativeRoutes.length} Alternative Routes Available
            </div>
            <div className="text-xs text-muted-foreground">
              System has identified backup paths for improved safety.
            </div>
          </div>
        )}

        {onReplan && (
          <Button
            onClick={onReplan}
            variant="outline"
            size="sm"
            className="w-full gap-2"
          >
            <Path size={14} weight="duotone" />
            Recalculate Path
          </Button>
        )}
      </div>
    </Card>
  )
}
