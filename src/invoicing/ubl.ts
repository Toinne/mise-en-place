// Peppol e-invoice export (UBL 2.1, Peppol BIS Billing 3.0).
// First version, written by our intern before the deadline. Not checked against Peppol yet.

import type { Bill } from "../billing/bill.js";
import type { Customer } from "../orders/customers.js";

/** The brasserie itself: the seller on every invoice. Made-up numbers. */
export const SELLER = {
  name: "Brasserie Mise en Place BV",
  enterpriseNumber: "0765432146",
  vatNumber: "BE0765432146",
  street: "Grote Markt 1",
  city: "Brussel",
  postalCode: "1000",
  countryCode: "BE",
};

export interface InvoiceMeta {
  /** Invoice number, unique per invoice. */
  id: string;
  /** YYYY-MM-DD */
  issueDate: string;
}

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function eur(value: number): string {
  return value.toFixed(2);
}

export function buildInvoice(bill: Bill, customer: Customer, meta: InvoiceMeta): string {
  const lines = bill.lines
    .map((line, i) => {
      const net = line.lineCents / (1 + line.vatRate) / 100;
      const unitNet = line.unitCents / (1 + line.vatRate) / 100;
      return `  <cac:InvoiceLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">${line.qty}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">${eur(net)}</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>${esc(line.name)}</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>${line.vatRate}</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="EUR">${eur(unitNet)}</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>`;
    })
    .join("\n");

  const subtotals = bill.vat
    .map(
      (v) => `    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">${eur(v.baseCents / 100)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">${eur(v.vatCents / 100)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>${v.rate * 100}</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>`,
    )
    .join("\n");

  const netTotal = bill.vat.reduce((sum, v) => sum + v.baseCents, 0) / 100;
  const vatTotal = bill.vat.reduce((sum, v) => sum + v.vatCents, 0) / 100;

  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>${esc(meta.id)}</cbc:ID>
  <cbc:IssueDate>${meta.issueDate}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cbc:EndpointID schemeID="0208">${SELLER.enterpriseNumber}</cbc:EndpointID>
      <cac:PostalAddress>
        <cbc:StreetName>${esc(SELLER.street)}</cbc:StreetName>
        <cbc:CityName>${esc(SELLER.city)}</cbc:CityName>
        <cbc:PostalZone>${SELLER.postalCode}</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>${SELLER.countryCode}</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${SELLER.vatNumber}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${esc(SELLER.name)}</cbc:RegistrationName>
        <cbc:CompanyID>${SELLER.enterpriseNumber}</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cbc:EndpointID>${customer.enterpriseNumber}</cbc:EndpointID>
      <cac:PostalAddress>
        <cbc:StreetName>${esc(customer.street)}</cbc:StreetName>
        <cbc:CityName>${esc(customer.city)}</cbc:CityName>
        <cbc:PostalZone>${customer.postalCode}</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>${customer.countryCode}</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${customer.vatNumber}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${esc(customer.name)}</cbc:RegistrationName>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:PaymentTerms>
    <cbc:Note>Payment within 30 days</cbc:Note>
  </cac:PaymentTerms>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">${eur(vatTotal)}</cbc:TaxAmount>
${subtotals}
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">${eur(netTotal)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">${eur(netTotal)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">${eur(bill.totalCents / 100)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">${eur(bill.totalCents / 100)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
${lines}
</Invoice>
`;
}
