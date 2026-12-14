import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Inbox, Lock, Trophy, Wallet } from "lucide-react";
import { requireCompany } from "@/lib/current-company";
import { appUrl } from "@/lib/app-url";
import { CopyBlock } from "./embed/copy-block";
import { widgetButtonHtml } from "@/lib/widget-button";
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
  const base = appUrl();
  const popupLink = `${base}/widget/${company.id}?popup`;
  const buttonHtml = widgetButtonHtml(popupLink, company.primaryColor);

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
        <Card className="mb-4 border-[#2563eb]/40 bg-[#eff6ff]">
          <CardHeader>
            <CardTitle>Je prijzen staan klaar. Zet de knop op je website.</CardTitle>
            <CardDescription className="text-slate-800">Eén link achter een knop, daarna kunnen klanten zelf een offerte aanvragen.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold">Zet deze link achter een knop op je site</p>
              <CopyBlock code={popupLink} />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold">Of plak een kant-en-klare knop (met icoontje) in je site</p>
              <div dangerouslySetInnerHTML={{ __html: buttonHtml }} />
              <CopyBlock code={buttonHtml} />
              <p className="text-xs text-muted-foreground">Plak dit als &ldquo;HTML&rdquo; of &ldquo;Aangepaste code&rdquo; op de plek waar de knop moet komen.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <a href={popupLink} target="_blank" rel="noopener noreferrer">Zo ziet je klant het</a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/tarieven">Mijn prijzen bekijken</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {gaps.length > 0 && (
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
