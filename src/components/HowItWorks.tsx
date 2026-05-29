import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";

const steps = [
  { n: "01", title: "Sign up & book an appointment", body: "Create your account and schedule a free onboarding session with our team." },
  { n: "02", title: "Choose your level of support", body: "Pick how hands-on you want us to be — from self-serve to fully managed dispatch." },
  { n: "03", title: "Get your custom assessment plan", body: "We audit your depot, model revenue and design a dispatch schedule tailored to your fleet.", link: "/assessment-plan", linkLabel: "Learn more" },
  { n: "04", title: "Plug in your EVs and start earning", body: "We install our own smart meters at your depot — we own them, maintain them, and carry all liability. You just plug in.", link: "/smart-meters", linkLabel: "Learn more" },
];

export function HowItWorks() {
  return (
    <section id="how" className="bg-secondary/40 border-y border-border/60 py-24">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase mb-3">
            How it works
          </span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            From parked to profitable in four steps.
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="text-6xl font-bold text-primary/30 mb-3">{s.n}</div>
              <h3 className="font-semibold text-lg">{s.title}</h3>
              <p className="text-muted-foreground mt-2 leading-relaxed">{s.body}</p>
              {s.link && (
                <Link
                  to={s.link}
                  className="inline-block mt-3 text-sm font-medium text-primary hover:underline"
                >
                  {s.linkLabel}
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}