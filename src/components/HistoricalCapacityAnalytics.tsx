import { useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ChartLine, 
  TrendUp, 
  TrendDown, 
  Clock, 
  CalendarBlank,
  Warning,
  CheckCircle
} from '@phosphor-icons/react'
import { 
  generateHistoricalCapacityData, 
  calculatePeakUsageTimes, 
  calculateZoneAnalytics,
  aggregateHourlyUtilization,
  aggregateDailyUtilization
} from '@/lib/capacityAnalytics'
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts'

interface HistoricalCapacityAnalyticsProps {
  zones: any[]
}

export function HistoricalCapacityAnalytics({ zones }: HistoricalCapacityAnalyticsProps) {
  const historicalData = useMemo(() => generateHistoricalCapacityData(zones), [zones])
  const peakTimes = useMemo(() => calculatePeakUsageTimes(historicalData), [historicalData])
  const zoneAnalytics = useMemo(() => calculateZoneAnalytics(historicalData, zones), [historicalData, zones])
  const hourlyData = useMemo(() => aggregateHourlyUtilization(historicalData), [historicalData])
  const dailyData = useMemo(() => aggregateDailyUtilization(historicalData, 7), [historicalData])

  const topPeakTimes = peakTimes.slice(0, 5)

  const getTrendIcon = (trend: 'increasing' | 'stable' | 'decreasing') => {
    if (trend === 'increasing') return <TrendUp size={16} weight="bold" className="text-destructive" />
    if (trend === 'decreasing') return <TrendDown size={16} weight="bold" className="text-accent" />
    return <div className="w-4 h-0.5 bg-muted-foreground" />
  }

  const getTrendColor = (trend: 'increasing' | 'stable' | 'decreasing') => {
    if (trend === 'increasing') return 'text-destructive'
    if (trend === 'decreasing') return 'text-accent'
    return 'text-muted-foreground'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ChartLine size={28} weight="duotone" className="text-accent" />
        <div>
          <h2 className="text-2xl font-bold">Historical Capacity Analytics</h2>
          <p className="text-sm text-muted-foreground">Peak usage patterns and utilization trends over the past 7 days</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-card/50 border-accent/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Peak Hour</div>
            <Clock size={20} weight="duotone" className="text-accent" />
          </div>
          <div className="text-3xl font-mono font-bold text-accent">
            {topPeakTimes[0]?.timeLabel || 'N/A'}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Avg. {Math.round(topPeakTimes[0]?.averageUtilization || 0)}% utilization
          </div>
        </Card>

        <Card className="p-4 bg-card/50 border-secondary/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Avg. Utilization</div>
            <ChartLine size={20} weight="duotone" className="text-secondary" />
          </div>
          <div className="text-3xl font-mono font-bold text-secondary">
            {Math.round(zoneAnalytics.reduce((sum, z) => sum + z.averageUtilization, 0) / zoneAnalytics.length)}%
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Across all zones
          </div>
        </Card>

        <Card className="p-4 bg-card/50 border-destructive/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Capacity Alerts</div>
            <Warning size={20} weight="duotone" className="text-destructive" />
          </div>
          <div className="text-3xl font-mono font-bold text-destructive">
            {zoneAnalytics.reduce((sum, z) => sum + z.totalHoursAtCapacity, 0)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Hours at 95%+ capacity
          </div>
        </Card>
      </div>

      <Tabs defaultValue="hourly" className="space-y-4">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="hourly" className="flex items-center gap-2">
            <Clock size={16} weight="duotone" />
            Hourly Trends
          </TabsTrigger>
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <CalendarBlank size={16} weight="duotone" />
            Daily Overview
          </TabsTrigger>
          <TabsTrigger value="zones" className="flex items-center gap-2">
            <ChartLine size={16} weight="duotone" />
            Zone Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hourly" className="space-y-4">
          <Card className="p-6 bg-card/50">
            <h3 className="text-lg font-semibold mb-4">Average Utilization by Hour</h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="utilizationGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.75 0.15 210)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="oklch(0.75 0.15 210)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.03 250)" opacity={0.3} />
                <XAxis 
                  dataKey="hour" 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  domain={[0, 100]}
                  label={{ value: 'Utilization %', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.01 270)' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'oklch(0.18 0.02 250)', 
                    border: '1px solid oklch(0.30 0.03 250)',
                    borderRadius: '6px',
                    fontFamily: 'JetBrains Mono'
                  }}
                  formatter={(value: number) => [`${Math.round(value)}%`, 'Utilization']}
                />
                <Area 
                  type="monotone" 
                  dataKey="utilization" 
                  stroke="oklch(0.75 0.15 210)" 
                  strokeWidth={3}
                  fill="url(#utilizationGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-card/50">
            <h3 className="text-lg font-semibold mb-4">Top 5 Peak Usage Times</h3>
            <div className="space-y-3">
              {topPeakTimes.map((peak, index) => (
                <div 
                  key={peak.hour} 
                  className="flex items-center justify-between p-3 rounded bg-muted/30 border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded bg-accent/20 border border-accent/30">
                      <span className="text-sm font-mono font-bold text-accent">#{index + 1}</span>
                    </div>
                    <div>
                      <div className="font-mono font-semibold text-foreground">{peak.timeLabel}</div>
                      <div className="text-xs text-muted-foreground">Peak occupancy: {peak.peakOccupancy} assets</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-mono font-bold text-lg" style={{ 
                        color: peak.averageUtilization >= 90 ? 'oklch(0.55 0.22 25)' : 
                               peak.averageUtilization >= 70 ? 'oklch(0.65 0.01 270)' : 
                               'oklch(0.75 0.15 210)'
                      }}>
                        {Math.round(peak.averageUtilization)}%
                      </div>
                      <div className="text-xs text-muted-foreground">avg. utilization</div>
                    </div>
                    {peak.averageUtilization >= 90 && (
                      <Warning size={20} weight="fill" className="text-destructive" />
                    )}
                    {peak.averageUtilization < 50 && (
                      <CheckCircle size={20} weight="fill" className="text-accent" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <Card className="p-6 bg-card/50">
            <h3 className="text-lg font-semibold mb-4">7-Day Utilization Trends by Zone</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.03 250)" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                />
                <YAxis 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  domain={[0, 100]}
                  label={{ value: 'Utilization %', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.01 270)' } }}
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
                {zones.map((zone) => (
                  <Line 
                    key={zone.id}
                    type="monotone" 
                    dataKey={`zones.${zone.name}`}
                    name={zone.name}
                    stroke={zone.color}
                    strokeWidth={2}
                    dot={{ fill: zone.color, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-card/50">
            <h3 className="text-lg font-semibold mb-4">Overall Daily Utilization</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.03 250)" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                />
                <YAxis 
                  stroke="oklch(0.65 0.01 270)" 
                  style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  domain={[0, 100]}
                  label={{ value: 'Utilization %', angle: -90, position: 'insideLeft', style: { fill: 'oklch(0.65 0.01 270)' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'oklch(0.18 0.02 250)', 
                    border: '1px solid oklch(0.30 0.03 250)',
                    borderRadius: '6px',
                    fontFamily: 'JetBrains Mono'
                  }}
                  formatter={(value: number) => [`${Math.round(value)}%`, 'Utilization']}
                />
                <Bar 
                  dataKey="utilization" 
                  fill="oklch(0.75 0.15 210)" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </TabsContent>

        <TabsContent value="zones" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {zoneAnalytics.map((zone) => (
              <Card key={zone.zoneId} className="p-5 bg-card/50 border" style={{ borderColor: zone.color + '40' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: zone.color }} />
                    <h3 className="text-lg font-semibold">{zone.zoneName}</h3>
                  </div>
                  {getTrendIcon(zone.utilizationTrend)}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground uppercase">Avg. Utilization</div>
                    <div className="text-2xl font-mono font-bold" style={{ color: zone.color }}>
                      {Math.round(zone.averageUtilization)}%
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground uppercase">Peak Time</div>
                    <div className="text-lg font-mono font-semibold text-foreground">
                      {zone.peakTime}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Peak Utilization</span>
                    <span className="font-mono font-semibold" style={{ 
                      color: zone.peakUtilization >= 95 ? 'oklch(0.55 0.22 25)' : zone.color 
                    }}>
                      {Math.round(zone.peakUtilization)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Hours at Capacity</span>
                    <span className="font-mono font-semibold text-foreground">
                      {zone.totalHoursAtCapacity}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Trend</span>
                    <Badge 
                      variant="outline" 
                      className={`font-mono ${getTrendColor(zone.utilizationTrend)}`}
                    >
                      {zone.utilizationTrend}
                    </Badge>
                  </div>
                </div>

                {zone.utilizationTrend === 'increasing' && (
                  <div className="mt-4 p-2 rounded bg-destructive/10 border border-destructive/30">
                    <div className="flex items-center gap-2 text-xs text-destructive">
                      <Warning size={14} weight="fill" />
                      <span className="font-medium">Increasing demand - consider capacity expansion</span>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
