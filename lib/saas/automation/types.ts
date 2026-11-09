import type {
  professionalShifts,
  scheduleBlocks,
  financialEntries,
  marketingConsents,
  waitlist,
  operationalReports,
} from "@/lib/db/automation-schema";
import type { Booking, Hours } from "./engine";
export type AutomationSettings = {
  dailyGoalCents: number;
  lowOccupancyPercent: number;
  depositPercent: number;
  cancelHours: number;
  reportsEnabled: boolean;
  briefingTime: string;
  closingTime: string;
};
export const defaultAutomationSettings: AutomationSettings = {
  dailyGoalCents: 0,
  lowOccupancyPercent: 40,
  depositPercent: 0,
  cancelHours: 24,
  reportsEnabled: false,
  briefingTime: "08:00",
  closingTime: "20:00",
};
export type AutomationData = {
  day: string;
  shifts: (typeof professionalShifts.$inferSelect)[];
  blocks: (typeof scheduleBlocks.$inferSelect)[];
  entries: (typeof financialEntries.$inferSelect)[];
  consents: (typeof marketingConsents.$inferSelect)[];
  queue: (typeof waitlist.$inferSelect)[];
  reports: (typeof operationalReports.$inferSelect)[];
  orders?: {
    id: string;
    customer_phone: string;
    created_at: string;
    status: string;
    total_cents: number;
  }[];
  bookings: Booking[];
  hours: Hours[];
  settings: AutomationSettings;
};
