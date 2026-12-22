# paystack-verify

**Checks that a webhook really came from Paystack, and keeps repeats from being handled twice.**

[![CI](https://github.com/Ibeneme/paystack-verify/actions/workflows/ci.yml/badge.svg)](https://github.com/Ibeneme/paystack-verify/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

```js
import express from "express";
import { readEvent, eventKey } from "paystack-verify";

app.post("/paystack", express.raw({ type: "application/json" }), async (req, res) => {
  let event;
  try {
    event = readEvent(req.body, req.get("x-paystack-signature"), process.env.PAYSTACK_SECRET_KEY);
  } catch (error) {
    return res.sendStatus(error.status ?? 500);
  }
  // Save eventKey(event) with a unique index, and skip the event when it is already there.
  res.sendStatus(200);
});
```

Your webhook address is public, so anyone can post a fake "payment successful" to it. Paystack signs each event with your secret key, and this checks the signature before you trust the event.

## Next.js

```js
export async function POST(request) {
  const body = await request.text();
  const event = readEvent(body, request.headers.get("x-paystack-signature"), process.env.PAYSTACK_SECRET_KEY);
  // ...
  return new Response(null, { status: 200 });
}
```

## Common mistakes

- **Parsing the body first.** The signature covers the exact text that was sent, so `express.json()` must not run before this route. Passing a parsed object throws an error that says so.
- **Handling an event twice.** Paystack sends an event again when your server is slow or fails. `eventKey(event)` gives each one a stable name such as `charge.success:42`.
- **Trusting the amount.** Compare `event.data.amount`, which is in kobo, with what the order should cost.

This is an independent project. It is not made or endorsed by Paystack.

## Install

```sh
npm install github:Ibeneme/paystack-verify
```

No dependencies. TypeScript types are included. Needs Node.js 20 or newer.

## Contributing

Bug reports and pull requests are welcome. Please run `npm test` first.

## License

[MIT](LICENSE)
