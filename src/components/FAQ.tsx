import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What do we do?",
    a: "We are a Vehicle-to-Grid marketplace platform. Anybody who wants to sell energy back to the grid needs to go through us.",
  },
  {
    q: "What makes us special?",
    a: "We provide special plans for the better battery health management of your fleet.",
  },
  {
    q: "How much can I save?",
    a: "The answer is: how much money can you earn just sitting? Your idle EVs generate revenue while parked.",
  },
  {
    q: "How long is the onboarding process?",
    a: "It depends on the plan you select. Our self-serve option gets you started quickly, while fully managed plans include a complete depot audit and custom assessment.",
  },
  {
    q: "What kind of fleet do I need?",
    a: "We work with any EV fleet — from delivery vans and corporate cars to buses and trucks. If it plugs in, it can earn.",
  },
  {
    q: "Who installs the hardware?",
    a: "We install and maintain our own smart meters at your depot. You don't pay for the hardware, and we carry all liability.",
  },
  {
    q: "Is there a minimum fleet size?",
    a: "No strict minimum, but larger fleets unlock better rates and more favorable dispatch schedules. Contact us for a custom quote.",
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border/60">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        <span className="text-base md:text-lg font-semibold pr-4">{question}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 text-muted-foreground"
        >
          <ChevronDown size={20} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-muted-foreground leading-relaxed max-w-3xl">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FAQ() {
  return (
    <section id="faq" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            FAQ
          </span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Questions? We have answers.
          </h2>
        </div>
        <div className="max-w-4xl">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <FAQItem question={faq.q} answer={faq.a} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
