import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreditCard, Lock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

type Method = "card" | "sepa" | "invoice";

export function ReserveCapacityDialog({
  open,
  onOpenChange,
  provider,
  capacityKwh,
  totalValue,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  provider: string;
  capacityKwh: number;
  totalValue: number;
}) {
  const [method, setMethod] = useState<Method>("card");
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);

  const connect = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setConnected(true);
      toast.success(`Reserved ${capacityKwh.toLocaleString()} kWh from ${provider}`);
    }, 1200);
  };

  const close = (v: boolean) => {
    if (!v) {
      setConnected(false);
      setMethod("card");
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md">
        {connected ? (
          <div className="text-center py-2">
            <div className="mx-auto h-14 w-14 rounded-full bg-primary/15 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-7 w-7 text-primary" />
            </div>
            <DialogTitle className="text-xl">Capacity reserved</DialogTitle>
            <DialogDescription className="mt-2">
              {capacityKwh.toLocaleString()} kWh held with {provider}. You'll only be charged on delivered kWh.
            </DialogDescription>
            <DialogFooter className="mt-6">
              <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => close(false)}>
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Connect a payment method</DialogTitle>
              <DialogDescription>
                We hold reservations free of charge — billing only happens on delivered kWh. Add a method to confirm your reservation with {provider}.
              </DialogDescription>
            </DialogHeader>

            <div className="my-4 rounded-xl border border-border/60 bg-[image:var(--gradient-soft)] p-4">
              <div className="text-xs text-muted-foreground">Reservation</div>
              <div className="flex items-baseline justify-between mt-1">
                <div className="font-semibold">{capacityKwh.toLocaleString()} kWh · {provider}</div>
                <div className="text-lg font-bold">
                  €{totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-1">Max session value · charged on delivery</div>
            </div>

            <div className="space-y-2">
              {([
                { id: "card", label: "Credit / debit card", sub: "Visa, Mastercard, Amex", icon: CreditCard },
                { id: "sepa", label: "SEPA direct debit", sub: "EUR bank account · 1–2 business days", icon: ShieldCheck },
                { id: "invoice", label: "Pay on invoice", sub: "Net-30 for verified operators", icon: Lock },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition ${
                    method === m.id
                      ? "border-primary bg-primary/5"
                      : "border-border/60 hover:border-border"
                  }`}
                >
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                    method === m.id ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                  }`}>
                    <m.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{m.label}</div>
                    <div className="text-xs text-muted-foreground">{m.sub}</div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border ${
                    method === m.id ? "border-primary bg-primary" : "border-border"
                  }`} />
                </button>
              ))}
            </div>

            <DialogFooter className="mt-2 flex-col sm:flex-col gap-2">
              <Button
                onClick={connect}
                disabled={busy}
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 h-11"
              >
                {busy ? "Connecting…" : "Connect & reserve capacity"}
              </Button>
              <p className="text-xs text-muted-foreground text-center w-full">
                <Lock className="h-3 w-3 inline mr-1" />
                Encrypted via PCI-DSS gateway · no card details stored on GreenFlow
              </p>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
