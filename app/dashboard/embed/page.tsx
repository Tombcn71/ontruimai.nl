import type { Metadata } from "next";
import { requireCompany } from "@/lib/current-company";
import { appUrl } from "@/lib/app-url";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "../page-header";
import { CopyBlock } from "./copy-block";
import { widgetButtonHtml } from "@/lib/widget-button";

export const metadata: Metadata = { title: "Widget" };

/** De widget als pop-up op de eigen website van de verhuizer (eenmalig instellen). */
export default async function WidgetPage() {
  const company = await requireCompany();
  const base = appUrl();
  const loaderScript = `<script src="${base}/embed.js" async></script>`;
  const popupLink = `${base}/widget/${company.id}?popup`;
  const buttonHtml = widgetButtonHtml(popupLink, company.primaryColor);

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Widget"
        description="Laat bezoekers van je site zelf een offerte aanvragen. Eenmalig instellen."
      />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>1. Plak deze regel in de header of footer van je site</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <CopyBlock code={loaderScript} />
            <p className="text-xs text-muted-foreground">
              WordPress: plugin WPCode · Wix: Instellingen → Aangepaste code · Squarespace:
              Code-injectie · Shopify: theme.liquid, vlak voor &lt;/head&gt;.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Zet deze link achter een knop op je site</CardTitle>
          </CardHeader>
          <CardContent>
            <CopyBlock code={popupLink} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Of plak een kant-en-klare knop (met icoontje)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div dangerouslySetInnerHTML={{ __html: buttonHtml }} />
            <CopyBlock code={buttonHtml} />
            <p className="text-xs text-muted-foreground">
              Plak dit als &ldquo;HTML&rdquo; of &ldquo;Aangepaste code&rdquo; op de plek waar de knop moet komen. Het script uit stap 1 moet op je site staan, dan opent de knop als pop-up en blijft je klant op je site.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
