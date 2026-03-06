export interface AlertThreshold {
  id: string
  name: string
  type: 'capacity' | 'utilization' | 'bottleneck' | 'predictive'
  threshold: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  enabled: boolean
}

export interface NotificationPreference {
  id: string
  channel: 'toast' | 'sound' | 'visual' | 'badge'
  enabled: boolean
  severityFilter: ('low' | 'medium' | 'high' | 'critical')[]
}

export interface AlertConfig {
  thresholds: AlertThreshold[]
  notifications: NotificationPreference[]
  globalEnabled: boolean
  quietHours: {
    enabled: boolean
    start: string
    end: string
  }
  autoResolve: boolean
  aggregationWindow: number
}

export const DEFAULT_ALERT_CONFIG: AlertConfig = {
  thresholds: [
    {
      id: 'capacity-warning',
      name: 'Zone Capacity Warning',
      type: 'capacity',
      threshold: 75,
      severity: 'medium',
      enabled: true
    },
    {
      id: 'capacity-critical',
      name: 'Zone Capacity Critical',
      type: 'capacity',
      threshold: 90,
      severity: 'critical',
      enabled: true
    },
    {
      id: 'utilization-low',
      name: 'Low Utilization Alert',
      type: 'utilization',
      threshold: 25,
      severity: 'low',
      enabled: false
    },
    {
      id: 'bottleneck-detected',
      name: 'Bottleneck Detected',
      type: 'bottleneck',
      threshold: 85,
      severity: 'high',
      enabled: true
    },
    {
      id: 'bottleneck-predicted',
      name: 'Bottleneck Predicted',
      type: 'predictive',
      threshold: 80,
      severity: 'medium',
      enabled: true
    }
  ],
  notifications: [
    {
      id: 'toast',
      channel: 'toast',
      enabled: true,
      severityFilter: ['medium', 'high', 'critical']
    },
    {
      id: 'sound',
      channel: 'sound',
      enabled: false,
      severityFilter: ['high', 'critical']
    },
    {
      id: 'visual',
      channel: 'visual',
      enabled: true,
      severityFilter: ['low', 'medium', 'high', 'critical']
    },
    {
      id: 'badge',
      channel: 'badge',
      enabled: true,
      severityFilter: ['medium', 'high', 'critical']
    }
  ],
  globalEnabled: true,
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '07:00'
  },
  autoResolve: true,
  aggregationWindow: 5
}

export function checkThreshold(
  value: number,
  thresholds: AlertThreshold[],
  type: AlertThreshold['type']
): AlertThreshold | null {
  const relevantThresholds = thresholds
    .filter(t => t.enabled && t.type === type)
    .sort((a, b) => b.threshold - a.threshold)

  for (const threshold of relevantThresholds) {
    if (type === 'utilization' && value <= threshold.threshold) {
      return threshold
    }
    if (type !== 'utilization' && value >= threshold.threshold) {
      return threshold
    }
  }

  return null
}

export function isInQuietHours(config: AlertConfig): boolean {
  if (!config.quietHours.enabled) return false

  const now = new Date()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  const { start, end } = config.quietHours
  
  if (start < end) {
    return currentTime >= start && currentTime <= end
  } else {
    return currentTime >= start || currentTime <= end
  }
}

export function shouldNotify(
  severity: AlertThreshold['severity'],
  channel: NotificationPreference['channel'],
  config: AlertConfig
): boolean {
  if (!config.globalEnabled) return false
  if (isInQuietHours(config)) return false

  const notification = config.notifications.find(n => n.channel === channel)
  if (!notification || !notification.enabled) return false

  return notification.severityFilter.includes(severity)
}
