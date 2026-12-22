import { createHmac, timingSafeEqual } from "node:crypto";

/** True when the signature was made from this exact body with your secret key. */
export function isValid(rawBody, signature, secretKey) {
  if (typeof secretKey !== "string" || secretKey === "") {
    throw new TypeError("the Paystack secret key is missing");
  }
  if (typeof rawBody !== "string" && !(rawBody instanceof Uint8Array)) {
    throw new TypeError("pass the raw request body, before it is parsed as JSON");
  }
  if (typeof signature !== "string" || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

/** Checks the signature and returns the event. Throws an error with `status` when it is not genuine. */
export function readEvent(rawBody, signature, secretKey) {
  if (!isValid(rawBody, signature, secretKey)) throw failure(401, "the Paystack signature does not match");
  const text = typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody);
  let event;
  try {
    event = JSON.parse(text);
  } catch {
    throw failure(400, "the webhook body is not JSON");
  }
  if (typeof event?.event !== "string") throw failure(400, "the webhook body has no event name");
  return event;
}

/** A name that stays the same when Paystack sends an event again. Save it with a unique index. */
export function eventKey(event) {
  const id = event?.data?.id ?? event?.data?.reference ?? event?.data?.transfer_code ?? event?.data?.subscription_code;
  if (typeof event?.event !== "string" || id === undefined || id === null) return null;
  return `${event.event}:${id}`;
}

function failure(status, message) {
  return Object.assign(new Error(message), { name: "PaystackWebhookError", status });
}
