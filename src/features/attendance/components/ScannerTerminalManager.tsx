"use client";

import * as React from "react";
import { Ban, Plus, Power, Server } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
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
import { NETWORK_SCANNER_API_CONTRACT } from "@/features/attendance/services/attendance-service";
import { useAttendanceStore } from "@/hooks/use-attendance-store";
import { formatDhakaDate, formatDhakaTime } from "@/lib/attendance-utils";
import type { ScannerTerminal } from "@/types/attendance";

export function ScannerTerminalManager() {
  const terminals = useAttendanceStore((s) => s.terminals);
  const registerTerminal = useAttendanceStore((s) => s.registerTerminal);
  const setTerminalStatus = useAttendanceStore((s) => s.setTerminalStatus);

  const [name, setName] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [type, setType] =
    React.useState<ScannerTerminal["type"]>("HID_SCANNER");

  const handleRegister = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !location.trim()) return;
    registerTerminal({
      name: name.trim(),
      location: location.trim(),
      type,
    });
    setName("");
    setLocation("");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Register Scanner Terminal</CardTitle>
            <CardDescription>
              Add an entrance HID scanner, network turnstile, or lobby tablet
              kiosk.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <FormField id="term-name" label="Terminal Name" required>
                <Input
                  id="term-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., VIP Floor Gate"
                />
              </FormField>

              <FormField id="term-loc" label="Gym Location" required>
                <Input
                  id="term-loc"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., 3rd Floor Entrance"
                />
              </FormField>

              <FormField id="term-type" label="Hardware Type" required>
                <select
                  id="term-type"
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as ScannerTerminal["type"])
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                >
                  <option value="HID_SCANNER">USB / Bluetooth HID Scanner</option>
                  <option value="NETWORK_SCANNER">
                    Authenticated Network Scanner
                  </option>
                  <option value="TABLET_KIOSK">Shared Tablet Kiosk</option>
                </select>
              </FormField>

              <Button type="submit" className="w-full gap-1.5">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Register Terminal
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Registered Terminals ({terminals.length})</CardTitle>
            <CardDescription>
              Enable, disable, or revoke compromised devices immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {terminals.map((term) => (
              <div
                key={term.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Server className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="font-semibold text-foreground">{term.name}</p>
                    <Badge
                      variant={
                        term.status === "enabled"
                          ? "success"
                          : term.status === "disabled"
                            ? "warning"
                            : "destructive"
                      }
                    >
                      {term.status.toUpperCase()}
                    </Badge>
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {term.type}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    Location: {term.location} · Scans: {term.totalScans} ·
                    Token: <span className="font-mono">{term.tokenPrefix}</span>
                  </p>
                  {term.lastActivityAt ? (
                    <p className="text-[11px] text-muted-foreground">
                      Last activity: {formatDhakaDate(term.lastActivityAt)} at{" "}
                      {formatDhakaTime(term.lastActivityAt)}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {term.status !== "revoked" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setTerminalStatus(
                          term.id,
                          term.status === "enabled" ? "disabled" : "enabled"
                        )
                      }
                      className="h-7 gap-1 text-xs"
                    >
                      <Power className="h-3 w-3" />
                      {term.status === "enabled" ? "Disable" : "Enable"}
                    </Button>
                  ) : null}

                  {term.status !== "revoked" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setTerminalStatus(term.id, "revoked")}
                      className="h-7 gap-1 text-xs"
                    >
                      <Ban className="h-3 w-3" />
                      Revoke
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Documented Network Scanner API Contract */}
      <Card>
        <CardHeader>
          <CardTitle>Network Scanner Integration Contract</CardTitle>
          <CardDescription>
            {NETWORK_SCANNER_API_CONTRACT.note}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <p className="font-mono text-foreground">
            Endpoint: {NETWORK_SCANNER_API_CONTRACT.endpoint}
          </p>
          <pre className="overflow-x-auto rounded-md border border-border bg-muted/50 p-3 font-mono text-[11px] text-foreground">
            {JSON.stringify(NETWORK_SCANNER_API_CONTRACT.headers, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
