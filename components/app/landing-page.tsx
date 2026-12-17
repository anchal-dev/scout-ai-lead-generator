import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CalendarClock,
  Check,
  ChevronDown,
  Copy,
  Mail,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Logo, PlatformIcon, ScoreBadge } from "@/components/app/brand";
import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/mock-data";

const SOURCES: Platform[] = ["reddit", "hackernews", "bluesky", "github", "web"];

const STEPS = [
  {
    icon: Target,
    title: "Describe your business",
    body: "Drop in your website. Scout reads it and works out what you sell, who buys it and the pains you solve.",
  },
  {
    icon: Search,
    title: "Scout plans the hunt",
    body: "It writes 8–12 buyer-style queries and searches Reddit, Hacker News, Bluesky, GitHub issues and the open web.",
  },
  {
    icon: BrainCircuit,
    title: "Every post is qualified",
    body: "Each match is scored for buying intent and fit, so you see the hot ones first and skip the noise.",
  },
  {
    icon: MessageSquareText,
    title: "Reach out in one click",
    body: "Scout drafts a reply, a DM and, when a public email exists, a cold email. Copy, tweak, send.",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "Intent scoring",
    body: "Hot, warm and cool labels backed by a 0–100 fit score and the reasoning behind it.",
  },
  {
    icon: Mail,
    title: "Public emails only",
    body: "Checks the post, the bio and the company's contact pages. Emails are found, never guessed.",
  },
  {
    icon: CalendarClock,
    title: "Scheduled searches",
    body: "Run Scout daily, on weekdays or weekly and wake up to a fresh list of leads.",
  },
  {
    icon: ShieldCheck,
    title: "No logins, no auto-posting",
    body: "Scout never touches your social accounts. You stay in control of every message you send.",
  },
];

const PLANS = [
  {
    name: "Free",
    price: "$0",
    blurb: "Try Scout on your business.",
    perks: ["2 searches per day", "Up to 5 leads per search", "Quick and deep searches", "AI-drafted outreach"],
    cta: "Start free",
  },
  {
    name: "Pro",
    price: "Pro",
    blurb: "For founders who live on outbound.",
    perks: ["10 searches per day", "Unlimited leads per search", "Up to 5 active schedules", "Everything in Free"],
    cta: "Get started",
    featured: true,
  },
];

const FAQ = [
  {
    q: "Where do the leads come from?",
    a: "Public posts on Reddit, Hacker News, Bluesky, GitHub issues and the wider web where people describe a problem your product solves.",
  },
  {
    q: "Will Scout post or message people for me?",
    a: "No. Scout drafts the reply, DM and email. You copy the draft and send it yourself, from your own account.",
  },
  {
    q: "How are contact emails found?",
    a: "Only from public sources: the post itself, the author's bio, or the company's contact, about and team pages. Scout never guesses an address.",
  },
  {
    q: "When does my daily quota reset?",
    a: "At midnight UTC. Failed searches don't count against it.",
  },
];

export function LandingPage({ signedIn }: { signedIn: boolean }) {
  const primaryHref = signedIn ? "/dashboard" : "/sign-up";
  const primaryLabel = signedIn ? "Open dashboard" : "Start finding leads";

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-200px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />

      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Scout home"><Logo /></Link>
          <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </div>
          <div className="flex items-center gap-2">
            {!signedIn && (
              <Link href="/sign-in" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex" })}>
                Sign in
              </Link>
            )}
            <Link href={primaryHref} className={buttonVariants({ className: "h-9 px-3.5" })}>
              {signedIn ? "Dashboard" : "Get started"}
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inset-0 rounded-full bg-primary animate-ping-slow" />
                <span className="relative size-2 rounded-full bg-primary" />
              </span>
              Your AI agent for inbound-ready leads
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Find people already{" "}
              <span className="text-gradient">asking for what you sell.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Scout learns your business, scans the public web and social for buying intent, scores every lead
              and drafts the outreach. You just hit send.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={primaryHref} className={buttonVariants({ className: "h-11 px-5 text-base glow-primary" })}>
                {primaryLabel} <ArrowRight className="size-4" />
              </Link>
              <a href="#how" className={buttonVariants({ variant: "outline", className: "h-11 px-5 text-base" })}>
                See how it works
              </a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>Searches</span>
              <div className="flex gap-1.5">
                {SOURCES.map((p) => <PlatformIcon key={p} platform={p} />)}
              </div>
              <span className="hidden sm:inline">· Free plan, no card required</span>
            </div>
          </div>

          <HeroPreview />
        </section>

        {/* Stats strip */}
        <section className="border-y bg-card/30">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
            {[
              ["8–12", "buyer queries per search"],
              ["5", "public sources scanned"],
              ["0–100", "intent & fit score"],
              ["3", "outreach drafts per lead"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-2xl font-semibold tracking-tight sm:text-3xl">{n}</div>
                <div className="mt-1 text-sm text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
          <SectionHeading eyebrow="How it works" title="From your website to warm leads in minutes" />
          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative rounded-2xl border bg-card/60 p-6">
                <div className="flex items-center justify-between">
                  <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <Icon className="size-5" />
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-5 font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <SectionHeading align="left" eyebrow="Features" title="Outbound that doesn't feel like outbound" />
              <p className="mt-4 text-muted-foreground">
                Instead of cold lists, Scout finds conversations where someone is already describing the problem
                you solve, then helps you join in with something useful to say.
              </p>
              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {FEATURES.map(({ icon: Icon, title, body }) => (
                  <div key={title}>
                    <Icon className="size-5 text-primary" />
                    <h3 className="mt-3 font-medium">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                ))}
              </div>
            </div>
            <DraftPreview />
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 border-t bg-card/20">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <SectionHeading eyebrow="Pricing" title="Start free. Upgrade when the leads roll in." />
            <div className="mx-auto mt-14 grid max-w-3xl gap-5 md:grid-cols-2">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "relative flex flex-col rounded-2xl border bg-card p-7",
                    plan.featured && "border-primary/40 glow-primary"
                  )}
                >
                  {plan.featured && (
                    <span className="absolute -top-3 left-7 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.blurb}</p>
                  <div className="mt-6 text-4xl font-semibold tracking-tight">
                    {plan.price}
                    {plan.price === "$0" && <span className="ml-1 text-base font-normal text-muted-foreground">/ forever</span>}
                  </div>
                  <ul className="mt-6 flex-1 space-y-3 text-sm">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5">
                        <Check className="size-4 text-primary" /> {perk}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={primaryHref}
                    className={buttonVariants({
                      variant: plan.featured ? "default" : "outline",
                      className: "mt-8 h-10 w-full",
                    })}
                  >
                    {signedIn ? "Open dashboard" : plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-24 sm:px-6">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <div className="mt-12 divide-y rounded-2xl border bg-card/60">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border bg-card px-6 py-16 text-center sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-full size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]" />
            <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">
              Your next customer is posting right now.
            </h2>
            <p className="relative mx-auto mt-4 max-w-lg text-muted-foreground">
              Let Scout find them while you get on with building.
            </p>
            <Link href={primaryHref} className={buttonVariants({ className: "relative mt-8 h-11 px-6 text-base glow-primary" })}>
              {primaryLabel} <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo className="scale-90" />
          <p>Public data only. You send every message yourself.</p>
          <p>© {new Date().getFullYear()} Scout</p>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "center" | "left" }) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center")}>
      <p className="text-sm font-medium text-primary">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
    </div>
  );
}

const PREVIEW_LEADS: { platform: Platform; author: string; text: string; score: number }[] = [
  { platform: "reddit", author: "r/SaaS · u/dana_builds", text: "Any tool that finds people actually asking for a CRM like ours? Cold lists are dead.", score: 92 },
  { platform: "hackernews", author: "Ask HN · mkessler", text: "How are early-stage founders finding their first 50 customers in 2026?", score: 78 },
  { platform: "bluesky", author: "@priya.dev", text: "Looking for a simpler alternative to our analytics stack, open to recs", score: 64 },
];

function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg animate-rise [animation-delay:120ms]">
      {/* Radar */}
      <div aria-hidden className="absolute -right-10 -top-12 hidden size-44 sm:block">
        <div className="absolute inset-0 rounded-full border border-primary/20" />
        <div className="absolute inset-6 rounded-full border border-primary/15" />
        <div className="absolute inset-12 rounded-full border border-primary/10" />
        <div className="absolute inset-0 animate-radar rounded-full bg-[conic-gradient(from_0deg,transparent_75%,color-mix(in_oklch,var(--primary)_35%,transparent))]" />
        <span className="absolute left-[30%] top-[28%] size-1.5 rounded-full bg-primary animate-ping-slow" />
        <span className="absolute left-[66%] top-[58%] size-1.5 rounded-full bg-primary" />
      </div>

      <div className="relative rounded-2xl border bg-card/80 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-primary animate-ping-slow" />
              <span className="relative size-2 rounded-full bg-primary" />
            </span>
            Scout is hunting…
          </div>
          <span className="font-mono text-xs text-muted-foreground">23 leads found</span>
        </div>

        <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-2/3 rounded-full bg-primary" />
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </div>

        <ul className="mt-4 space-y-2.5">
          {PREVIEW_LEADS.map((lead, i) => (
            <li
              key={lead.author}
              className="animate-rise rounded-xl border bg-background/60 p-3"
              style={{ animationDelay: `${300 + i * 150}ms` }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <PlatformIcon platform={lead.platform} />
                  <span className="truncate text-xs text-muted-foreground">{lead.author}</span>
                </div>
                <ScoreBadge score={lead.score} />
              </div>
              <p className="mt-2 text-sm leading-snug">{lead.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="absolute -bottom-6 -left-6 hidden animate-float items-center gap-2.5 rounded-xl border bg-popover px-3.5 py-2.5 text-sm shadow-xl sm:flex">
        <Mail className="size-4 text-primary" />
        <span>Public email found</span>
      </div>
    </div>
  );
}

function DraftPreview() {
  return (
    <div className="relative rounded-2xl border bg-card p-5 shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <PlatformIcon platform="reddit" size="lg" />
          <div>
            <div className="text-sm font-medium">u/dana_builds</div>
            <div className="text-xs text-muted-foreground">r/SaaS · 2h ago</div>
          </div>
        </div>
        <ScoreBadge score={92} />
      </div>

      <blockquote className="mt-4 rounded-xl border-l-2 border-primary/60 bg-muted/50 p-3 text-sm text-muted-foreground">
        &ldquo;Any tool that finds people actually asking for a CRM like ours? Cold lists are dead and our reply rate
        is under 1%.&rdquo;
      </blockquote>

      <div className="mt-4 rounded-xl bg-primary/5 p-3 text-xs ring-1 ring-primary/15">
        <span className="font-medium text-primary">Why it&apos;s hot: </span>
        <span className="text-muted-foreground">explicitly seeking a tool, describes the exact pain, B2B SaaS founder.</span>
      </div>

      <div className="mt-5 flex gap-1 rounded-lg bg-muted p-1 text-xs">
        {["Reply", "DM", "Email"].map((tab, i) => (
          <span
            key={tab}
            className={cn(
              "flex-1 rounded-md py-1.5 text-center",
              i === 0 ? "bg-background font-medium shadow-sm" : "text-muted-foreground"
            )}
          >
            {tab}
          </span>
        ))}
      </div>
      <div className="mt-3 rounded-xl border bg-background/60 p-4 text-sm leading-relaxed">
        Been there. What moved the needle for us was replying to people who were already describing the problem,
        not blasting lists. Happy to share the exact queries we use if useful.
      </div>
      <div className="mt-3 flex justify-end">
        <span className={buttonVariants({ size: "sm", variant: "secondary" })}>
          <Copy /> Copy draft
        </span>
      </div>
    </div>
  );
}
