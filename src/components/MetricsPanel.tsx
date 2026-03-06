import { Card } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { SafetyAlert as SafetyAlertType, HandlingEquipment } from '@/lib/types'
import { Warning, CheckCircle, Info } from '@phosphor-icons/react'
import { Progress } from '@/components/ui/progress'

interface MetricsPanelProps {
  equipment: HandlingEquipment[]
  alerts: SafetyAlertType[]
}

export function MetricsPanel({ equipment, alerts }: MetricsPanelProps) {
  const activeAlerts = alerts.filter(a => !a.resolved)
  const avgHealth = equipment.length > 0 
    ? Math.round(equipment.reduce((sum, eq) => sum + eq.structuralHealth, 0) / equipment.length)
    : 100

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'critical':
        return <Warning size={20} weight="fill" className="text-destructive" />
      case 'warning':
        return <Warning size={20} weight="duotone" className="text-accent" />
      case 'info':
        return <Info size={20} weight="duotone" className="text-primary" />
      default:
        return <Info size={20} weight="duotone" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="text-xs text-muted-foreground uppercase mb-2">
            Equipment Availability
          </div>
          <div className="text-3xl font-mono font-bold text-accent mb-1">
            99.2%
          </div>
          <div className="text-xs text-muted-foreground">
            Target: 99.0%
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-xs text-muted-foreground uppercase mb-2">
            Avg Health Score
          </div>
          <div className="text-3xl font-mono font-bold text-accent mb-1">
            {avgHealth}%
          </div>
          <Progress value={avgHealth} className="mt-2" />
        </Card>

        <Card className="p-6">
          <div className="text-xs text-muted-foreground uppercase mb-2">
            Active Alerts
          </div>
          <div className="text-3xl font-mono font-bold text-destructive mb-1">
            {activeAlerts.length}
          </div>
          <div className="text-xs text-muted-foreground">
            {activeAlerts.filter(a => a.level === 'critical').length} Critical
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Equipment Status</h3>
          <CheckCircle size={24} className="text-accent" weight="duotone" />
        </div>
        
        <div className="space-y-3">
          {equipment.map((eq) => (
            <div key={eq.id} className="flex items-center justify-between p-3 rounded bg-muted/30 border border-border">
              <div className="flex-1">
                <div className="font-mono font-semibold text-sm">{eq.name}</div>
                <div className="text-xs text-muted-foreground">
                  Gate {eq.gate} • {eq.loadCycles}/{eq.maxLoadCycles} cycles
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground uppercase">Health</div>
                  <div className="font-mono font-bold text-accent">{eq.structuralHealth}%</div>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  eq.status === 'operational' ? 'bg-accent status-pulse' :
                  eq.status === 'alert' ? 'bg-destructive alert-pulse' :
                  'bg-muted'
                }`} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {activeAlerts.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Safety Alerts</h3>
          <div className="space-y-3">
            {activeAlerts.map((alert) => (
              <Alert 
                key={alert.id} 
                className={
                  alert.level === 'critical' ? 'border-destructive alert-pulse' :
                  alert.level === 'warning' ? 'border-accent' :
                  'border-primary'
                }
              >
                {getAlertIcon(alert.level)}
                <AlertTitle className="ml-2">{alert.title}</AlertTitle>
                <AlertDescription className="ml-2 mt-1">
                  {alert.description}
                  <div className="text-xs text-muted-foreground mt-1 font-mono">
                    {new Date(alert.timestamp).toLocaleString()}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
