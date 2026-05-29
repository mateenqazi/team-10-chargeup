import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useAppointments, type FleetSize, type Appointment } from "@/lib/appointments";
import { toast } from "sonner";
import { z } from "zod";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const TIME_SLOTS = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30"];

const schema = z.object({
  company: z.string().trim().min(2).max(80),
  contactName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(5).max(40),
  address: z.string().trim().min(3).max(120),
  city: z.string().trim().min(2).max(60),
  country: z.string().trim().min(2).max(60),
  vehicleCount: z.number().int().min(1).max(5000),
  vehicleTypes: z.string().trim().min(2).max(200),
  depotInfo: z.string().trim().min(2).max(200),
  dischargeWindow: z.string().trim().min(2).max(80),
  notes: z.string().trim().max(400),
});

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  fleetSize: FleetSize;
};

export function BookAppointmentDialog({ open, onOpenChange, fleetSize }: Props) {
  const { user } = useAuth();
  const { addAppointment } = useAppointments();
  const navigate = useNavigate();

  const [date, setDate] = useState<Date | undefined>(undefined);
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [form, setForm] = useState({
    company: user?.name ?? "",
    contactName: "",
    email: user?.email ?? "",
    phone: "",
    address: "",
    city: "",
    country: "Germany",
    vehicleCount: fleetSize === "enterprise" ? "50" : "25",
    vehicleTypes: "",
    depotInfo: "",
    dischargeWindow: "Nightly · 20:00 – 06:00",
    notes: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return toast.error("Pick an appointment date");
    if (!timeSlot) return toast.error("Pick a time slot");
    const parsed = schema.safeParse({ ...form, vehicleCount: Number(form.vehicleCount) });
    if (!parsed.success) return toast.error(parsed.error.issues[0]?.message ?? "Please complete the form");
    if (!user) return toast.error("Sign in first");

    const d = parsed.data;
    // Estimate annual revenue: vehicles * 2200€ avg, scaled by fleet size factor
    const revenuePerVehicle = fleetSize === "enterprise" ? 2400 : 1900;
    const appt: Appointment = {
      id: `appt-${Date.now().toString(36)}`,
      userEmail: user.email,
      fleetSize,
      ...d,
      date: date.toISOString(),
      timeSlot,
      status: "scheduled",
      estimatedAnnualRevenue: d.vehicleCount * revenuePerVehicle,
      createdAt: new Date().toISOString(),
    };
    addAppointment(appt);
    toast.success("Appointment booked — check your dashboard");
    onOpenChange(false);
    setTimeout(() => navigate({ to: "/dashboard" }), 400);
  };

  const sizeLabel = fleetSize === "enterprise" ? "Enterprise fleet (20+ EVs)" : "Private owner (more than 20 EVs)";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" /> Book your onboarding appointment
          </DialogTitle>
          <DialogDescription>
            <span className="inline-flex items-center gap-1.5 mt-1 text-primary font-medium">{sizeLabel}</span>
            <br />
            Our engineering team will visit your depot to assess bi-directional charger compatibility and finalise your dispatch contract.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5 mt-2">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label>Appointment date</Label>
              <div className={cn("rounded-lg border border-border bg-background")}>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0)) || d.getDay() === 0}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </div>
              {date && (
                <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                  <CalendarIcon className="h-3.5 w-3.5" /> {format(date, "PPP")}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <Label>Time slot</Label>
                <Select value={timeSlot} onValueChange={setTimeSlot}>
                  <SelectTrigger className="mt-1.5 h-11"><SelectValue placeholder="Pick a time" /></SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" required value={form.company} onChange={set("company")} className="mt-1.5 h-11" />
                </div>
                <div>
                  <Label htmlFor="contactName">Contact name</Label>
                  <Input id="contactName" required value={form.contactName} onChange={set("contactName")} className="mt-1.5 h-11" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required value={form.email} onChange={set("email")} className="mt-1.5 h-11" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" required value={form.phone} onChange={set("phone")} placeholder="+49 …" className="mt-1.5 h-11" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <div className="md:col-span-3">
              <Label htmlFor="address">Depot address</Label>
              <Input id="address" required value={form.address} onChange={set("address")} placeholder="Friedrichstraße 68" className="mt-1.5 h-11" />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" required value={form.city} onChange={set("city")} className="mt-1.5 h-11" />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input id="country" required value={form.country} onChange={set("country")} className="mt-1.5 h-11" />
            </div>
            <div>
              <Label htmlFor="vehicleCount">Vehicles in fleet</Label>
              <Input id="vehicleCount" required type="number" min={1} max={5000} value={form.vehicleCount} onChange={set("vehicleCount")} className="mt-1.5 h-11" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="vehicleTypes">Vehicle types / models</Label>
              <Input id="vehicleTypes" required value={form.vehicleTypes} onChange={set("vehicleTypes")} placeholder="VW ID.Buzz Cargo, Mercedes eSprinter" className="mt-1.5 h-11" />
            </div>
            <div>
              <Label htmlFor="dischargeWindow">Preferred discharge window</Label>
              <Input id="dischargeWindow" required value={form.dischargeWindow} onChange={set("dischargeWindow")} className="mt-1.5 h-11" />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="depotInfo">Depot & charging info</Label>
              <Input id="depotInfo" required value={form.depotInfo} onChange={set("depotInfo")} placeholder="22kW AC chargers, 400A grid connection, rooftop PV on site" className="mt-1.5 h-11" />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" maxLength={400} value={form.notes} onChange={set("notes")} className="mt-1.5 min-h-[80px]" placeholder="Anything our installer should know in advance" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <p className="text-sm text-muted-foreground">
              Estimated annual revenue:{" "}
              <span className="font-semibold text-foreground">
                €{(Number(form.vehicleCount || 0) * (fleetSize === "enterprise" ? 2400 : 1900)).toLocaleString()}
              </span>
            </p>
            <Button type="submit" size="lg" className="bg-primary hover:bg-primary/90">
              Confirm appointment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}