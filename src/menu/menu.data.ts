export interface MenuItem {
  id: string;
  name: string;
  /** "food" or "drink" */
  category: string;
  /** Price including VAT, in euro cents. */
  priceCents: number;
}

export const MENU: MenuItem[] = [
  { id: "stoofvlees", name: "Stoofvlees met frietjes", category: "food", priceCents: 2450 },
  { id: "vol-au-vent", name: "Vol-au-vent", category: "food", priceCents: 2200 },
  { id: "garnaalkroketten", name: "Garnaalkroketten", category: "food", priceCents: 1650 },
  { id: "dame-blanche", name: "Dame blanche", category: "food", priceCents: 900 },
  { id: "pils", name: "Pils (25 cl)", category: "drink", priceCents: 320 },
  { id: "tripel", name: "Tripel (33 cl)", category: "drink", priceCents: 550 },
  { id: "sparkling-water", name: "Sparkling water", category: "drink", priceCents: 300 },
  { id: "koffie", name: "Koffie", category: "drink", priceCents: 320 },
];
