import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { eventKey, isValid, readEvent } from "./index.js";

const KEY = "not-a-real-key";
const sign = (body, key = KEY) => createHmac("sha512", key).update(body).digest("hex");
const body = JSON.stringify({ event: "charge.success", data: { id: 42, amount: 150050, name: "Adaeze ₦" } });

test("a genuine event is read", () => {
  assert.equal(isValid(body, sign(body), KEY), true);
  assert.equal(isValid(Buffer.from(body), sign(body), KEY), true);
  assert.equal(readEvent(Buffer.from(body), sign(body), KEY).data.name, "Adaeze ₦");
});

test("anything changed is refused", () => {
  const changed = body.replace("150050", "950050");
  assert.equal(isValid(changed, sign(body), KEY), false);
  assert.equal(isValid(body, sign(body, "another"), KEY), false);
  for (const bad of [undefined, null, "", "abc", "z".repeat(128), [sign(body)]]) assert.equal(isValid(body, bad, KEY), false);
  assert.throws(() => readEvent(changed, sign(body), KEY), { name: "PaystackWebhookError", status: 401 });
});

test("setup mistakes are loud", () => {
  assert.throws(() => isValid(body, sign(body), undefined), /secret key is missing/);
  assert.throws(() => isValid(JSON.parse(body), sign(body), KEY), /raw request body/);
});

test("signed text that is not an event", () => {
  for (const text of ["oops", "null", "{}"]) assert.throws(() => readEvent(text, sign(text), KEY), { status: 400 });
});

test("repeats share a key", () => {
  assert.equal(eventKey(JSON.parse(body)), "charge.success:42");
  assert.equal(eventKey({ event: "x", data: { reference: "r1" } }), "x:r1");
  assert.equal(eventKey({ event: "x", data: {} }), null);
});
