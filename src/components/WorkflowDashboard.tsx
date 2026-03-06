import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { WorkOrder } from '@/lib/types'
import { Clock, Users, ChartLine } from '@phosphor-icons/react'

interface WorkflowDashboardProps {
  workOrders: WorkOrder[]
}

export function WorkflowDashboard({ workOrders }: WorkflowDashboardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-destructive text-destructive-foreground'
      case 'high': return 'bg-accent text-accent-foreground'
      case 'medium': return 'bg-secondary text-secondary-foreground'
      case 'low': return 'bg-muted text-muted-foreground'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-accent text-accent-foreground'
      case 'in-progress': return 'bg-primary text-primary-foreground status-pulse'
      case 'pending': return 'bg-secondary text-secondary-foreground'
      case 'blocked': return 'bg-destructive text-destructive-foreground'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <div className="space-y-4">
      {workOrders.map((order) => (
        <Card key={order.id} className="p-6 hover:border-accent transition-all">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold">{order.title}</h3>
                <Badge className={getPriorityColor(order.priority)}>
                  {order.priority.toUpperCase()}
                </Badge>
                <Badge className={getStatusColor(order.status)}>
                  {order.status}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground font-mono">
                Engine ID: {order.engineId}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-mono font-bold text-accent">
                {order.progressPercentage}%
              </div>
              <div className="text-xs text-muted-foreground uppercase">
                Complete
              </div>
            </div>
          </div>

          <Progress value={order.progressPercentage} className="mb-4" />

          <div className="grid grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <ChartLine size={20} className="text-accent" weight="duotone" />
              <div>
                <div className="text-muted-foreground text-xs uppercase">Gate</div>
                <div className="font-mono font-semibold">{order.assignedGate}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Users size={20} className="text-accent" weight="duotone" />
              <div>
                <div className="text-muted-foreground text-xs uppercase">Technicians</div>
                <div className="font-mono font-semibold">{order.technicianCount}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-accent" weight="duotone" />
              <div>
                <div className="text-muted-foreground text-xs uppercase">Est. Days</div>
                <div className="font-mono font-semibold">{order.estimatedDays}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-accent" weight="duotone" />
              <div>
                <div className="text-muted-foreground text-xs uppercase">Due Date</div>
                <div className="font-mono font-semibold text-xs">
                  {new Date(order.dueDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border">
            <div className="text-xs text-muted-foreground uppercase mb-2">
              Tasks ({order.tasks.length})
            </div>
            <div className="grid grid-cols-2 gap-2">
              {order.tasks.slice(0, 4).map((task) => (
                <div key={task.id} className="flex items-center gap-2 text-xs">
                  <Badge variant="outline" className={getStatusColor(task.status)}>
                    {task.status === 'completed' ? '✓' : task.status === 'in-progress' ? '→' : '○'}
                  </Badge>
                  <span className="truncate">{task.title}</span>
                </div>
              ))}
            </div>
            {order.tasks.length > 4 && (
              <div className="text-xs text-muted-foreground mt-2">
                +{order.tasks.length - 4} more tasks
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  )
}
