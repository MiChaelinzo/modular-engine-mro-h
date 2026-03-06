import { CapacitySnapshot } from './capacityAnalytics'

export interface ForecastPoint {
  hour: number
  hourLabel: string
  zoneId: string
  zoneName: string
  predictedUtilization: number
  confidence: number
}

export interface BottleneckPrediction {
  zoneId: string
  zoneName: string
  hour: number
  timeLabel: string
  hoursUntil: number
  predictedUtilization: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  impactScore: number
  confidence: number
}

export async function generateCapacityForecast(
  historicalData: CapacitySnapshot[],
  zones: any[]
): Promise<{
  predictions: ForecastPoint[]
  bottlenecks: BottleneckPrediction[]
  recommendations: string[]
}> {
  const currentHour = new Date().getHours()
  const forecastHours = 24
  
  const summaryStats = generateSummaryStatistics(historicalData, zones)
  
  const promptText = `You are an AI capacity forecasting system for an aerospace MRO facility. Analyze the historical capacity data and predict future bottlenecks.

Historical Data Summary:
${JSON.stringify(summaryStats, null, 2)}

Current Time: Hour ${currentHour} (${formatHour(currentHour)})

Task: Generate a 24-hour capacity forecast for each zone. For each of the next 24 hours, predict the utilization percentage (0-120%) based on historical patterns, time-of-day trends, and current trajectory.

Rules:
1. Consider typical daily patterns (peak hours 9-12 and 13-17, lunch dip at 12-13, low overnight)
2. Factor in each zone's specific characteristics and recent trends
3. Account for weekend vs weekday patterns (current data reflects this)
4. Predict bottlenecks when utilization is expected to exceed 95%
5. Identify cascading effects where one zone's bottleneck affects others
6. Be realistic - utilization above 100% indicates overload and queue buildup

Return a JSON object with this exact structure:
{
  "predictions": [
    {
      "hour": 0-23,
      "zoneId": "zone-id",
      "zoneName": "Zone Name",
      "predictedUtilization": 0-120,
      "confidence": 0.0-1.0
    }
  ],
  "bottlenecks": [
    {
      "zoneId": "zone-id",
      "zoneName": "Zone Name",
      "hour": 0-23,
      "hoursUntil": number,
      "predictedUtilization": 95-120,
      "severity": "low|medium|high|critical",
      "description": "Brief description of the bottleneck",
      "impactScore": 0.0-1.0,
      "confidence": 0.0-1.0
    }
  ],
  "recommendations": [
    "Specific actionable recommendation to prevent or mitigate bottlenecks"
  ]
}

Generate predictions for all ${zones.length} zones across ${forecastHours} hours. Include 3-5 recommendations.`
  
  const prompt = window.spark.llmPrompt([promptText], promptText)

  try {
    const response = await window.spark.llm(prompt, 'gpt-4o', true)
    const parsed = JSON.parse(response)
    
    const enrichedPredictions = parsed.predictions.map((pred: any) => ({
      ...pred,
      hourLabel: formatHour(pred.hour)
    }))
    
    const enrichedBottlenecks = parsed.bottlenecks.map((bn: any) => ({
      ...bn,
      timeLabel: formatHour(bn.hour),
      hoursUntil: calculateHoursUntil(currentHour, bn.hour)
    })).sort((a: any, b: any) => a.hoursUntil - b.hoursUntil)
    
    return {
      predictions: enrichedPredictions,
      bottlenecks: enrichedBottlenecks,
      recommendations: parsed.recommendations || []
    }
  } catch (error) {
    console.error('AI forecast generation failed, using fallback:', error)
    return generateFallbackForecast(historicalData, zones, currentHour)
  }
}

function generateSummaryStatistics(historicalData: CapacitySnapshot[], zones: any[]) {
  return zones.map(zone => {
    const zoneData = historicalData.filter(d => d.zoneId === zone.id)
    
    const hourlyAverages: { [hour: number]: number } = {}
    for (let h = 0; h < 24; h++) {
      const hourData = zoneData.filter(d => d.hour === h)
      hourlyAverages[h] = hourData.length > 0
        ? hourData.reduce((sum, d) => sum + d.utilizationPercent, 0) / hourData.length
        : 0
    }
    
    const recentData = zoneData.slice(-24)
    const olderData = zoneData.slice(-48, -24)
    
    const recentAvg = recentData.reduce((sum, d) => sum + d.utilizationPercent, 0) / recentData.length
    const olderAvg = olderData.reduce((sum, d) => sum + d.utilizationPercent, 0) / olderData.length
    
    let trend = 'stable'
    if (recentAvg > olderAvg + 5) trend = 'increasing'
    if (recentAvg < olderAvg - 5) trend = 'decreasing'
    
    const peakUtilization = Math.max(...zoneData.map(d => d.utilizationPercent))
    const avgUtilization = zoneData.reduce((sum, d) => sum + d.utilizationPercent, 0) / zoneData.length
    
    return {
      zoneId: zone.id,
      zoneName: zone.name,
      type: zone.type,
      capacity: zone.capacity,
      hourlyAverages,
      recentTrend: trend,
      recentAverage: Math.round(recentAvg),
      overallAverage: Math.round(avgUtilization),
      peakUtilization: Math.round(peakUtilization),
      hoursAbove95: zoneData.filter(d => d.utilizationPercent >= 95).length
    }
  })
}

function generateFallbackForecast(
  historicalData: CapacitySnapshot[],
  zones: any[],
  currentHour: number
): {
  predictions: ForecastPoint[]
  bottlenecks: BottleneckPrediction[]
  recommendations: string[]
} {
  const predictions: ForecastPoint[] = []
  const bottlenecks: BottleneckPrediction[] = []
  
  zones.forEach(zone => {
    const zoneData = historicalData.filter(d => d.zoneId === zone.id)
    
    for (let i = 0; i < 24; i++) {
      const targetHour = (currentHour + i) % 24
      const historicalForHour = zoneData.filter(d => d.hour === targetHour)
      
      let baseUtilization = 30
      if (historicalForHour.length > 0) {
        baseUtilization = historicalForHour.reduce((sum, d) => sum + d.utilizationPercent, 0) / historicalForHour.length
      }
      
      const recentData = zoneData.slice(-12)
      const recentAvg = recentData.reduce((sum, d) => sum + d.utilizationPercent, 0) / recentData.length
      const trendAdjustment = (recentAvg - baseUtilization) * 0.3
      
      const predictedUtilization = Math.max(5, Math.min(120, baseUtilization + trendAdjustment))
      
      predictions.push({
        hour: targetHour,
        hourLabel: formatHour(targetHour),
        zoneId: zone.id,
        zoneName: zone.name,
        predictedUtilization,
        confidence: 0.75
      })
      
      if (predictedUtilization >= 95) {
        let severity: 'low' | 'medium' | 'high' | 'critical' = 'low'
        if (predictedUtilization >= 110) severity = 'critical'
        else if (predictedUtilization >= 105) severity = 'high'
        else if (predictedUtilization >= 100) severity = 'medium'
        
        bottlenecks.push({
          zoneId: zone.id,
          zoneName: zone.name,
          hour: targetHour,
          timeLabel: formatHour(targetHour),
          hoursUntil: i,
          predictedUtilization,
          severity,
          description: `${zone.name} is predicted to reach ${Math.round(predictedUtilization)}% capacity, ${predictedUtilization >= 100 ? 'causing delays and queue buildup' : 'approaching maximum operational capacity'}.`,
          impactScore: Math.min(1, (predictedUtilization - 95) / 25),
          confidence: 0.75
        })
      }
    }
  })
  
  const recommendations: string[] = []
  if (bottlenecks.length > 0) {
    recommendations.push('Schedule additional staff during predicted peak hours to increase throughput')
    recommendations.push('Consider staggering work order start times to distribute load more evenly')
    if (bottlenecks.some(b => b.severity === 'critical')) {
      recommendations.push('URGENT: Defer non-critical maintenance activities to off-peak hours')
    }
  } else {
    recommendations.push('Current capacity planning is optimal. Continue monitoring for changes.')
  }
  
  return {
    predictions,
    bottlenecks: bottlenecks.sort((a, b) => a.hoursUntil - b.hoursUntil),
    recommendations
  }
}

function calculateHoursUntil(currentHour: number, targetHour: number): number {
  if (targetHour >= currentHour) {
    return targetHour - currentHour
  } else {
    return (24 - currentHour) + targetHour
  }
}

function formatHour(hour: number): string {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  if (hour < 12) return `${hour} AM`
  return `${hour - 12} PM`
}
