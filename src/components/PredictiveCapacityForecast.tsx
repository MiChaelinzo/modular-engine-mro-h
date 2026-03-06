import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Brain, 
  TrendUp, 
  Warning, 
  Clock, 
  CalendarBlank,
  Lightning,
  CheckCircle,
  ArrowRight,
  Target
} from '@phosphor-icons/react'
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea
} from 'recharts'
import { generateCapacityForecast, BottleneckPrediction, ForecastPoint } from '@/lib/capacityForecasting'
import { CapacitySnapshot } from '@/lib/capacityAnalytics'
import { Skeleton } from '@/components/ui/skeleton'

interface PredictiveCapacityForecastProps {
  zones: any[]
  historicalData: CapacitySnapshot[]
}

export function PredictiveCapacityForecast({ zones, historicalData }: PredictiveCapacityForecastProps) {
  const [forecast, setForecast] = useState<{
    predictions: ForecastPoint[]
    bottlenecks: BottleneckPrediction[]
    recommendations: string[]
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedZone, setSelectedZone] = useState<string | null>(null)

  const runForecast = async () => {
    setIsLoading(true)
    try {
      const result = await generateCapacityForecast(historicalData, zones)
      setForecast(result)
    } catch (error) {
      console.error('Failed to generate forecast:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (historicalData.length > 0 && zones.length > 0) {
      runForecast()
    }
  }, [historicalData, zones])

  const filteredPredictions = selectedZone
    ? forecast?.predictions.filter(p => p.zoneId === selectedZone)
    : forecast?.predictions

  const chartData = filteredPredictions?.reduce((acc, pred) => {
    const existingEntry = acc.find(e => e.hour === pred.hour)
    if (existingEntry) {
      existingEntry[pred.zoneName] = pred.predictedUtilization
    } else {
      acc.push({
        hour: pred.hour,
        hourLabel: pred.hourLabel,
        [pred.zoneName]: pred.predictedUtilization
      })
    }
    return acc
  }, [] as any[])

  const upcomingBottlenecks = forecast?.bottlenecks.filter(b => b.hoursUntil <= 12) || []
  const criticalBottlenecks = forecast?.bottlenecks.filter(b => b.severity === 'critical') || []

  const getSeverityColor = (severity: 'low' | 'medium' | 'high' | 'critical') => {
    switch (severity) {
      case 'critical': return 'oklch(0.55 0.22 25)'
      case 'high': return 'oklch(0.65 0.18 35)'
      case 'medium': return 'oklch(0.70 0.15 70)'
      case 'low': return 'oklch(0.75 0.15 210)'
    }
  }

  const getSeverityBadgeVariant = (severity: 'low' | 'medium' | 'high' | 'critical') => {
    return severity === 'critical' || severity === 'high' ? 'destructive' : 'outline'
  }

  if (isLoading && !forecast) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Brain size={28} weight="duotone" className="text-accent animate-pulse" />
          <div>
            <h2 className="text-2xl font-bold">AI Capacity Forecasting</h2>
            <p className="text-sm text-muted-foreground">Analyzing patterns and generating predictions...</p>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="p-4">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-32" />
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <Skeleton className="h-80 w-full" />
        </Card>
      </div>
    )
  }

  if (!forecast) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <Brain size={48} weight="duotone" className="text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">No forecast data available</p>
          <Button onClick={runForecast}>Generate Forecast</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Brain size={28} weight="duotone" className="text-accent" />
          <div>
            <h2 className="text-2xl font-bold">AI Capacity Forecasting</h2>
            <p className="text-sm text-muted-foreground">ML-powered predictions for the next 24 hours</p>
          </div>
        </div>
        <Button onClick={runForecast} disabled={isLoading} variant="outline" size="sm" className="gap-2">
          <Lightning size={16} weight="fill" />
          Refresh Forecast
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-card/50 border-destructive/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Predicted Bottlenecks</div>
            <Warning size={20} weight="duotone" className="text-destructive" />
          </div>
          <div className="text-3xl font-mono font-bold text-destructive">
            {forecast.bottlenecks.length}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {criticalBottlenecks.length} critical alerts
          </div>
        </Card>

        <Card className="p-4 bg-card/50 border-accent/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Next Bottleneck</div>
            <Clock size={20} weight="duotone" className="text-accent" />
          </div>
          <div className="text-3xl font-mono font-bold text-accent">
            {upcomingBottlenecks.length > 0 ? `${upcomingBottlenecks[0].hoursUntil}h` : 'N/A'}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {upcomingBottlenecks.length > 0 ? upcomingBottlenecks[0].zoneName : 'No immediate concerns'}
          </div>
        </Card>

        <Card className="p-4 bg-card/50 border-secondary/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Recommendations</div>
            <Target size={20} weight="duotone" className="text-secondary" />
          </div>
          <div className="text-3xl font-mono font-bold text-secondary">
            {forecast.recommendations.length}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Action items identified
          </div>
        </Card>
      </div>

      {upcomingBottlenecks.length > 0 && (
        <Card className="p-5 bg-destructive/5 border-destructive/30">
          <div className="flex items-center gap-2 mb-4">
            <Warning size={24} weight="fill" className="text-destructive" />
            <h3 className="text-lg font-semibold text-destructive">Urgent: Upcoming Capacity Issues</h3>
          </div>
          <div className="space-y-3">
            {upcomingBottlenecks.slice(0, 3).map((bottleneck, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded bg-card/70 border border-border">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-destructive/20 border border-destructive/40 flex-shrink-0">
                  <span className="text-sm font-mono font-bold text-destructive">{bottleneck.hoursUntil}h</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">{bottleneck.zoneName}</span>
                    <Badge variant={getSeverityBadgeVariant(bottleneck.severity)} className="text-xs">
                      {bottleneck.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{bottleneck.description}</p>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-muted-foreground">
                      Predicted: <span className="font-mono font-semibold text-foreground">
                        {Math.round(bottleneck.predictedUtilization)}%
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      Impact: <span className="font-mono font-semibold text-foreground">
                        {Math.round(bottleneck.impactScore * 100)}%
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Tabs defaultValue="forecast" className="space-y-4">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="forecast" className="flex items-center gap-2">
            <TrendUp size={16} weight="duotone" />
            Utilization Forecast
          </TabsTrigger>
          <TabsTrigger value="bottlenecks" className="flex items-center gap-2">
            <Warning size={16} weight="duotone" />
            All Bottlenecks
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex items-center gap-2">
            <Target size={16} weight="duotone" />
            Recommendations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="forecast" className="space-y-4">
          <Card className="p-6 bg-card/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">24-Hour Capacity Forecast by Zone</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Filter:</span>
                <div className="flex gap-1">
                  <Button
                    variant={selectedZone === null ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedZone(null)}
                  >
                    All
                  </Button>
                  {zones.map(zone => (
                    <Button
                      key={zone.id}
                      variant={selectedZone === zone.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedZone(zone.id)}
                      style={selectedZone === zone.id ? { 
                        backgroundColor: zone.color,
                        borderColor: zone.color 
                      } : {}}
                    >
                      {zone.name.split(' ')[0]}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={chartData}>
                <defs>
                  {zones.map(zone => (
                    <linearGradient key={zone.id} id={`gradient-${zone.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={zone.color} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={zone.color} stopOpacity={0}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.03 250)" opacity={0.3} />
                <XAxis 
                  dataKey="hourLabel" 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  domain={[0, 120]}
                  label={{ value: 'Predicted Utilization %', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.01 270)' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'oklch(0.18 0.02 250)', 
                    border: '1px solid oklch(0.30 0.03 250)',
                    borderRadius: '6px',
                    fontFamily: 'JetBrains Mono'
                  }}
                  formatter={(value: number) => [`${Math.round(value)}%`, '']}
                />
                <Legend 
                  wrapperStyle={{ fontFamily: 'Rajdhani', fontSize: '12px' }}
                />
                <ReferenceLine y={95} stroke="oklch(0.55 0.22 25)" strokeDasharray="3 3" label={{ value: 'Capacity Threshold', fill: 'oklch(0.55 0.22 25)', fontSize: 11 }} />
                <ReferenceLine y={100} stroke="oklch(0.55 0.22 25)" strokeWidth={2} label={{ value: 'Max Capacity', fill: 'oklch(0.55 0.22 25)', fontSize: 11, fontWeight: 'bold' }} />
                
                {(selectedZone ? zones.filter(z => z.id === selectedZone) : zones).map((zone) => (
                  <Area 
                    key={zone.id}
                    type="monotone" 
                    dataKey={zone.name}
                    name={zone.name}
                    stroke={zone.color}
                    strokeWidth={2}
                    fill={`url(#gradient-${zone.id})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
            
            <div className="mt-4 p-3 rounded bg-accent/10 border border-accent/30">
              <div className="flex items-start gap-2 text-xs">
                <Brain size={14} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <p className="text-accent">
                  <strong>AI Insight:</strong> The forecast uses historical patterns, time-of-day trends, and seasonal factors to predict capacity utilization. 
                  Red zones indicate predicted bottlenecks where immediate action may be required.
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="bottlenecks" className="space-y-4">
          <div className="space-y-3">
            {forecast.bottlenecks.length === 0 ? (
              <Card className="p-8 bg-card/50">
                <div className="text-center space-y-3">
                  <CheckCircle size={48} weight="duotone" className="text-accent mx-auto" />
                  <div>
                    <h3 className="text-lg font-semibold">No Bottlenecks Predicted</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      All zones are expected to operate within normal capacity for the next 24 hours
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              forecast.bottlenecks.map((bottleneck, index) => (
                <Card 
                  key={index} 
                  className="p-5 bg-card/50 border-l-4" 
                  style={{ borderLeftColor: getSeverityColor(bottleneck.severity) }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div 
                          className="flex items-center justify-center w-10 h-10 rounded-full border-2"
                          style={{ 
                            borderColor: getSeverityColor(bottleneck.severity),
                            backgroundColor: getSeverityColor(bottleneck.severity) + '20'
                          }}
                        >
                          <Clock size={20} weight="bold" style={{ color: getSeverityColor(bottleneck.severity) }} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold">{bottleneck.zoneName}</h3>
                            <Badge variant={getSeverityBadgeVariant(bottleneck.severity)}>
                              {bottleneck.severity}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {bottleneck.timeLabel} ({bottleneck.hoursUntil} hours from now)
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3 ml-13">
                        {bottleneck.description}
                      </p>
                      
                      <div className="grid grid-cols-3 gap-4 ml-13">
                        <div className="p-2 rounded bg-muted/30 border border-border">
                          <div className="text-xs text-muted-foreground">Predicted Utilization</div>
                          <div className="text-lg font-mono font-bold" style={{ color: getSeverityColor(bottleneck.severity) }}>
                            {Math.round(bottleneck.predictedUtilization)}%
                          </div>
                        </div>
                        <div className="p-2 rounded bg-muted/30 border border-border">
                          <div className="text-xs text-muted-foreground">Impact Score</div>
                          <div className="text-lg font-mono font-bold text-foreground">
                            {Math.round(bottleneck.impactScore * 100)}%
                          </div>
                        </div>
                        <div className="p-2 rounded bg-muted/30 border border-border">
                          <div className="text-xs text-muted-foreground">Confidence</div>
                          <div className="text-lg font-mono font-bold text-accent">
                            {Math.round(bottleneck.confidence * 100)}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          {forecast.recommendations.length === 0 ? (
            <Card className="p-8 bg-card/50">
              <div className="text-center space-y-3">
                <CheckCircle size={48} weight="duotone" className="text-accent mx-auto" />
                <div>
                  <h3 className="text-lg font-semibold">No Actions Required</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Current operations are optimized. Continue monitoring for changes.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {forecast.recommendations.map((recommendation, index) => (
                <Card key={index} className="p-5 bg-card/50 border-l-4 border-l-accent">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex-shrink-0 mt-1">
                      <span className="text-sm font-mono font-bold text-accent">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{recommendation}</p>
                    </div>
                    <ArrowRight size={20} weight="bold" className="text-accent flex-shrink-0 mt-1" />
                  </div>
                </Card>
              ))}
            </div>
          )}
          
          <Card className="p-4 bg-accent/10 border-accent/30">
            <div className="flex items-start gap-2 text-xs">
              <Brain size={14} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
              <p className="text-accent">
                <strong>How it works:</strong> Our AI analyzes historical capacity data, identifies patterns in zone utilization, 
                and generates actionable recommendations to prevent bottlenecks before they occur. Recommendations are prioritized 
                by impact and urgency.
              </p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
