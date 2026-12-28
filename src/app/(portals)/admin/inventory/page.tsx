"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2, Package, ShoppingBag } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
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
import {
  operationsApi,
  type SupplementProductDto,
} from "@/features/operations/operations.api";
import { useSupplementsQuery } from "@/features/operations/operations.queries";
import { formatBDT } from "@/lib/utils";

export default function AdminInventoryPage() {
  const { locale } = useLanguage();
  const queryClient = useQueryClient();
  const { data: products = [], isLoading } = useSupplementsQuery();

  const [selectedProductId, setSelectedProductId] = React.useState("");
  const [qty, setQty] = React.useState(1);
  const [method, setMethod] = React.useState<"CASH" | "BKASH" | "NAGAD" | "CARD">("CASH");
  const [notes, setNotes] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (products.length > 0 && !selectedProductId) {
      setSelectedProductId(products[0].id);
    }
  }, [products, selectedProductId]);

  const saleMutation = useMutation({
    mutationFn: ({
      id,
      quantity,
      paymentMethod,
      saleNotes,
    }: {
      id: string;
      quantity: number;
      paymentMethod: string;
      saleNotes?: string;
    }) =>
      operationsApi.recordSupplementMovement(id, {
        type: "SALE",
        quantity,
        paymentMethod,
        notes: saleNotes,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["supplements"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const handleRecordSale = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const product = products.find((p) => p.id === selectedProductId);
    if (!product || qty <= 0 || product.stockQty < qty) {
      setFeedback("Insufficient stock or invalid quantity.");
      return;
    }

    try {
      await saleMutation.mutateAsync({
        id: product.id,
        quantity: qty,
        paymentMethod: method,
        saleNotes: notes.trim() || undefined,
      });
      setQty(1);
      setNotes("");
      setFeedback(`Recorded sale of ${qty} × ${product.name}.`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to record supplement sale."
      );
    }
  };

  const productColumns: DataTableColumn<SupplementProductDto>[] = [
    {
      id: "product",
      header: "Product",
      cell: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{row.name}</p>
          <p className="text-[11px] text-muted-foreground">
            {row.category} · {row.sku}
          </p>
        </div>
      ),
    },
    {
      id: "cost",
      header: "Cost / Sell",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatBDT(Number(row.costPriceBdt), locale)} /{" "}
          <strong className="text-foreground">
            {formatBDT(Number(row.unitPriceBdt), locale)}
          </strong>
        </span>
      ),
    },
    {
      id: "stock",
      header: "Stock",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => {
        const isLow = row.stockQty <= row.lowStockThreshold;
        return (
          <Badge variant={isLow ? "warning" : "success"}>
            {isLow ? (
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Package className="h-3 w-3" aria-hidden="true" />
            )}
            {row.stockQty} left
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "সাপ্লিমেন্ট শপ ও স্টক (ঐচ্ছিক)"
            : "Supplement Shop & Inventory"
        }
        description="Counter sales for protein, creatine, energy drinks, bars, shakers, and lifting gear."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Manual Counter Sale</CardTitle>
            <CardDescription>
              Deducts stock in PostgreSQL and records payment method.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {feedback ? (
              <div className="mb-4 rounded-md border border-border bg-muted/60 p-3 text-xs text-foreground">
                {feedback}
              </div>
            ) : null}
            <form onSubmit={handleRecordSale} className="space-y-4">
              <FormField id="sale-prod" label="Product" required>
                <select
                  id="sale-prod"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatBDT(Number(p.unitPriceBdt))} ({p.stockQty} in stock)
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField id="sale-qty" label="Quantity" required>
                  <Input
                    id="sale-qty"
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value) || 1)}
                  />
                </FormField>

                <FormField id="sale-method" label="Payment Method" required>
                  <select
                    id="sale-method"
                    value={method}
                    onChange={(e) =>
                      setMethod(e.target.value as "CASH" | "BKASH" | "NAGAD" | "CARD")
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  >
                    <option value="CASH">Cash</option>
                    <option value="BKASH">bKash</option>
                    <option value="NAGAD">Nagad</option>
                    <option value="CARD">Card</option>
                  </select>
                </FormField>
              </div>

              <FormField id="sale-notes" label="Notes / Buyer Mobile (Optional)">
                <Input
                  id="sale-notes"
                  placeholder="01712345678"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </FormField>

              <Button
                type="submit"
                disabled={saleMutation.isPending || products.length === 0}
                className="w-full gap-1.5"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {saleMutation.isPending ? "Recording..." : "Record Supplement Sale"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Product Stock &amp; Alerts</CardTitle>
            <CardDescription>
              Products at or below threshold are highlighted for restock.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                <span>Loading supplement inventory...</span>
              </div>
            ) : (
              <DataTable
                data={products}
                columns={productColumns}
                keyExtractor={(row) => row.id}
                emptyTitle="No products found"
                emptyDescription="Add supplement products in the backend or seed database."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
