export type EngineType = 'Trent XWB-84k' | 'Trent XWB-97k' | 'Trent 700' | 'Trent 1000' | 'Trent 7000';

export type AssetStatus = 'operational' | 'maintenance' | 'alert' | 'offline';

export type WorkflowStatus = 'pending' | 'in-progress' | 'completed' | 'blocked';

export interface Position {
  x: number;
  y: number;
}

export interface MovementPath {
  id: string;
  assetId: string;
  assetType: 'engine' | 'module' | 'equipment';
  startPosition: Position;
  endPosition: Position;
  startGate: number;
  endGate: number;
  startTime: number;
  duration: number;
  status: 'planned' | 'in-progress' | 'completed';
  speed: number;
}

export interface PositionTracking {
  assetId: string;
  assetType: 'engine' | 'module' | 'equipment';
  currentPosition: Position;
  targetPosition: Position;
  accuracy: number;
  timestamp: number;
  velocity: number;
  isMoving: boolean;
}

export interface Engine {
  id: string;
  type: EngineType;
  serialNumber: string;
  status: AssetStatus;
  position: Position;
  gate: number;
  weight: number;
  currentWorkflow?: string;
  lastMaintenance: string;
  nextMaintenance: string;
  healthScore: number;
}

export interface Module {
  id: string;
  name: string;
  engineId: string;
  type: 'compressor' | 'combustor' | 'turbine';
  weight: number;
  status: AssetStatus;
  position: Position;
  gate: number;
}

export interface HandlingEquipment {
  id: string;
  name: string;
  status: AssetStatus;
  position: Position;
  gate: number;
  loadCycles: number;
  maxLoadCycles: number;
  structuralHealth: number;
  lastCalibration: string;
  currentLoad?: number;
  maxLoad: number;
}

export interface WorkOrder {
  id: string;
  engineId: string;
  title: string;
  status: WorkflowStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedGate: number;
  technicianCount: number;
  estimatedDays: number;
  progressPercentage: number;
  startDate: string;
  dueDate: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  status: WorkflowStatus;
  dependencies: string[];
  estimatedHours: number;
  assignedTechnicians: string[];
}

export interface SafetyAlert {
  id: string;
  level: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  equipmentId?: string;
  resolved: boolean;
}

export type ZoneType = 'receiving' | 'inspection' | 'maintenance' | 'testing' | 'shipping';

export interface WorkZone {
  id: string;
  name: string;
  type: ZoneType;
  gates: number[];
  color: string;
  colorLight: string;
  description: string;
  capacity: number;
  currentOccupancy: number;
}
