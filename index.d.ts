export interface PaystackEvent<Data = Record<string, any>> {
  event: string;
  data: Data;
}
/** True when the signature was made from this exact body with your secret key. */
export function isValid(rawBody: string | Uint8Array, signature: string | null | undefined, secretKey: string): boolean;
/** Checks the signature and returns the event. Throws an error with `status` when it is not genuine. */
export function readEvent<Data = Record<string, any>>(
  rawBody: string | Uint8Array,
  signature: string | null | undefined,
  secretKey: string,
): PaystackEvent<Data>;
/** A name that stays the same when Paystack sends an event again. */
export function eventKey(event: PaystackEvent): string | null;
