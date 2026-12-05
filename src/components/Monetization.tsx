import { useState, type FormEvent } from "react";
import { Heart } from "lucide-react";
import { monetization } from "@/config/monetization";
import { useLarder } from "@/state/LarderContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TIP_LABEL = {
  kofi: "Support on Ko-fi",
  buymeacoffee: "Buy me a coffee",
  custom: monetization.tipJar.label,
} as const;

export function TipJar({ className = "" }: { className?: string }) {
  const { tipJar } = monetization;
  if (!tipJar.enabled || !tipJar.url) return null;
  return (
    <div className={`rounded-2xl border border-border bg-card px-4 py-4 ${className}`}>
      <p className="text-sm leading-relaxed text-muted-foreground">{tipJar.blurb}</p>
      <Button asChild className="mt-3 h-11">
        <a href={tipJar.url} target="_blank" rel="noreferrer">
          <Heart className="size-4" />
          {TIP_LABEL[tipJar.provider]}
        </a>
      </Button>
    </div>
  );
}

export function Essentials() {
  const { essentials } = monetization;
  if (!essentials.enabled) return null;
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl tracking-tight">{essentials.heading}</h2>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {essentials.intro}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {essentials.items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium tracking-wide text-tomato uppercase">
              {item.priceNote}
            </p>
            <h3 className="mt-1 font-serif text-lg leading-snug">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            {item.affiliateUrl ? (
              <Button asChild variant="outline" className="mt-3 h-10">
                <a href={item.affiliateUrl} target="_blank" rel="noreferrer sponsored">
                  {item.linkLabel}
                </a>
              </Button>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function ProTeaser() {
  const { proWaitlist } = monetization;
  const { waitlistEmail, setWaitlistEmail } = useLarder();
  const [draft, setDraft] = useState(waitlistEmail);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!proWaitlist.enabled) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const email = draft.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email address.");
      setMessage("");
      return;
    }
    setError("");
    setPending(true);
    setWaitlistEmail(email);
    if (!proWaitlist.endpoint) {
      setMessage(proWaitlist.success);
      setPending(false);
      return;
    }
    try {
      const response = await fetch(proWaitlist.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error("Waitlist request failed");
      setMessage("You’re on the list. We’ll only write if sync is actually happening.");
    } catch {
      setMessage("Saved on this phone. The list couldn’t be reached just now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-8 rounded-3xl border border-border bg-sage-soft/70 px-5 py-5">
      <p className="text-xs font-semibold tracking-wide text-primary uppercase">
        {proWaitlist.eyebrow}
      </p>
      <h2 className="mt-1 font-serif text-2xl tracking-tight">{proWaitlist.title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {proWaitlist.body}
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="waitlist-email">
          Email address
        </label>
        <Input
          id="waitlist-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.co.uk"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-11 bg-card text-base sm:max-w-xs"
        />
        <Button type="submit" className="h-11" disabled={pending}>
          {pending ? "Saving…" : proWaitlist.button}
        </Button>
      </form>
      {error ? <p className="mt-2 text-sm text-tomato">{error}</p> : null}
      {message ? <p className="mt-2 text-sm text-primary">{message}</p> : null}
      <p className="mt-3 text-xs text-muted-foreground">{proWaitlist.privacyNote}</p>
    </section>
  );
}

export function PriceFootnote() {
  return (
    <footer className="mt-10 space-y-4 border-t border-border pt-6">
      <TipJar />
      <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
        Prices are typical UK budget-supermarket estimates for late 2026, costed by the
        amount a recipe uses. Buying a whole block of cheddar or a pack of mince costs more
        at the till than the grams on the plate. Salt and black pepper are assumed.
      </p>
    </footer>
  );
}
