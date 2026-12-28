"use client";

import * as React from "react";
import {
  Activity,
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  UserCheck,
  Users,
} from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePTStore } from "@/hooks/use-pt-store";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import { MOCK_PT_TRAINERS } from "@/mocks/pt-data";

type AdminPTTab = "requests" | "assignments" | "packages";

export default function AdminPersonalTrainingPage() {
  const packages = usePTStore((s) => s.packages);
  const enrollments = usePTStore((s) => s.enrollments);
  const verifyPaymentAndActivate = usePTStore(
    (s) => s.verifyPaymentAndActivate
  );
  const reassignTrainer = usePTStore((s) => s.reassignTrainer);
  const suspendOrTerminatePT = usePTStore((s) => s.suspendOrTerminatePT);
  const createPTPackage = usePTStore((s) => s.createPTPackage);

  const [activeTab, setActiveTab] = React.useState<AdminPTTab>("requests");
  const [selectedTrainers, setSelectedTrainers] = React.useState<
    Record<string, string>
  >({});
  const [notice, setNotice] = React.useState<string | null>(null);

  // Create custom package state
  const [pkgName, setPkgName] = React.useState("");
  const [pkgMonths, setPkgMonths] = React.useState(2);
  const [pkgSessionsPerWk, setPkgSessionsPerWk] = React.useState(3);
  const [pkgPrice, setPkgPrice] = React.useState(7000);
  const [pkgAdvance, setPkgAdvance] = React.useState(3500);

  const stats = React.useMemo(() => {
    const activeCount = enrollments.filter(
      (e) => e.ptStatus === "active"
    ).length;
    const pendingCount = enrollments.filter(
      (e) => e.ptStatus === "pending_approval"
    ).length;
    const collectedBDT = enrollments
      .filter((e) => e.paymentStatus !== "pending_verification")
      .reduce((sum, e) => sum + e.paidAmountBDT, 0);
    const outstandingBDT = enrollments.reduce(
      (sum, e) => sum + e.dueAmountBDT,
      0
    );

    return {
      activeCount,
      pendingCount,
      collectedBDT,
      outstandingBDT,
      activeTrainers: MOCK_PT_TRAINERS.length,
      expiringSoon: 1,
    };
  }, [enrollments]);

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) return;
    createPTPackage({
      name: pkgName.trim(),
      durationMonths: pkgMonths,
      sessionsPerWeek: pkgSessionsPerWk,
      totalSessions: pkgMonths * pkgSessionsPerWk * 4,
      priceBDT: pkgPrice,
      requiredAdvanceBDT: pkgAdvance,
      description: `Custom ${pkgMonths}-month PT package.`,
      isCustom: true,
    });
    setPkgName("");
    setNotice("New custom PT package added.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Training Management"
        description="Verify PT advance payments, assign trainers, manage BDT packages, and monitor coaching progress."
      />

      {/* 6 Summary Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Active PT Members"
          value={String(stats.activeCount)}
          icon={UserCheck}
        />
        <StatCard
          label="Pending PT Requests"
          value={String(stats.pendingCount)}
          icon={Clock}
        />
        <StatCard
          label="PT Revenue Collected"
          value={formatBDT(stats.collectedBDT)}
          icon={DollarSign}
        />
        <StatCard
          label="Outstanding PT Dues"
          value={formatBDT(stats.outstandingBDT)}
          icon={AlertCircle}
        />
        <StatCard
          label="Active Trainers"
          value={String(stats.activeTrainers)}
          icon={Users}
        />
        <StatCard
          label="Expiring Soon"
          value={String(stats.expiringSoon)}
          icon={Activity}
        />
      </section>

      {notice ? (
        <div
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {notice}
        </div>
      ) : null}

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Admin PT management tabs"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {[
          { key: "requests" as const, label: "Requests & Payment Verification" },
          {
            key: "assignments" as const,
            label: "Trainer Assignments & Audit",
          },
          { key: "packages" as const, label: "PT Packages" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === tab.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Requests & Payment Verification */}
      {activeTab === "requests" ? (
        <Card>
          <CardHeader>
            <CardTitle>PT Purchases &amp; Advance Verification</CardTitle>
            <CardDescription>
              Verify advance payments and assign an available trainer to
              activate PT access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enrollments.map((enr) => {
              const chosenTrainerId =
                selectedTrainers[enr.id] ??
                enr.assignedTrainerId ??
                MOCK_PT_TRAINERS[0].id;

              return (
                <div
                  key={enr.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {enr.memberName}
                      </p>
                      <span className="font-mono text-muted-foreground">
                        {enr.memberId} · {enr.phone}
                      </span>
                      <Badge
                        variant={
                          enr.ptStatus === "active"
                            ? "success"
                            : enr.ptStatus === "suspended"
                              ? "destructive"
                              : "warning"
                        }
                      >
                        {enr.ptStatus.replace("_", " ").toUpperCase()}
                      </Badge>
                      <StatusBadge
                        status={
                          enr.paymentStatus === "pending_verification"
                            ? "pending"
                            : enr.paymentStatus
                        }
                      />
                    </div>
                    <p className="text-muted-foreground">
                      {enr.packageName} · Total: {formatBDT(enr.priceBDT)} ·
                      Paid: {formatBDT(enr.paidAmountBDT)} · Due:{" "}
                      <strong className="text-foreground">
                        {formatBDT(enr.dueAmountBDT)}
                      </strong>
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Method: {enr.paymentMethod}
                      {enr.transactionRef ? ` · TrxID: ${enr.transactionRef}` : ""}
                      {enr.preferredTrainerNote
                        ? ` · Note: ${enr.preferredTrainerNote}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={chosenTrainerId}
                      onChange={(e) =>
                        setSelectedTrainers((prev) => ({
                          ...prev,
                          [enr.id]: e.target.value,
                        }))
                      }
                      aria-label={`Assign trainer for ${enr.memberName}`}
                      className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
                    >
                      {MOCK_PT_TRAINERS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>

                    {enr.ptStatus === "pending_approval" ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          verifyPaymentAndActivate(
                            enr.id,
                            "Tariq Mahmud (Admin)",
                            chosenTrainerId
                          );
                          setNotice(
                            `Verified payment and activated PT for ${enr.memberName}.`
                          );
                        }}
                        className="h-8 gap-1.5 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify &amp; Activate
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          reassignTrainer(
                            enr.id,
                            chosenTrainerId,
                            "Tariq Mahmud (Admin)",
                            "Admin workload balancing"
                          );
                          setNotice(`Reassigned trainer for ${enr.memberName}.`);
                        }}
                        className="h-8 text-xs"
                      >
                        Reassign
                      </Button>
                    )}

                    {enr.ptStatus === "active" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          suspendOrTerminatePT(
                            enr.id,
                            "Tariq Mahmud (Admin)",
                            "Suspended by admin review"
                          );
                          setNotice(`Suspended PT for ${enr.memberName}.`);
                        }}
                        className="h-8 gap-1 text-xs"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Suspend
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      {/* Tab 2: Assignments & Audit */}
      {activeTab === "assignments" ? (
        <Card>
          <CardHeader>
            <CardTitle>Trainer Workload &amp; Audit History</CardTitle>
            <CardDescription>
              Every payment verification, trainer assignment, and suspension is
              logged.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            {enrollments.map((enr) => (
              <div
                key={enr.id}
                className="space-y-2 rounded-lg border border-border p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-foreground">
                    {enr.memberName} ({enr.memberId}) →{" "}
                    {enr.assignedTrainerName ?? "Unassigned"}
                  </p>
                  <span className="text-muted-foreground">
                    Expires {formatDate(enr.expiryDate)}
                  </span>
                </div>
                <div className="space-y-1 border-t border-border pt-2">
                  {enr.auditHistory.map((aud) => (
                    <p key={aud.id} className="text-[11px] text-muted-foreground">
                      <span className="font-mono text-foreground">
                        [{aud.timestamp.slice(0, 10)}]
                      </span>{" "}
                      <strong>{aud.actor}:</strong> {aud.detail}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* Tab 3: PT Packages */}
      {activeTab === "packages" ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Card className="xl:col-span-4">
            <CardHeader>
              <CardTitle>Create Custom PT Package</CardTitle>
              <CardDescription>
                Configure duration, sessions, BDT price, and required advance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePackage} className="space-y-3.5">
                <FormField id="cp-name" label="Package Name" required>
                  <Input
                    id="cp-name"
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    placeholder="e.g., 2-Month Express PT"
                    required
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField id="cp-m" label="Months" required>
                    <Input
                      id="cp-m"
                      type="number"
                      min={1}
                      value={pkgMonths}
                      onChange={(e) => setPkgMonths(Number(e.target.value) || 1)}
                    />
                  </FormField>
                  <FormField id="cp-s" label="Sessions / Wk" required>
                    <Input
                      id="cp-s"
                      type="number"
                      min={1}
                      value={pkgSessionsPerWk}
                      onChange={(e) =>
                        setPkgSessionsPerWk(Number(e.target.value) || 1)
                      }
                    />
                  </FormField>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <FormField id="cp-p" label="Price (৳)" required>
                    <Input
                      id="cp-p"
                      type="number"
                      value={pkgPrice}
                      onChange={(e) => setPkgPrice(Number(e.target.value) || 0)}
                    />
                  </FormField>
                  <FormField id="cp-a" label="Advance (৳)" required>
                    <Input
                      id="cp-a"
                      type="number"
                      value={pkgAdvance}
                      onChange={(e) =>
                        setPkgAdvance(Number(e.target.value) || 0)
                      }
                    />
                  </FormField>
                </div>
                <Button type="submit" className="w-full gap-1.5">
                  <Plus className="h-4 w-4" />
                  Create PT Package
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="xl:col-span-8">
            <CardHeader>
              <CardTitle>Configured PT Packages ({packages.length})</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-lg border border-border p-4 text-xs"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {pkg.name}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {formatBDT(pkg.priceBDT)}
                  </p>
                  <p className="text-muted-foreground">
                    {pkg.durationMonths} mo · {pkg.totalSessions} sessions ·
                    Advance: {formatBDT(pkg.requiredAdvanceBDT)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
