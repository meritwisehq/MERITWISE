import Razorpay from "razorpay";

/**
 * Server-only official Razorpay SDK client helper.
 * NEVER import this file into any Client Component.
 */
export function getRazorpayPublicKeyId(): string {
  return (
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    process.env.RAZORPAY_KEY_ID?.trim() ||
    ""
  );
}

export function isRazorpayConfigured(): boolean {
  const keyId = getRazorpayPublicKeyId();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  return Boolean(keyId && keySecret);
}

export function createRazorpayClient(): { client: Razorpay; keyId: string } | null {
  if (typeof window !== "undefined") {
    throw new Error("SECURITY: createRazorpayClient must never execute in the browser.");
  }
  const keyId = getRazorpayPublicKeyId();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  if (!keyId || !keySecret) return null;

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
  };
}
