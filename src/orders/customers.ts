// Business customers. A table with a customer gets a Peppol e-invoice instead of a receipt.
// Since 1 January 2026 every Belgian B2B invoice goes over Peppol.
//
// This is customer data, copied from the booking form. It is not code: if it is wrong,
// the customer has to correct it. All companies and numbers here are made up.

export interface Customer {
  name: string;
  /** Belgian enterprise number (KBO/BCE), 10 digits. */
  enterpriseNumber: string;
  vatNumber: string;
  street: string;
  city: string;
  postalCode: string;
  countryCode: string;
  /** The customer's own reference for this order, e.g. a purchase order number. */
  reference: string;
}

const CUSTOMERS: Record<number, Customer> = {
  // Table 9: a company lunch, booked by the office next door.
  9: {
    name: "Kantoor Zuid NV",
    enterpriseNumber: "0812345630",
    vatNumber: "BE0812345630",
    street: "Zuidlaan 12",
    city: "Brussel",
    postalCode: "1000",
    countryCode: "BE",
    reference: "PO-2026-118",
  },
};

export function getCustomer(table: number): Customer | undefined {
  return CUSTOMERS[table];
}

export function businessTables(): number[] {
  return Object.keys(CUSTOMERS).map(Number);
}
