# Planning Guide

A digital command center for Rolls-Royce's modular engine handling system that enables MRO operations teams to visualize, plan, and track flexible engine servicing workflows across shop floor gates.

**Experience Qualities**:
1. **Precision-focused**: Communicates technical accuracy and engineering excellence through structured layouts, clear data hierarchies, and purposeful visual elements
2. **Operationally confident**: Feels decisive and capable, like aerospace-grade tooling—built to support high-stakes decision-making in safety-critical environments
3. **Intelligently modular**: Reflects the flexibility of the physical system through adaptive interfaces that reorganize based on context and workflow state

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a sophisticated MRO operations management platform requiring multiple interconnected features: real-time asset tracking, workflow orchestration, predictive maintenance dashboards, multi-gate coordination, and historical analytics—all within a safety-critical aerospace context.

## Essential Features

### Shop Floor Visualization
- **Functionality**: Interactive 2D overhead view of MRO facility showing engine positions, handling equipment locations, active work zones with color-coded zone backgrounds, movement paths, and real-time capacity indicators displaying occupancy levels for each work zone
- **Purpose**: Provides operational awareness and prevents conflicts in shared spaces with multiple concurrent activities by clearly delineating functional work areas and monitoring capacity utilization to optimize resource allocation
- **Trigger**: Automatically loads on application launch; updates in real-time as assets move
- **Progression**: Application loads → Shop floor map renders with color-coded zones (Receiving, Inspection, Maintenance, Testing) → Capacity overview panel shows zone-by-zone utilization with progress bars → Current asset positions displayed → Individual gates show occupancy badges (e.g., "2/3") and mini progress bars → User can zoom/pan to inspect zones → Click on assets to view details → Monitor real-time position and capacity updates
- **Success criteria**: Map updates within 2 seconds of position changes, supports up to 50 concurrent assets, allows drill-down to individual engine/module details, zones clearly distinguish different work areas visually, capacity indicators accurately reflect current occupancy with color-coded status (low/medium/high/full)

### Historical Capacity Analytics
- **Functionality**: Time-series analytics dashboard showing capacity utilization patterns across work zones with hourly and daily trend visualizations, peak usage time identification, zone-specific analytics including utilization trends, and predictive capacity alerts
- **Purpose**: Enables data-driven operational planning by identifying peak demand periods, underutilized time slots, and capacity constraints to optimize staffing levels and resource allocation
- **Trigger**: User navigates to Analytics tab; data automatically generated from 7 days of historical capacity snapshots
- **Progression**: User selects Analytics tab → System generates historical data → Dashboard displays summary metrics (peak hour, avg utilization, capacity alerts) → User explores hourly trends chart showing 24-hour utilization pattern → Reviews daily overview with zone-specific trend lines → Examines zone analytics cards showing average utilization, peak times, trend direction → System highlights zones with increasing demand for capacity expansion planning
- **Success criteria**: Display 7 days of historical data with hourly granularity, identify top 5 peak usage times with average utilization percentages, provide zone-specific analytics with trend indicators (increasing/stable/decreasing), visualize data through interactive area charts and line graphs, highlight capacity alerts when zones exceed 95% utilization

### Modular Handling Configuration Manager
- **Functionality**: Digital interface for planning and documenting cradle configurations, tracking changeover times, and validating compatibility between engine types and handling platforms
- **Purpose**: Reduces setup errors and optimizes changeover efficiency by providing clear configuration guidance
- **Trigger**: Technician initiates configuration change or new engine arrives at gate
- **Progression**: Select engine type → System recommends optimal cradle configuration → Display step-by-step setup guide with safety checks → Technician confirms completion → System validates configuration meets safety requirements → Log changeover time
- **Success criteria**: Configuration guides reduce changeover time by 20%, zero configuration-related safety incidents, full audit trail of all configuration changes

### Non-Linear Workflow Planner
- **Functionality**: Intelligent scheduling system that breaks engine servicing into parallel task streams, identifies module dependencies, and assigns work to available gates and technicians
- **Purpose**: Maximizes throughput by enabling concurrent work on multiple engine sections rather than sequential front-to-back processing
- **Trigger**: New service order enters system or task completion updates workflow state
- **Progression**: Engine service order created → AI analyzes required work packages → System generates parallel task options → Planner assigns tasks to gates and teams → Real-time tracking of progress → Dynamic rescheduling if delays occur → Completion verification
- **Success criteria**: Reduce average servicing time from 2-3 weeks to under 10 days, increase technician utilization by 25%, support 4+ parallel work streams per engine

### Predictive Path Planning with Collision Detection
- **Functionality**: Advanced A* pathfinding algorithm that calculates optimal collision-free routes for moving engines, modules, and handling equipment across the shop floor while accounting for dynamic obstacles
- **Purpose**: Ensures safe autonomous movement of heavy aerospace assets by predicting potential collisions and generating alternative routes in real-time
- **Trigger**: Asset movement request initiated (manual or automated)
- **Progression**: Movement request received → System updates obstacle map with current asset positions → A* algorithm calculates optimal path considering safety margins → Collision detection validates path → Path smoothing applied → Real-time monitoring during movement → Collision warnings if obstacles detected → Dynamic rerouting if needed
- **Success criteria**: 100% collision-free automated movements, path planning completed in <200ms, maintain 30mm safety margin around all assets, support simultaneous planning for 10+ concurrent movements

### Digital Twin Asset Tracker
- **Functionality**: Real-time monitoring of handling equipment condition, load cycle counting, structural health indicators, and predictive maintenance alerts
- **Purpose**: Prevent unplanned downtime through early detection of tooling issues and data-driven maintenance scheduling
- **Trigger**: Continuous sensor data ingestion from handling platforms
- **Progression**: Sensors transmit load, vibration, position data → System processes telemetry → Machine learning models detect anomalies → Predictive alerts generated when thresholds approached → Maintenance work orders auto-created → Technician resolves issue → System verifies resolution
- **Success criteria**: Achieve 99%+ equipment availability, predict 90% of failures before occurrence, reduce unplanned downtime by 40%

### Safety Interlock Dashboard
- **Functionality**: Central monitoring system for all safety mechanisms including collision avoidance status, stability warnings, load limit alerts, and emergency stop activations
- **Purpose**: Maintains safety in mixed human-machine environments through constant vigilance and immediate alerting
- **Trigger**: Continuous safety system monitoring
- **Progression**: Safety sensors monitor continuously → System detects potential hazard → Visual and audible alerts triggered → Movement automatically halted if critical threshold exceeded → Supervisor notified → Investigation and resolution → System reset after clearance
- **Success criteria**: Zero safety incidents, 100% detection of out-of-bounds conditions, alert response time under 500ms

## Edge Case Handling

- **Power Loss During Movement**: System maintains last-known position in persistent storage; automatic safety brake engagement; resume capability after power restoration with position verification
- **Sensor Failure/Degradation**: Graceful degradation to manual mode; clear visual indicators of reduced capability; maintenance alerts generated
- **Network Connectivity Loss**: Local buffer stores critical data for 24 hours; operations continue with cached configuration data; automatic sync when connection restored
- **Conflicting Work Orders**: AI-mediated priority resolution based on contractual commitments, resource availability, and downstream impacts
- **Emergency Stop Activation**: Immediate halt of all automated movement; incident logging with full context capture; structured restart procedure requiring supervisor approval
- **Out-of-Calibration Equipment**: Automatic quarantine of suspect equipment; workflow rerouting to alternate resources; calibration scheduling

## Design Direction

The design should evoke precision aerospace engineering—think mission control meets advanced manufacturing. It should feel authoritative and technically sophisticated while remaining accessible to shop floor technicians. The interface should communicate reliability, accuracy, and operational readiness. Visual language should draw from aerospace instrumentation, technical drawings, and industrial control systems.

## Color Selection

An aerospace-inspired palette combining deep technical blues with high-contrast accent colors for critical information and alerts.

- **Primary Color**: Deep Aerospace Blue (oklch(0.35 0.08 250)) - Evokes precision engineering, aviation heritage, and technical sophistication; used for primary actions and key UI chrome
- **Secondary Colors**: 
  - Titanium Gray (oklch(0.65 0.01 270)) - Industrial metal finish, supporting UI elements
  - Carbon Black (oklch(0.18 0.02 260)) - High-contrast text and structural elements
- **Accent Color**: Electric Cyan (oklch(0.75 0.15 210)) - Attention-grabbing highlight for active states, real-time updates, and critical CTAs
- **Foreground/Background Pairings**: 
  - Background (Midnight Surface oklch(0.12 0.02 250)): White text (oklch(0.98 0 0)) - Ratio 17.2:1 ✓
  - Primary (Aerospace Blue oklch(0.35 0.08 250)): White text (oklch(0.98 0 0)) - Ratio 8.4:1 ✓
  - Accent (Electric Cyan oklch(0.75 0.15 210)): Carbon Black (oklch(0.18 0.02 260)) - Ratio 12.1:1 ✓
  - Muted (Titanium Gray oklch(0.65 0.01 270)): Carbon Black text (oklch(0.18 0.02 260)) - Ratio 9.8:1 ✓

## Font Selection

Typography should convey technical precision and engineering excellence—fonts with strong geometric structure, excellent readability at all sizes, and a contemporary aerospace aesthetic.

- **Primary Typeface**: Rajdhani (Google Fonts) - Angular, technical sans-serif with aerospace engineering character; used for headings, labels, and UI chrome
- **Secondary Typeface**: JetBrains Mono (Google Fonts) - Technical monospace for data values, metrics, and code-like content; ensures perfect alignment of tabular information

**Typographic Hierarchy**:
- H1 (Section Headers): Rajdhani Bold / 32px / tracking -0.02em / leading 1.2
- H2 (Card Titles): Rajdhani SemiBold / 24px / tracking -0.01em / leading 1.3
- H3 (Subsections): Rajdhani Medium / 18px / tracking 0 / leading 1.4
- Body (Descriptions): Rajdhani Regular / 16px / tracking 0 / leading 1.6
- Data Values: JetBrains Mono Medium / 20px / tracking 0 / leading 1.4
- Labels/Captions: Rajdhani Medium / 14px / tracking 0.01em / leading 1.5 / uppercase

## Animations

Animations should feel precise and mechanical, reflecting the engineering context. Motion should be purposeful—indicating state changes, confirming actions, and drawing attention to critical updates. Use sharp, quick transitions for data updates (100-150ms) to communicate real-time responsiveness. Employ subtle elastic easing on interactive elements to suggest physical feedback from precision machinery. Reserve more prominent motion (300ms) for workflow transitions and modal appearances. Live data feeds should pulse subtly to indicate active monitoring without distraction.

## Component Selection

- **Components**: 
  - Card with custom gradient borders for asset status panels
  - Tabs for switching between shop floor views (Overview, Analytics, Configuration, Safety)
  - Badge with status color variants for equipment states (Operational, Maintenance, Alert, Offline)
  - Progress indicators for workflow completion and load cycle tracking
  - Separator for visual hierarchy in dense information displays
  - Dialog for configuration wizards and detailed asset inspection
  - Tooltip for contextual help on technical terms and metrics
  - Alert for safety warnings and predictive maintenance notifications
  - Popover for quick-access controls without leaving main view
  - Accordion for collapsible sections in long technical specifications
- **Customizations**: 
  - Custom grid-based shop floor visualization component with drag-and-drop
  - Animated real-time data ticker component for critical metrics
  - 3D-inspired isometric engine diagram component showing module positions
  - Timeline component for work order sequencing with dependency visualization
  - Gauge components for load limits, structural health scores, and safety margins
- **States**: 
  - Buttons: Default has subtle gradient shine, hover shows electric cyan accent glow, active state has pressed inset shadow, disabled shows reduced opacity with lock icon
  - Status indicators: Pulsing animation for "in progress" states, static for stable states, urgent blinking for alerts
  - Cards: Subtle border glow on hover, highlighted borders for selected assets, red borders pulse for safety alerts
- **Icon Selection**: 
  - Phosphor Icons regular weight throughout for consistency
  - Engine icon for engine assets
  - Cube icon for modules
  - Crosshair icon for position tracking
  - Wrench icon for maintenance actions
  - Warning icon for safety alerts
  - Clock icon for time-based metrics
  - ChartLine icon for analytics
  - Stack icon for modular configurations
- **Spacing**: 
  - Cards: p-6 for content, gap-4 between sections
  - Page layout: px-8 py-6 for main container
  - Grid layouts: gap-6 for primary grids, gap-4 for nested elements
  - Inline elements: gap-2 for icon-text pairs, gap-3 for button groups
- **Mobile**: 
  - Single-column layout for mobile with collapsible navigation drawer
  - Touch-optimized controls with minimum 44px tap targets
  - Simplified shop floor view with list-based fallback instead of complex 2D map
  - Priority information surfaced first: active alerts, current tasks, critical metrics
  - Bottom sheet for quick actions instead of popovers
  - Swipe gestures for navigating between tabs
