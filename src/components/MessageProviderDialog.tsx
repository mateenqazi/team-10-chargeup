import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SellerLogo } from "@/components/SellerLogo";
import { Send, CheckCheck } from "lucide-react";
import { toast } from "sonner";

type Msg = { id: string; from: "provider" | "me"; text: string; time: string };

const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function MessageProviderDialog({
  open,
  onOpenChange,
  provider,
  location,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  provider: string;
  location: string;
}) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "1",
      from: "provider",
      text: `Hi — thanks for your interest in our ${location} fleet. Happy to answer any questions about availability, contract terms, or telemetry access.`,
      time: "09:14",
    },
    {
      id: "2",
      from: "provider",
      text: "We typically respond within 2 hours during business days.",
      time: "09:14",
    },
  ]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (t.length > 1000) {
      toast.error("Message too long (max 1000 characters)");
      return;
    }
    setMessages((m) => [...m, { id: String(Date.now()), from: "me", text: t, time: now() }]);
    setText("");
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          id: String(Date.now() + 1),
          from: "provider",
          text: "Got it — checking with our dispatch desk and getting back to you shortly.",
          time: now(),
        },
      ]);
    }, 1100);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden gap-0">
        <DialogHeader className="px-6 py-4 border-b border-border/60 bg-[image:var(--gradient-soft)]">
          <div className="flex items-center gap-3">
            <SellerLogo name={provider} size={44} />
            <div className="flex-1 min-w-0">
              <DialogTitle className="truncate text-base">{provider}</DialogTitle>
              <DialogDescription className="flex items-center gap-2 text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                Online · typically replies in 2h
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto max-h-[420px] p-5 space-y-3 bg-secondary/30">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.from === "me"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-background border border-border/60 rounded-bl-md"
              }`}>
                <p>{m.text}</p>
                <div className={`mt-1 flex items-center gap-1 text-[10px] ${
                  m.from === "me" ? "text-primary-foreground/70 justify-end" : "text-muted-foreground"
                }`}>
                  <span>{m.time}</span>
                  {m.from === "me" && <CheckCheck className="h-3 w-3" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border/60 p-3 bg-background flex items-end gap-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            maxLength={1000}
            placeholder="Type a message…"
            className="min-h-[44px] max-h-32 resize-none"
          />
          <Button onClick={send} size="icon" className="bg-primary hover:bg-primary/90 h-11 w-11 shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
