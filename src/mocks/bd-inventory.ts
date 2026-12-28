import type { BDMethod } from "@/types";

export type SupplementCategory =
  | "Protein Supplements"
  | "Creatine"
  | "Energy Drinks"
  | "Protein Bars"
  | "Shakers"
  | "Gym Accessories";

export interface SupplementProduct {
  id: string;
  name: string;
  category: SupplementCategory;
  purchaseCost: number;
  sellingPrice: number;
  stockQty: number;
  lowStockThreshold: number;
}

export interface SupplementSale {
  id: string;
  productName: string;
  quantity: number;
  totalAmount: number;
  paymentMethod: BDMethod;
  soldAt: string;
  buyerPhone?: string;
}

export const MOCK_SUPPLEMENT_PRODUCTS: SupplementProduct[] = [
  {
    id: "sup_01",
    name: "Whey Gold Isolate 2lb",
    category: "Protein Supplements",
    purchaseCost: 4800,
    sellingPrice: 5600,
    stockQty: 8,
    lowStockThreshold: 5,
  },
  {
    id: "sup_02",
    name: "Micronized Creatine 300g",
    category: "Creatine",
    purchaseCost: 1650,
    sellingPrice: 2100,
    stockQty: 3,
    lowStockThreshold: 5,
  },
  {
    id: "sup_03",
    name: "C4 Energy Drink (Can)",
    category: "Energy Drinks",
    purchaseCost: 240,
    sellingPrice: 350,
    stockQty: 24,
    lowStockThreshold: 10,
  },
  {
    id: "sup_04",
    name: "High-Protein Bar (60g)",
    category: "Protein Bars",
    purchaseCost: 180,
    sellingPrice: 260,
    stockQty: 4,
    lowStockThreshold: 8,
  },
  {
    id: "sup_05",
    name: "Iron House Shaker 700ml",
    category: "Shakers",
    purchaseCost: 280,
    sellingPrice: 450,
    stockQty: 15,
    lowStockThreshold: 5,
  },
  {
    id: "sup_06",
    name: "Padded Lifting Straps (Pair)",
    category: "Gym Accessories",
    purchaseCost: 450,
    sellingPrice: 750,
    stockQty: 9,
    lowStockThreshold: 4,
  },
];

export const MOCK_SUPPLEMENT_SALES: SupplementSale[] = [
  {
    id: "sale_01",
    productName: "C4 Energy Drink (Can)",
    quantity: 2,
    totalAmount: 700,
    paymentMethod: "Cash",
    soldAt: "2026-12-28",
    buyerPhone: "01712345678",
  },
  {
    id: "sale_02",
    productName: "Micronized Creatine 300g",
    quantity: 1,
    totalAmount: 2100,
    paymentMethod: "bKash",
    soldAt: "2026-12-27",
    buyerPhone: "01819876543",
  },
];
