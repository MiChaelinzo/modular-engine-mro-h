import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Bell, 
  BellSlash, 
  Warning, 
  SpeakerHigh, 
  Eye,
  NumberCircleOne,
  Faders,
  Moon,
  CheckCircle,
  Timer,
  FloppyDisk
} from '@phosphor-icons/react'
import { AlertConfig, AlertThreshold, NotificationPreference, DEFAULT_ALERT_CONFIG } from '@/lib/alertConfig'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'

const SEVERITY_COLORS = {
  low: 'text-blue-400',
  medium: 'text-yellow-400',
  high: 'text-orange-400',
  critical: 'text-red-400'
}

const SEVERITY_BG = {
  low: 'bg-blue-400/10 border-blue-400/30',
  medium: 'bg-yellow-400/10 border-yellow-400/30',
  high: 'bg-orange-400/10 border-orange-400/30',
  critical: 'bg-red-400/10 border-red-400/30'
}

const TYPE_ICONS = {
  capacity: '📊',
  utilization: '⚡',
  bottleneck: '🚧',
  predictive: '🔮'
}

export function AlertConfigPanel() {
  const [config, setConfig] = useKV<AlertConfig>('alert-config', DEFAULT_ALERT_CONFIG)
  const [hasChanges, setHasChanges] = useState(false)

  const safeConfig = config || DEFAULT_ALERT_CONFIG

  const updateThreshold = (id: string, updates: Partial<AlertThreshold>) => {
    setConfig((current) => {
      const base = current || DEFAULT_ALERT_CONFIG
      return {
        ...base,
        thresholds: base.thresholds.map(t =>
          t.id === id ? { ...t, ...updates } : t
        )
      }
    })
    setHasChanges(true)
  }

  const updateNotification = (id: string, updates: Partial<NotificationPreference>) => {
    setConfig((current) => {
      const base = current || DEFAULT_ALERT_CONFIG
      return {
        ...base,
        notifications: base.notifications.map(n =>
          n.id === id ? { ...n, ...updates } : n
        )
      }
    })
    setHasChanges(true)
  }

  const updateGlobalSettings = (updates: Partial<AlertConfig>) => {
    setConfig((current) => {
      const base = current || DEFAULT_ALERT_CONFIG
      return { ...base, ...updates }
    })
    setHasChanges(true)
  }

  const saveConfig = () => {
    toast.success('Alert configuration saved', {
      description: 'Your preferences have been updated successfully'
    })
    setHasChanges(false)
  }

  const resetToDefaults = () => {
    setConfig(DEFAULT_ALERT_CONFIG)
    setHasChanges(true)
    toast.info('Reset to defaults', {
      description: 'Alert configuration has been reset'
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Faders size={28} weight="duotone" className="text-accent" />
            Alert Configuration
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure bottleneck alert thresholds and notification preferences
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={resetToDefaults}
            className="gap-2"
          >
            <CheckCircle size={16} />
            Reset Defaults
          </Button>
          <Button 
            onClick={saveConfig}
            disabled={!hasChanges}
            className="gap-2"
          >
            <FloppyDisk size={16} weight="fill" />
            Save Changes
          </Button>
        </div>
      </div>

      <Card className="p-6 border-accent/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {safeConfig.globalEnabled ? (
              <Bell size={24} weight="duotone" className="text-accent" />
            ) : (
              <BellSlash size={24} weight="duotone" className="text-muted-foreground" />
            )}
            <div>
              <Label className="text-lg font-semibold">Global Alert System</Label>
              <p className="text-xs text-muted-foreground">
                Master switch for all alert notifications
              </p>
            </div>
          </div>
          <Switch
            checked={safeConfig.globalEnabled}
            onCheckedChange={(enabled) => updateGlobalSettings({ globalEnabled: enabled })}
          />
        </div>
      </Card>

      <Tabs defaultValue="thresholds" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="thresholds">
            <Warning size={16} weight="duotone" className="mr-2" />
            Thresholds
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell size={16} weight="duotone" className="mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Faders size={16} weight="duotone" className="mr-2" />
            Advanced
          </TabsTrigger>
        </TabsList>

        <TabsContent value="thresholds" className="space-y-4">
          <div className="grid gap-4">
            {safeConfig.thresholds.map((threshold) => (
              <Card key={threshold.id} className={`p-5 border ${threshold.enabled ? SEVERITY_BG[threshold.severity] : 'opacity-50'}`}>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-2xl mt-1">
                        {TYPE_ICONS[threshold.type]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{threshold.name}</h3>
                          <Badge variant="outline" className={SEVERITY_COLORS[threshold.severity]}>
                            {threshold.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground capitalize">
                          {threshold.type} monitoring
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={threshold.enabled}
                      onCheckedChange={(enabled) => updateThreshold(threshold.id, { enabled })}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">
                        Threshold Value
                      </Label>
                      <span className="font-mono font-bold text-accent text-lg">
                        {threshold.threshold}%
                      </span>
                    </div>
                    <Slider
                      value={[threshold.threshold]}
                      onValueChange={([value]) => updateThreshold(threshold.id, { threshold: value })}
                      min={0}
                      max={100}
                      step={5}
                      disabled={!threshold.enabled}
                      className="py-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      Alert triggers when {threshold.type === 'utilization' ? 'below' : 'at or above'} this value
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <div className="grid gap-4">
            {safeConfig.notifications.map((notification) => {
              const icons = {
                toast: Bell,
                sound: SpeakerHigh,
                visual: Eye,
                badge: NumberCircleOne
              }
              const Icon = icons[notification.channel]

              return (
                <Card key={notification.id} className={`p-5 border ${notification.enabled ? 'border-accent/30' : 'opacity-50'}`}>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Icon size={24} weight="duotone" className={notification.enabled ? 'text-accent' : 'text-muted-foreground'} />
                        <div>
                          <h3 className="font-semibold capitalize">{notification.channel} Notifications</h3>
                          <p className="text-xs text-muted-foreground">
                            {notification.channel === 'toast' && 'Show popup notifications'}
                            {notification.channel === 'sound' && 'Play alert sounds'}
                            {notification.channel === 'visual' && 'Visual indicators on map'}
                            {notification.channel === 'badge' && 'Update notification badges'}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={notification.enabled}
                        onCheckedChange={(enabled) => updateNotification(notification.id, { enabled })}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label className="text-sm">Severity Filter</Label>
                      <div className="flex flex-wrap gap-2">
                        {(['low', 'medium', 'high', 'critical'] as const).map((severity) => {
                          const isActive = notification.severityFilter.includes(severity)
                          return (
                            <Button
                              key={severity}
                              size="sm"
                              variant={isActive ? "default" : "outline"}
                              onClick={() => {
                                const newFilter = isActive
                                  ? notification.severityFilter.filter(s => s !== severity)
                                  : [...notification.severityFilter, severity]
                                updateNotification(notification.id, { severityFilter: newFilter })
                              }}
                              disabled={!notification.enabled}
                              className={isActive ? SEVERITY_COLORS[severity] : ''}
                            >
                              {severity}
                            </Button>
                          )
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Select which severity levels trigger this notification channel
                      </p>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <Card className="p-5 border border-accent/30">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Moon size={24} weight="duotone" className={safeConfig.quietHours.enabled ? 'text-accent' : 'text-muted-foreground'} />
                  <div>
                    <h3 className="font-semibold">Quiet Hours</h3>
                    <p className="text-xs text-muted-foreground">
                      Suppress non-critical alerts during specified hours
                    </p>
                  </div>
                </div>
                <Switch
                  checked={safeConfig.quietHours.enabled}
                  onCheckedChange={(enabled) => 
                    updateGlobalSettings({ 
                      quietHours: { ...safeConfig.quietHours, enabled } 
                    })
                  }
                />
              </div>

              {safeConfig.quietHours.enabled && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="quiet-start">Start Time</Label>
                      <Input
                        id="quiet-start"
                        type="time"
                        value={safeConfig.quietHours.start}
                        onChange={(e) =>
                          updateGlobalSettings({
                            quietHours: { ...safeConfig.quietHours, start: e.target.value }
                          })
                        }
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quiet-end">End Time</Label>
                      <Input
                        id="quiet-end"
                        type="time"
                        value={safeConfig.quietHours.end}
                        onChange={(e) =>
                          updateGlobalSettings({
                            quietHours: { ...safeConfig.quietHours, end: e.target.value }
                          })
                        }
                        className="font-mono"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card className="p-5 border border-accent/30">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle size={24} weight="duotone" className={safeConfig.autoResolve ? 'text-accent' : 'text-muted-foreground'} />
                  <div>
                    <h3 className="font-semibold">Auto-Resolve Alerts</h3>
                    <p className="text-xs text-muted-foreground">
                      Automatically dismiss alerts when conditions normalize
                    </p>
                  </div>
                </div>
                <Switch
                  checked={safeConfig.autoResolve}
                  onCheckedChange={(autoResolve) => updateGlobalSettings({ autoResolve })}
                />
              </div>
            </div>
          </Card>

          <Card className="p-5 border border-accent/30">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Timer size={24} weight="duotone" className="text-accent" />
                <div>
                  <h3 className="font-semibold">Alert Aggregation Window</h3>
                  <p className="text-xs text-muted-foreground">
                    Group similar alerts within this time window
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Window Duration</Label>
                  <span className="font-mono font-bold text-accent">
                    {safeConfig.aggregationWindow} minutes
                  </span>
                </div>
                <Slider
                  value={[safeConfig.aggregationWindow]}
                  onValueChange={([value]) => updateGlobalSettings({ aggregationWindow: value })}
                  min={1}
                  max={30}
                  step={1}
                  className="py-2"
                />
                <p className="text-xs text-muted-foreground">
                  Prevents alert spam by combining duplicate alerts
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {hasChanges && (
        <Card className="p-4 border-accent/50 bg-accent/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Warning size={20} weight="duotone" className="text-accent" />
              <span className="font-medium">You have unsaved changes</span>
            </div>
            <Button onClick={saveConfig} size="sm" className="gap-2">
              <FloppyDisk size={16} weight="fill" />
              Save Now
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
