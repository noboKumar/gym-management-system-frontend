"use client";

import * as React from "react";
import { Check, Copy, MessageSquare } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MOCK_SMS_TEMPLATES } from "@/mocks/bd-sms-templates";

export default function AdminSmsReportsPage() {
  const { locale } = useLanguage();
  const [memberName, setMemberName] = React.useState("Arif Rahman");
  const [amount, setAmount] = React.useState("1,000");
  const [expiryDate, setExpiryDate] = React.useState("28 December 2026");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const renderMessage = (template: string) =>
    template
      .replaceAll("{member_name}", memberName)
      .replaceAll("{amount}", amount)
      .replaceAll("{expiry_date}", expiryDate);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "SMS টেমপ্লেট ও নোটিফিকেশন"
            : "SMS & Local Notification Templates"
        }
        description="Bangla and English SMS templates ready for local Bangladeshi SMS gateway integration."
      />

      <Card>
        <CardHeader>
          <CardTitle>Live Variable Preview</CardTitle>
          <CardDescription>
            Customize sample values below to preview exact SMS output. Actual
            SMS dispatch will be wired to the Express backend.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">
              {"{member_name}"}
            </label>
            <Input
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">
              {"{amount}"} (৳)
            </label>
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground">
              {"{expiry_date}"}
            </label>
            <Input
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {MOCK_SMS_TEMPLATES.map((tpl) => {
          const bnPreview = renderMessage(tpl.templateBn);
          const enPreview = renderMessage(tpl.templateEn);

          return (
            <Card key={tpl.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-orange-500" />
                  <CardTitle>
                    {locale === "bn" ? tpl.titleBn : tpl.titleEn}
                  </CardTitle>
                </div>
                <CardDescription>
                  {locale === "bn" ? tpl.titleEn : tpl.titleBn}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5 rounded-md border border-border bg-muted/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      বাংলা (Bangla)
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`${tpl.id}-bn`, bnPreview)}
                      className="h-6 gap-1 px-2 text-[11px]"
                    >
                      {copiedId === `${tpl.id}-bn` ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </Button>
                  </div>
                  <p className="text-xs leading-relaxed text-foreground">
                    {bnPreview}
                  </p>
                </div>

                <div className="space-y-1.5 rounded-md border border-border bg-background/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      English
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`${tpl.id}-en`, enPreview)}
                      className="h-6 gap-1 px-2 text-[11px]"
                    >
                      {copiedId === `${tpl.id}-en` ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </Button>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {enPreview}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
