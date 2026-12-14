import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronDown, Circle, Inbox, Lock, Trophy, Wallet } from "lucide-react";
import { requireCompany } from "@/lib/current-company";
import { getLeadStats, listLeadsForCompany } from "@/lib/leads";
import { isLeadLocked } from "@/lib/plans";
import { profileGaps } from "@/lib/profile-check";
import { formatEuroCents, formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "./page-header";
import { StatusBadge } from "./status-badge";

export const metadata: Metadata = { title: "Overzicht" };

export default async function DashboardOverviewPage() {
  const company = await requireCompany();
  const [stats, leads] = await Promise.all([
    getLeadStats(company.id),
    listLeadsForCompany(company.id, 5),
  ]);

  const gaps = profileGaps(company);

  const kpis = [
    { label: "Boekingen totaal", value: String(stats.total), icon: Inbox },
    { label: "Laatste 30 dagen", value: String(stats.last30Days), icon: CalendarDays },
    { label: "Openstaande waarde", value: formatEuroCents(stats.pipelineValueCents), icon: Wallet },
    { label: "Afgerond", value: formatEuroCents(stats.wonValueCents), icon: Trophy },
  ];

  return (
    <>
      <PageHeader title="Overzicht" description={`Welkom terug bij ${company.name}.`} />

      {stats.total === 0 && (
        <>
        <style>{`
          @keyframes aan-de-slag-wiebel{0%,12%,100%{transform:translateX(0)}3%{transform:translateX(-4px)}6%{transform:translateX(4px)}9%{transform:translateX(-2px)}}
          .aan-de-slag:not([open]){animation:aan-de-slag-wiebel 6s ease-in-out 1.5s infinite}
          @media (prefers-reduced-motion:reduce){.aan-de-slag{animation:none!important}}
        `}</style>
        <details className="aan-de-slag group mb-4 rounded-xl border border-[#2563eb]/30 bg-[#eff6ff] text-slate-900">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block font-semibold">Aan de slag</span>
              <span className="block text-sm text-slate-700">{1 + (gaps.length === 0 ? 1 : 0)} van 3 klaar</span>
            </span>
            <ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="divide-y border-t border-[#2563eb]/20">
            <li>
              <Link href="/dashboard/tarieven" className="flex items-center gap-3 px-4 py-3 text-sm">
                <Check className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
                <span className="flex-1 text-slate-600 line-through">Je prijzen staan klaar</span>
                <ArrowRight className="size-4 text-slate-500" aria-hidden />
              </Link>
            </li>
            <li>
              <Link href="/dashboard/embed" className="flex items-center gap-3 px-4 py-3 text-sm font-medium">
                <Circle className="size-5 shrink-0 text-slate-400" aria-hidden />
                <span className="flex-1">Zet de knop op je website</span>
                <ArrowRight className="size-4 text-slate-500" aria-hidden />
              </Link>
            </li>
            <li>
              <Link href="/dashboard/instellingen" className="flex items-center gap-3 px-4 py-3 text-sm font-medium">
                {gaps.length === 0 ? (
                  <Check className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
                ) : (
                  <Circle className="size-5 shrink-0 text-slate-400" aria-hidden />
                )}
                <span className="flex-1">
                  Maak je gegevens af
                  {gaps.length > 0 && <span className="block text-xs font-normal text-slate-600">{gaps.map((g) => g.label.replace(/ \(.*\)$/, "")).join(", ")}</span>}
                </span>
                <ArrowRight className="size-4 text-slate-500" aria-hidden />
              </Link>
            </li>
          </ul>
        </details>
        </>
      )}

      {stats.total > 0 && gaps.length > 0 && (
        <Card className="mb-4 border-amber-300 bg-amber-50">
          <CardHeader>
            <CardTitle>Maak je gegevens af</CardTitle>
            <CardDescription className="text-slate-800">
              Dit heb je nodig voor je offertes en facturen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {gaps.map((g) => (
                <li key={g.key}>
                  <Link href={g.href} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm font-medium ring-1 ring-amber-200">
                    {g.label}
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="gap-2">
            <CardHeader>
              <CardDescription>{k.label}</CardDescription>
              <CardAction>
                <k.icon className="size-4 text-muted-foreground" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Recente boekingen</CardTitle>
          <CardAction>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/leads">
                Alles bekijken <ArrowRight />
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nog geen boekingen. Zodra een klant je via ontruimAI boekt, zie je die hier.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Klant</TableHead>
                  <TableHead className="hidden sm:table-cell">Datum</TableHead>
                  <TableHead className="hidden md:table-cell">Volume</TableHead>
                  <TableHead className="text-right">Bedrag</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => {
                  const locked = isLeadLocked(company, lead);
                  return (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">
                        <Link href={`/dashboard/leads/${lead.id}`} className="hover:underline">
                          {locked ? (
                            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                              <Lock className="size-3.5" /> Nieuwe boeking
                            </span>
                          ) : (
                            lead.customerName
                          )}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {formatDateTime(lead.createdAt)}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {Number(lead.totalVolumeM3).toFixed(1)} m³
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {locked ? "—" : lead.totalCents > 0 ? formatEuroCents(lead.totalCents) : "Geen prijs"}
                      </TableCell>
                      <TableCell className="text-right">
                        <StatusBadge status={lead.status} source={lead.source} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
