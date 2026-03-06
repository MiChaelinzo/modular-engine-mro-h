import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Warning, 
  X, 
  CheckCircle,
  Bell,
  BellSlash,
  Trash
} from '@phosphor-icons/react'
import { CapacityAlert } from '@/hooks/use-alert-monitoring'
import { formatDistanceToNow } from 'date-fns'

const SEVERITY_COLORS = {
  low: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  medium: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
  high: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
  critical: 'bg-red-500/10 border-red-500/30 text-red-400'
}

const SEVERITY_BADGE_COLORS = {
  low: 'bg-blue-500 text-white',
  medium: 'bg-yellow-500 text-black',
  high: 'bg-orange-500 text-white',
  critical: 'bg-red-500 text-white'
}

const TYPE_LABELS = {
  capacity: 'Capacity',
  utilization: 'Utilization',
  bottleneck: 'Bottleneck',
  predictive: 'Predictive'
}

interface AlertMonitorPanelProps {
  alerts: CapacityAlert[]
  onDismiss: (id: string) => void
  onClearResolved: () => void
  onClearAll: () => void
}

export function AlertMonitorPanel({ 
  alerts, 
  onDismiss,
  onClearResolved,
  onClearAll
}: AlertMonitorPanelProps) {
  const unresolvedAlerts = alerts.filter(a => !a.resolved)
  const resolvedAlerts = alerts.filter(a => a.resolved)

  const sortedAlerts = [...unresolvedAlerts].sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity]
    if (severityDiff !== 0) return severityDiff
    return b.timestamp - a.timestamp
  })

  return (
    <Card className="p-6 border-accent/30">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell size={24} weight="duotone" className="text-accent" />
            <div>
              <h3 className="text-lg font-semibold">Active Alerts</h3>
              <p className="text-xs text-muted-foreground">
                {unresolvedAlerts.length} active, {resolvedAlerts.length} resolved
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {resolvedAlerts.length > 0 && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={onClearResolved}
                className="gap-2"
              >
                <CheckCircle size={16} />
                Clear Resolved
              </Button>
            )}
            {alerts.length > 0 && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={onClearAll}
                className="gap-2"
              >
                <Trash size={16} />
                Clear All
              </Button>
            )}
          </div>
        </div>

        <Separator />

        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <BellSlash size={48} weight="duotone" className="mb-3 opacity-50" />
            <p className="text-sm">No alerts at this time</p>
            <p className="text-xs mt-1">System is monitoring capacity levels</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {sortedAlerts.map((alert) => (
                <Card 
                  key={alert.id} 
                  className={`p-4 border ${SEVERITY_COLORS[alert.severity]} transition-all ${
                    alert.resolved ? 'opacity-50' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <Warning 
                          size={24} 
                          weight="duotone" 
                          className={alert.severity === 'critical' ? 'text-red-400 animate-pulse' : ''}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={SEVERITY_BADGE_COLORS[alert.severity]}>
                              {alert.severity}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {TYPE_LABELS[alert.type]}
                            </Badge>
                            {alert.resolved && (
                              <Badge variant="outline" className="text-green-400 border-green-400/30">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <h4 className="font-semibold text-sm">{alert.zoneName}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {alert.message}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDismiss(alert.id)}
                        className="h-8 w-8 p-0"
                      >
                        <X size={16} />
                      </Button>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-4">
                        <div>
                          <span className="text-muted-foreground">Current: </span>
                          <span className="font-mono font-bold text-accent">
                            {alert.currentValue}%
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Threshold: </span>
                          <span className="font-mono font-bold">
                            {alert.threshold}%
                          </span>
                        </div>
                      </div>
                      <span className="text-muted-foreground">
                        {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}

              {resolvedAlerts.length > 0 && unresolvedAlerts.length > 0 && (
                <div className="py-2">
                  <Separator />
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    Resolved Alerts
                  </p>
                </div>
              )}

              {resolvedAlerts.slice(0, 5).map((alert) => (
                <Card 
                  key={alert.id} 
                  className="p-3 border opacity-40 hover:opacity-60 transition-opacity"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <CheckCircle size={20} weight="duotone" className="text-green-400" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{alert.zoneName}</span>
                          <Badge variant="outline" className="text-xs">
                            {TYPE_LABELS[alert.type]}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDismiss(alert.id)}
                      className="h-6 w-6 p-0"
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </Card>
  )
}
