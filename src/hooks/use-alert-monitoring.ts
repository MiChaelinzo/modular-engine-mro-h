import { useEffect, useRef, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { AlertConfig, AlertThreshold, checkThreshold, shouldNotify, DEFAULT_ALERT_CONFIG } from '@/lib/alertConfig'
import { toast } from 'sonner'

export interface CapacityAlert {
  id: string
  zoneId: string
  zoneName: string
  type: AlertThreshold['type']
  severity: AlertThreshold['severity']
  threshold: number
  currentValue: number
  message: string
  timestamp: number
  resolved: boolean
  thresholdId: string
}

export interface ZoneCapacity {
  id: string
  name: string
  currentOccupancy: number
  capacity: number
  utilizationPercent: number
}

interface AlertAggregation {
  [key: string]: {
    lastTriggered: number
    count: number
  }
}

export function useAlertMonitoring(zoneCapacities: ZoneCapacity[]) {
  const [alertConfig] = useKV<AlertConfig>('alert-config', DEFAULT_ALERT_CONFIG)
  const [activeAlerts, setActiveAlerts] = useKV<CapacityAlert[]>('active-capacity-alerts', [])
  const [alertHistory, setAlertHistory] = useKV<CapacityAlert[]>('alert-history', [])
  
  const lastCheckedRef = useRef<{ [key: string]: number }>({})
  const alertAggregationRef = useRef<AlertAggregation>({})
  const audioContextRef = useRef<AudioContext | null>(null)

  const safeConfig = alertConfig || DEFAULT_ALERT_CONFIG
  const safeActiveAlerts = activeAlerts || []
  const safeAlertHistory = alertHistory || []

  const playAlertSound = (severity: AlertThreshold['severity']) => {
    if (!shouldNotify(severity, 'sound', safeConfig)) return

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    const ctx = audioContextRef.current
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    const frequencies = {
      low: 440,
      medium: 554,
      high: 659,
      critical: 880
    }

    oscillator.frequency.value = frequencies[severity]
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.1, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.3)
  }

  const shouldAggregateAlert = (alertKey: string): boolean => {
    const config = configRef.current
    const aggregation = alertAggregationRef.current[alertKey]
    if (!aggregation) {
      alertAggregationRef.current[alertKey] = {
        lastTriggered: Date.now(),
        count: 1
      }
      return false
    }

    const timeSinceLastAlert = Date.now() - aggregation.lastTriggered
    const windowMs = config.aggregationWindow * 60 * 1000

    if (timeSinceLastAlert < windowMs) {
      aggregation.count++
      return true
    }

    alertAggregationRef.current[alertKey] = {
      lastTriggered: Date.now(),
      count: 1
    }
    return false
  }

  const triggerAlert = (
    zone: ZoneCapacity,
    threshold: AlertThreshold,
    value: number
  ) => {
    const config = configRef.current
    const alertKey = `${zone.id}-${threshold.id}`
    
    if (shouldAggregateAlert(alertKey)) {
      return
    }

    const newAlert: CapacityAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      zoneId: zone.id,
      zoneName: zone.name,
      type: threshold.type,
      severity: threshold.severity,
      threshold: threshold.threshold,
      currentValue: Math.round(value),
      message: generateAlertMessage(zone, threshold, value),
      timestamp: Date.now(),
      resolved: false,
      thresholdId: threshold.id
    }

    setActiveAlerts((current) => {
      const existing = (current || []).find(
        a => a.zoneId === zone.id && 
             a.thresholdId === threshold.id && 
             !a.resolved
      )
      
      if (existing) {
        return (current || []).map(a =>
          a.id === existing.id
            ? { ...a, currentValue: Math.round(value), timestamp: Date.now() }
            : a
        )
      }

      return [...(current || []), newAlert]
    })

    setAlertHistory((current) => {
      const history = [...(current || []), newAlert]
      return history.slice(-100)
    })

    if (shouldNotify(threshold.severity, 'toast', config)) {
      const toastConfig = {
        low: toast.info,
        medium: toast.warning,
        high: toast.warning,
        critical: toast.error
      }
      
      toastConfig[threshold.severity](threshold.name, {
        description: newAlert.message,
        duration: threshold.severity === 'critical' ? 10000 : 5000
      })
    }

    if (shouldNotify(threshold.severity, 'sound', config)) {
      playAlertSound(threshold.severity)
    }
  }

  const generateAlertMessage = (
    zone: ZoneCapacity,
    threshold: AlertThreshold,
    value: number
  ): string => {
    const valueStr = `${Math.round(value)}%`
    
    switch (threshold.type) {
      case 'capacity':
        return `${zone.name} is at ${valueStr} capacity (${zone.currentOccupancy}/${zone.capacity} units)`
      case 'utilization':
        return `${zone.name} utilization is ${valueStr}, below optimal levels`
      case 'bottleneck':
        return `Bottleneck detected in ${zone.name} - ${valueStr} capacity usage`
      case 'predictive':
        return `${zone.name} predicted to reach ${valueStr} capacity soon`
      default:
        return `Alert: ${zone.name} at ${valueStr}`
    }
  }

  const resolveAlert = (alertId: string) => {
    setActiveAlerts((current) =>
      (current || []).map(alert =>
        alert.id === alertId
          ? { ...alert, resolved: true }
          : alert
      )
    )
  }

  const zoneCapacitiesRef = useRef<ZoneCapacity[]>(zoneCapacities)
  const configRef = useRef<AlertConfig>(safeConfig)

  useEffect(() => {
    zoneCapacitiesRef.current = zoneCapacities
  }, [zoneCapacities])

  useEffect(() => {
    configRef.current = safeConfig
  }, [safeConfig])

  const autoResolveAlerts = () => {
    const config = configRef.current
    if (!config.autoResolve) return

    setActiveAlerts((current) => {
      return (current || []).map(alert => {
        if (alert.resolved) return alert

        const zone = zoneCapacitiesRef.current.find(z => z.id === alert.zoneId)
        if (!zone) return alert

        const currentValue = zone.utilizationPercent
        const threshold = config.thresholds.find(t => t.id === alert.thresholdId)
        
        if (!threshold) return alert

        const shouldResolve = 
          (threshold.type === 'utilization' && currentValue > threshold.threshold) ||
          (threshold.type !== 'utilization' && currentValue < threshold.threshold - 5)

        if (shouldResolve) {
          if (shouldNotify(alert.severity, 'toast', config)) {
            toast.success('Alert resolved', {
              description: `${alert.zoneName} has returned to normal levels`
            })
          }
          return { ...alert, resolved: true }
        }

        return alert
      })
    })
  }

  const checkCapacityThresholds = () => {
    const config = configRef.current
    const zones = zoneCapacitiesRef.current
    
    if (!config.globalEnabled) return

    zones.forEach(zone => {
      const utilizationPercent = zone.utilizationPercent

      const capacityThreshold = checkThreshold(
        utilizationPercent,
        config.thresholds,
        'capacity'
      )

      if (capacityThreshold) {
        triggerAlert(zone, capacityThreshold, utilizationPercent)
      }

      const utilizationThreshold = checkThreshold(
        utilizationPercent,
        config.thresholds,
        'utilization'
      )

      if (utilizationThreshold) {
        triggerAlert(zone, utilizationThreshold, utilizationPercent)
      }

      if (utilizationPercent >= 85) {
        const bottleneckThreshold = checkThreshold(
          utilizationPercent,
          config.thresholds,
          'bottleneck'
        )

        if (bottleneckThreshold) {
          triggerAlert(zone, bottleneckThreshold, utilizationPercent)
        }
      }
    })

    autoResolveAlerts()
  }

  useEffect(() => {
    if (!safeConfig.globalEnabled) return

    const interval = setInterval(() => {
      checkCapacityThresholds()
    }, 5000)

    return () => clearInterval(interval)
  }, [safeConfig.globalEnabled])

  const dismissAlert = (alertId: string) => {
    resolveAlert(alertId)
  }

  const clearResolvedAlerts = () => {
    setActiveAlerts((current) =>
      (current || []).filter(alert => !alert.resolved)
    )
  }

  const clearAllAlerts = () => {
    setActiveAlerts([])
  }

  const getUnresolvedAlerts = () => {
    return safeActiveAlerts.filter(alert => !alert.resolved)
  }

  const getAlertsByZone = (zoneId: string) => {
    return safeActiveAlerts.filter(alert => alert.zoneId === zoneId && !alert.resolved)
  }

  const getAlertsBySeverity = (severity: AlertThreshold['severity']) => {
    return safeActiveAlerts.filter(alert => alert.severity === severity && !alert.resolved)
  }

  return {
    activeAlerts: safeActiveAlerts,
    alertHistory: safeAlertHistory,
    unresolvedAlerts: getUnresolvedAlerts(),
    dismissAlert,
    clearResolvedAlerts,
    clearAllAlerts,
    getAlertsByZone,
    getAlertsBySeverity,
    checkCapacityThresholds
  }
}
