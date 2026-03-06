export interface CapacitySnapshot {
  timestamp: number;
  date: string;
  hour: number;
  zoneId: string;
  zoneName: string;
  occupancy: number;
  capacity: number;
  utilizationPercent: number;
}

export interface PeakUsageTime {
  hour: number;
  dayOfWeek: string;
  averageUtilization: number;
  peakOccupancy: number;
  timeLabel: string;
}

export interface ZoneAnalytics {
  zoneId: string;
  zoneName: string;
  color: string;
  averageUtilization: number;
  peakUtilization: number;
  peakTime: string;
  totalHoursAtCapacity: number;
  utilizationTrend: 'increasing' | 'stable' | 'decreasing';
}

export function generateHistoricalCapacityData(zones: any[]): CapacitySnapshot[] {
  const snapshots: CapacitySnapshot[] = []
  const now = Date.now()
  const hoursToGenerate = 168
  
  for (let hoursAgo = hoursToGenerate; hoursAgo >= 0; hoursAgo--) {
    const timestamp = now - (hoursAgo * 60 * 60 * 1000)
    const date = new Date(timestamp)
    const hour = date.getHours()
    const dayOfWeek = date.getDay()
    
    zones.forEach(zone => {
      let baseUtilization = 0.3
      
      if (hour >= 7 && hour < 9) {
        baseUtilization = 0.85
      } else if (hour >= 9 && hour < 12) {
        baseUtilization = 0.95
      } else if (hour >= 12 && hour < 13) {
        baseUtilization = 0.6
      } else if (hour >= 13 && hour < 17) {
        baseUtilization = 0.9
      } else if (hour >= 17 && hour < 19) {
        baseUtilization = 0.75
      } else if (hour >= 19 && hour < 22) {
        baseUtilization = 0.5
      } else {
        baseUtilization = 0.2
      }
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        baseUtilization *= 0.3
      }
      
      if (zone.type === 'inspection') {
        baseUtilization *= 0.9
      } else if (zone.type === 'maintenance') {
        baseUtilization *= 1.1
      } else if (zone.type === 'testing') {
        baseUtilization *= 0.95
      }
      
      const variance = (Math.random() - 0.5) * 0.15
      const utilization = Math.max(0.05, Math.min(1.2, baseUtilization + variance))
      const occupancy = Math.round(zone.capacity * utilization)
      
      snapshots.push({
        timestamp,
        date: date.toISOString(),
        hour,
        zoneId: zone.id,
        zoneName: zone.name,
        occupancy,
        capacity: zone.capacity,
        utilizationPercent: utilization * 100
      })
    })
  }
  
  return snapshots
}

export function calculatePeakUsageTimes(snapshots: CapacitySnapshot[]): PeakUsageTime[] {
  const hourlyData = new Map<number, { total: number; count: number; maxOccupancy: number }>()
  
  snapshots.forEach(snapshot => {
    const existing = hourlyData.get(snapshot.hour) || { total: 0, count: 0, maxOccupancy: 0 }
    hourlyData.set(snapshot.hour, {
      total: existing.total + snapshot.utilizationPercent,
      count: existing.count + 1,
      maxOccupancy: Math.max(existing.maxOccupancy, snapshot.occupancy)
    })
  })
  
  const peakTimes: PeakUsageTime[] = []
  hourlyData.forEach((data, hour) => {
    const averageUtilization = data.total / data.count
    peakTimes.push({
      hour,
      dayOfWeek: 'Weekday',
      averageUtilization,
      peakOccupancy: data.maxOccupancy,
      timeLabel: formatHour(hour)
    })
  })
  
  return peakTimes.sort((a, b) => b.averageUtilization - a.averageUtilization)
}

export function calculateZoneAnalytics(snapshots: CapacitySnapshot[], zones: any[]): ZoneAnalytics[] {
  return zones.map(zone => {
    const zoneSnapshots = snapshots.filter(s => s.zoneId === zone.id)
    
    const avgUtilization = zoneSnapshots.reduce((sum, s) => sum + s.utilizationPercent, 0) / zoneSnapshots.length
    const peakUtilization = Math.max(...zoneSnapshots.map(s => s.utilizationPercent))
    const hoursAtCapacity = zoneSnapshots.filter(s => s.utilizationPercent >= 95).length
    
    const peakSnapshot = zoneSnapshots.find(s => s.utilizationPercent === peakUtilization)
    const peakTime = peakSnapshot ? formatHour(peakSnapshot.hour) : 'N/A'
    
    const recentSnapshots = zoneSnapshots.slice(-24)
    const olderSnapshots = zoneSnapshots.slice(-48, -24)
    const recentAvg = recentSnapshots.reduce((sum, s) => sum + s.utilizationPercent, 0) / recentSnapshots.length
    const olderAvg = olderSnapshots.reduce((sum, s) => sum + s.utilizationPercent, 0) / olderSnapshots.length
    
    let trend: 'increasing' | 'stable' | 'decreasing' = 'stable'
    if (recentAvg > olderAvg + 5) trend = 'increasing'
    if (recentAvg < olderAvg - 5) trend = 'decreasing'
    
    return {
      zoneId: zone.id,
      zoneName: zone.name,
      color: zone.color,
      averageUtilization: avgUtilization,
      peakUtilization,
      peakTime,
      totalHoursAtCapacity: hoursAtCapacity,
      utilizationTrend: trend
    }
  })
}

export function aggregateHourlyUtilization(snapshots: CapacitySnapshot[]): { hour: string; utilization: number }[] {
  const hourlyMap = new Map<number, { total: number; count: number }>()
  
  snapshots.forEach(snapshot => {
    const existing = hourlyMap.get(snapshot.hour) || { total: 0, count: 0 }
    hourlyMap.set(snapshot.hour, {
      total: existing.total + snapshot.utilizationPercent,
      count: existing.count + 1
    })
  })
  
  const result: { hour: string; utilization: number }[] = []
  for (let hour = 0; hour < 24; hour++) {
    const data = hourlyMap.get(hour)
    result.push({
      hour: formatHour(hour),
      utilization: data ? data.total / data.count : 0
    })
  }
  
  return result
}

export function aggregateDailyUtilization(snapshots: CapacitySnapshot[], days: number = 7): { date: string; utilization: number; zones: { [key: string]: number } }[] {
  const dailyMap = new Map<string, { total: number; count: number; zoneData: Map<string, { total: number; count: number }> }>()
  
  snapshots.forEach(snapshot => {
    const date = new Date(snapshot.timestamp).toLocaleDateString()
    const existing = dailyMap.get(date) || { total: 0, count: 0, zoneData: new Map() }
    
    existing.total += snapshot.utilizationPercent
    existing.count += 1
    
    const zoneExisting = existing.zoneData.get(snapshot.zoneName) || { total: 0, count: 0 }
    zoneExisting.total += snapshot.utilizationPercent
    zoneExisting.count += 1
    existing.zoneData.set(snapshot.zoneName, zoneExisting)
    
    dailyMap.set(date, existing)
  })
  
  const result: { date: string; utilization: number; zones: { [key: string]: number } }[] = []
  const sortedDates = Array.from(dailyMap.keys()).sort((a, b) => {
    return new Date(a).getTime() - new Date(b).getTime()
  }).slice(-days)
  
  sortedDates.forEach(date => {
    const data = dailyMap.get(date)!
    const zones: { [key: string]: number } = {}
    
    data.zoneData.forEach((zoneData, zoneName) => {
      zones[zoneName] = zoneData.total / zoneData.count
    })
    
    result.push({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      utilization: data.total / data.count,
      zones
    })
  })
  
  return result
}

function formatHour(hour: number): string {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  if (hour < 12) return `${hour} AM`
  return `${hour - 12} PM`
}
