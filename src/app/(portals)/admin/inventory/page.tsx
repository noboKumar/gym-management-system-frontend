"use client";

import * as React from "react";
import { AlertTriangle, Package, ShoppingBag } from "lucide-react";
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
import { formatBDT, formatDate } from "@/lib/utils";
import {
  MOCK_SUPPLEMENT_PRODUCTS,
  MOCK_SUPPLEMENT_SALES,
  type SupplementProduct,
  type SupplementSale,
} from "@/mocks/bd-inventory";
import type { BDMethod } from "@/types";

export default function AdminInventoryPage() {
  const { locale } = useLanguage();
  const [products, setProducts] = React.useState<SupplementProduct[]>(
    MOCK_SUPPLEMENT_PRODUCTS
  );
  const [sales, setSales] = React.useState<SupplementSale[]>(
    MOCK_SUPPLEMENT_SALES
  );
  const [selectedProductId, setSelectedProductId] = React.useState(
    MOCK_SUPPLEMENT_PRODUCTS[0]?.id ?? "sup_01"
  );
  const [qty, setQty] = React.useState(1);
  const [method, setMethod] = React.useState<BDMethod>("Cash");
  const [buyerPhone, setBuyerPhone] = React.useState("");

  const handleRecordSale = (event: React.FormEvent) => {
    event.preventDefault();
    const product = products.find((p) => p.id === selectedProductId);
    if (!product || qty <= 0 || product.stockQty < qty) return;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, stockQty: p.stockQty - qty } : p
      )
    );

    setSales((prev) => [
      {
        id: `sale_${prev.length + 10}`,
        productName: product.name,
        quantity: qty,
        totalAmount: product.sellingPrice * qty,
        paymentMethod: method,
        soldAt: "2026-12-28",
        buyerPhone: buyerPhone.trim() || undefined,
      },
      ...prev,
    ]);
    setQty(1);
    setBuyerPhone("");
  };

  const productColumns: DataTableColumn<SupplementProduct>[] = [
    {
      id: "product",
      header: "Product",
      cell: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{row.name}</p>
          <p className="text-[11px] text-muted-foreground">{row.category}</p>
        </div>
      ),
    },
    {
      id: "cost",
      header: "Cost / Sell",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatBDT(row.purchaseCost, locale)} /{" "}
          <strong className="text-foreground">
            {formatBDT(row.sellingPrice, locale)}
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
            : "Supplement Shop & Inventory (Optional Module)"
        }
        description="Optional counter sales for protein, creatine, energy drinks, bars, shakers, and lifting gear."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Manual Counter Sale</CardTitle>
            <CardDescription>
              Deducts stock locally and logs payment method (demo).
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                      {p.name} — {formatBDT(p.sellingPrice)} ({p.stockQty} in stock)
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
                    onChange={(e) => setMethod(e.target.value as BDMethod)}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  >
                    <option value="Cash">Cash</option>
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Card">Card</option>
                  </select>
                </FormField>
              </div>

              <FormField id="sale-phone" label="Buyer Mobile (Optional)">
                <Input
                  id="sale-phone"
                  placeholder="01712345678"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                />
              </FormField>

              <Button type="submit" className="w-full gap-1.5">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Record Supplement Sale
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
          <CardContent className="space-y-6">
            <DataTable
              data={products}
              columns={productColumns}
              keyExtractor={(row) => row.id}
            />

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-semibold text-foreground uppercase">
                Recent Counter Sales
              </h3>
              {sales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {sale.productName} × {sale.quantity}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {sale.paymentMethod} · {formatDate(sale.soldAt, locale)}
                      {sale.buyerPhone ? ` · ${sale.buyerPhone}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-foreground">
                    {formatBDT(sale.totalAmount, locale)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
