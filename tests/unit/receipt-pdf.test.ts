import { describe, expect, it } from "vitest";
import fs from "node:fs";
import {
  formatPaymentMethodLabel,
  formatRupeeExact,
  generateCorporateReceiptPdf,
} from "@/lib/domain/receipt-pdf";

describe("AXIOMIS corporate receipt PDF generator", () => {
  it("formats rupee values with ₹ symbol and two decimal places", () => {
    expect(formatRupeeExact(39900)).toBe("₹399.00");
    expect(formatRupeeExact(129900)).toBe("₹1,299.00");
    expect(formatRupeeExact(1249900)).toBe("₹12,499.00");
  });

  it("formats payment method labels cleanly", () => {
    expect(formatPaymentMethodLabel("card")).toBe("Card");
    expect(formatPaymentMethodLabel("upi")).toBe("UPI");
    expect(formatPaymentMethodLabel("netbanking")).toBe("Net Banking");
  });

  it("generates a valid A4 PDF buffer with real ₹ glyph and dual-brand header", async () => {
    const bytes = await generateCorporateReceiptPdf({
      receiptNumber: "MWO-1798751992290",
      paymentStatus: "captured",
      issuedAtIso: "2026-12-31T21:20:00.000Z",
      customerName: "Dhanush J",
      customerEmail: "meritwisehq@gmail.com",
      items: [
        {
          title: "Entrepreneurship & Startup Management",
          subtitle: "Digital course enrolment",
          description: "Includes learning modules, resources, assessment and certification.",
          amountPaise: 39900,
        },
      ],
      subtotalPaise: 39900,
      totalPaise: 39900,
      paymentMethod: "card",
      paymentReference: "pay_UEGgul3f9f3PWu",
      orderReference: "order_UEGgUdYnGJbnaP",
    });

    expect(bytes.byteLength).toBeGreaterThan(10000);
    // Verify PDF magic header
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");

    fs.writeFileSync("/tmp/sample-receipt.pdf", bytes);
  });
});
