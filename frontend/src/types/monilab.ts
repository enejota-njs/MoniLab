export type LaboratoryType = 'LABORATORY' | 'CLASSROOM' | 'REMOTE';

export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface Laboratory {
  id: string;
  name: string;
  location: string | null;
  type: LaboratoryType;
  university: string;
  createdAt: string;
}

export interface MonitorSummary {
  id: string;
  name: string;
}

export interface AuthMonitor {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  monitor: AuthMonitor;
}

export interface RegisterResponse {
  requiresVerification: boolean;
  email: string;
  message: string;
}

export interface MonitoringSchedule {
  id: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface Monitoring {
  id: string;
  subject: string;
  laboratoryId: string | null;
  customLocation: string | null;
  monitorId: string;
  createdAt: string;
  laboratory?: Laboratory;
  monitor?: MonitorSummary;
  schedules: MonitoringSchedule[];
}

export const DAY_OF_WEEK_LABELS: Record<DayOfWeek, string> = {
  MONDAY: 'Segunda-feira',
  TUESDAY: 'Terça-feira',
  WEDNESDAY: 'Quarta-feira',
  THURSDAY: 'Quinta-feira',
  FRIDAY: 'Sexta-feira',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
};

export const DAY_OF_WEEK_SHORT: Record<DayOfWeek, string> = {
  MONDAY: 'Seg',
  TUESDAY: 'Ter',
  WEDNESDAY: 'Qua',
  THURSDAY: 'Qui',
  FRIDAY: 'Sex',
  SATURDAY: 'Sáb',
  SUNDAY: 'Dom',
};

export const DAYS_OF_WEEK_ORDER: DayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];
