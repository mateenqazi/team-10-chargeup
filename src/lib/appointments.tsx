import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type FleetSize = "small" | "enterprise";
export type AppointmentStatus = "scheduled" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  userEmail: string;
  fleetSize: FleetSize;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  vehicleCount: number;
  vehicleTypes: string;
  depotInfo: string;
  dischargeWindow: string;
  notes: string;
  date: string; // ISO
  timeSlot: string;
  status: AppointmentStatus;
  estimatedAnnualRevenue: number;
  createdAt: string;
};

export type DispatchLog = {
  id: string;
  fleetId: string;
  fleetName: string;
  powerKw: number;
  durationH: number;
  pricePerKwh: number;
  at: string;
};

type Ctx = {
  appointments: Appointment[];
  addAppointment: (a: Appointment) => void;
  dispatchLog: DispatchLog[];
  addDispatch: (d: DispatchLog) => void;
  totalEarnings: (email: string) => number;
};

const C = createContext<Ctx | null>(null);
const APPT_KEY = "greenflow_appointments";
const DISPATCH_KEY = "greenflow_dispatch_log";

export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [dispatchLog, setDispatchLog] = useState<DispatchLog[]>([]);

  useEffect(() => {
    try {
      const a = localStorage.getItem(APPT_KEY);
      if (a) setAppointments(JSON.parse(a));
      const d = localStorage.getItem(DISPATCH_KEY);
      if (d) setDispatchLog(JSON.parse(d));
    } catch {}
  }, []);

  const addAppointment = (a: Appointment) => {
    setAppointments((prev) => {
      const next = [a, ...prev];
      try { localStorage.setItem(APPT_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const addDispatch = (d: DispatchLog) => {
    setDispatchLog((prev) => {
      const next = [d, ...prev];
      try { localStorage.setItem(DISPATCH_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  // Earnings = simulated based on completed/scheduled appointments
  const totalEarnings = (email: string) => {
    const mine = appointments.filter((a) => a.userEmail === email);
    // Assume each scheduled appointment has accumulated ~ 6 weeks of avg revenue
    return mine.reduce((sum, a) => {
      const weeks = a.status === "completed" ? 12 : 6;
      return sum + Math.round((a.estimatedAnnualRevenue / 52) * weeks);
    }, 0);
  };

  return (
    <C.Provider value={{ appointments, addAppointment, dispatchLog, addDispatch, totalEarnings }}>
      {children}
    </C.Provider>
  );
}

export function useAppointments() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useAppointments must be used within AppointmentsProvider");
  return ctx;
}