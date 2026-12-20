export type LaboratoryType = 'LABORATORY' | 'CLASSROOM';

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

export interface Monitoring {
  id: string;
  subject: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  laboratoryId: string;
  monitorId: string;
  createdAt: string;
  laboratory?: Laboratory;
  monitor?: MonitorSummary;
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

export const DAYS_OF_WEEK_ORDER: DayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];