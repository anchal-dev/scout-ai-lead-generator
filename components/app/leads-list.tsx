"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Check, Copy, ExternalLink, Mail } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { PlatformIcon, ScoreBadge, platformMeta } from "@/components/app/brand";
import { useLeadRun } from "@/components/app/lead-run-provider";
import { updateLeadStatusAction } from "@/app/actions/leads";
import type { Lead } from "@/db/schema";
import { cn } from "@/lib/utils";

const statusTone: Record<Lead["status"], string> = {
  new: "text-sky-300 bg-sky-400/10",
  contacted: "text-amber-300 bg-amber-400/10",
  replied: "text-primary bg-primary/10",
  ignored: "text-muted-foreground bg-secondary",
};
const statusLabel: Record<Lead["status"], string> = { new: "New", contacted: "Contacted", replied: "Replied", ignored: "Ignored" };

const displayName = (l: Lead) => l.personName || l.username || l.company || "Anonymous";

export function LeadsList({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  const { dataVersion } = useLeadRun();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = leads.find((l) => l.id === openId) ?? null;

  // New leads arrive while a run is going — refresh the server-rendered list.
  useEffect(() => {
    if (dataVersion) router.refresh();
  }, [dataVersion, router]);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">Lead</th>
              <th className="px-4 py-3 font-medium">Why picked</th>
              <th className="px-4 py-3 font-medium">Fit</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="hidden px-4 py-3 font-medium xl:table-cell">Email</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr
                key={l.id}
                onClick={() => setOpenId(l.id)}
                className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/40"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <PlatformIcon platform={l.platform} />
                    <div className="min-w-0">
                      <p className="max-w-48 truncate font-medium">{displayName(l)}</p>
                      <p className="max-w-48 truncate text-xs text-muted-foreground">
                        {[l.role, l.company].filter(Boolean).join(" · ") || platformMeta[l.platform]?.label}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="max-w-80 px-4 py-3 text-muted-foreground">
                  <p className="line-clamp-2">{l.reason}</p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <ScoreBadge score={l.score} />
                </td>
                <td className="px-4 py-3">
                  <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap", statusTone[l.status])}>
                    {statusLabel[l.status]}
                  </span>
                </td>
                <td className="hidden px-4 py-3 xl:table-cell">
                  {l.email ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Mail className="size-3.5" />
                      {l.email}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpenId(null)}>
        {open && <LeadDetail lead={open} />}
      </Dialog>
    </>
  );
}

function LeadDetail({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState(lead.status);

  const changeStatus = (next: Lead["status"]) => {
    setStatus(next);
    startTransition(async () => {
      const res = await updateLeadStatusAction(lead.id, next);
      if ("error" in res) setStatus(lead.status);
      router.refresh();
    });
  };

  return (
    <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <PlatformIcon platform={lead.platform} size="lg" />
          <div className="min-w-0">
            <DialogTitle className="truncate">{displayName(lead)}</DialogTitle>
            <DialogDescription className="truncate">
              {[lead.role, lead.company, lead.location].filter(Boolean).join(" · ") || platformMeta[lead.platform]?.label}
              {lead.postedAt && ` · ${formatDistanceToNow(new Date(lead.postedAt), { addSuffix: true })}`}
            </DialogDescription>
          </div>
          <span className="ml-auto">
            <ScoreBadge score={lead.score} />
          </span>
        </div>
      </DialogHeader>

      <div className="space-y-4">
        <p className="text-sm">{lead.reason}</p>
        {lead.postExcerpt && (
          <blockquote className="border-l-2 pl-3 text-sm text-muted-foreground italic">{lead.postExcerpt}</blockquote>
        )}

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <a href={lead.postUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
            Open post <ExternalLink className="size-3" />
          </a>
          {lead.profileUrl && (
            <a href={lead.profileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              Profile <ExternalLink className="size-3" />
            </a>
          )}
          <span className="text-muted-foreground">
            Intent {lead.intentScore} · Fit {lead.fitScore}
          </span>
          <span className="ml-auto inline-flex items-center gap-2">
            <span className="text-muted-foreground">Status</span>
            <NativeSelect
              size="sm"
              value={status}
              disabled={pending}
              onChange={(e) => changeStatus(e.target.value as Lead["status"])}
            >
              {Object.entries(statusLabel).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </span>
        </div>

        {lead.email && (
          <p className="inline-flex items-center gap-1.5 font-mono text-xs">
            <Mail className="size-3.5 text-muted-foreground" /> {lead.email}
            <span className="font-sans text-muted-foreground">
              ({lead.emailSource === "post" ? "from their post" : lead.emailSource === "hunter" ? "Hunter.io" : "company website"}
              {lead.emailConfidence != null && ` · ${lead.emailConfidence}% confidence`})
            </span>
          </p>
        )}

        {lead.drafts ? (
          <div className="space-y-3">
            <Draft label="Reply comment" text={lead.drafts.replyComment} />
            <Draft label="Direct message" text={lead.drafts.directMessage} />
            {lead.drafts.coldEmail && (
              <Draft label="Cold email" text={`Subject: ${lead.drafts.coldEmail.subject}\n\n${lead.drafts.coldEmail.body}`} />
            )}
            <p className="text-xs text-muted-foreground">Scout never posts for you — copy a draft, edit it, and post it yourself.</p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No drafts for this lead yet.</p>
        )}
      </div>
    </DialogContent>
  );
}

function Draft({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-lg border bg-background/40">
      <div className="flex items-center justify-between border-b px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(text).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="px-3 py-2 text-sm whitespace-pre-wrap">{text}</p>
    </div>
  );
}
