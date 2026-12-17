"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, CreditCard, LayoutDashboard, LogOut, Plug, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLeadRun } from "@/components/app/lead-run-provider";
import { Logo } from "@/components/app/brand";
import { signOutAction } from "@/app/actions/auth";
import { BusinessSwitcher, type SwitcherBusiness } from "@/components/app/business-switcher";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/schedules", label: "Schedules", icon: CalendarClock },
  { href: "/billing", label: "Plans", icon: CreditCard },
  { href: "/connect", label: "Connect socials", icon: Plug },
];

export function AppSidebar({
  user,
  businesses,
  activeBusinessId,
}: {
  user: { name: string | null; email: string };
  businesses: SwitcherBusiness[];
  activeBusinessId: string | null;
}) {
  const pathname = usePathname();
  const { usage, resetCountdown } = useLeadRun();
  return (
    <>
      <nav aria-label="Main navigation" className="flex flex-wrap gap-x-4 gap-y-1 border-b px-6 py-3 text-sm md:hidden">
        {nav.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn(
            "py-1 text-muted-foreground hover:text-foreground", pathname === href && "font-medium text-foreground"
          )}>{label}</Link>
        ))}
      </nav>
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r bg-sidebar p-4 md:flex">
        <Logo className="px-2 pb-6" />
        <div className="pb-4">
          <BusinessSwitcher businesses={businesses} activeId={activeBusinessId} />
        </div>
        <nav className="flex flex-col gap-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                pathname === href && "bg-sidebar-accent text-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1">
          {usage && (
            <Link href="/billing" className="mb-3 block rounded-md border px-2.5 py-2 text-xs hover:bg-sidebar-accent">
              <span className="font-medium">
                {usage.plan === "pro" ? "Pro" : "Free"} · {usage.runsRemaining} of {usage.runsLimit} searches left today
              </span>
              <progress aria-label="Daily searches used" max={usage.runsLimit} value={Math.min(usage.runsUsed, usage.runsLimit)}
                className="my-1.5 block h-1 w-full overflow-hidden rounded-full bg-secondary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary" />
              <span className="text-muted-foreground">{resetCountdown ? `Resets in ${resetCountdown}` : "Resets at midnight UTC"}</span>
            </Link>
          )}
          <div className="min-w-0 px-3 py-2">
            {user.name && <p className="truncate text-sm font-medium">{user.name}</p>}
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
