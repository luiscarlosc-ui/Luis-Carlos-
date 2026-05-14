export interface FlowDataPoint {
  time: string;
  value: number;
}

export enum DeviceStatus {
  OK = 'OK',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  OFFLINE = 'OFFLINE',
}

export interface SensorState {
  currentFlow: number;
  status: DeviceStatus;
  isAlertActive: boolean;
  history: FlowDataPoint[];
}
