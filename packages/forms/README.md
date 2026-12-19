# 📦 @joinery/forms

A site's public forms as a Nuxt layer: a Turnstile challenge, a honeypot, a form's request state,
the fields every form validates, and server checks that end in a Resend email.

```ts
// an app's nuxt.config.ts, or one of its layers
export default defineNuxtConfig({
    extends: ["@joinery/forms"],
    runtimeConfig: { mail: { from: "web@example.com" } },
});
```

## What it adds

| Where | Name | What it does |
| --- | --- | --- |
| Component | `FormChallenge` | Mounts Turnstile on the form's first focus and hands its slot a `challenge` that waits for a single-use token |
| Component | `FormHoneypot` | A field people never see; the form sends whatever a bot types into it |
| Component | `FormReplyNotice` | Says replies are slower than usual while `/api/replies` names a day |
| Composable | `useFormPost` | One form's request: idle, submitting, success, invalid (a `422`'s field issues) or error |
| Composable | `useFormSubmission` | Sends a form's fields with its honeypot through the challenge and puts the server's issues on the fields |
| Composable | `useErrorSummary` | Turns a form's errors into rows an error summary links to |
| Composable | `useReplyPace` | The last slow-reply day from `/api/replies`. [`__mocks__`](./app/composables/__mocks__) holds a slow one for Storybook's `sb.mock` |
| Schema | `requiredText`, `email`, `consent` | The Valibot fields every form repeats, worded through the form's own `message(issue)` |
| Server util | `readForm` | A JSON or multipart form's fields (a file stays a `File`, `"true"`/`"false"` turn back into booleans): `undefined` for a filled honeypot, else the challenge and then `assertForm` |
| Server util | `assertForm` | Parses a body with a Valibot schema or throws `422` with one issue per field |
| Server util | `assertChallenge` | Throws `403` unless Cloudflare accepts the token, `502` when it can't answer |
| Server util | `sendMail` | One plain-text email through Resend, from the site's sender; `502` when Resend fails |
| Route | `GET /api/replies` | `{ slowUntil }` while `forms.slowRepliesUntil` hasn't passed in Madrid |

Typed imports for what an app's own code names: `@joinery/forms/composables/<name>`,
`/types/<name>`, `/schemas/fields`, `/server/<name>`, `/shared/<name>` and `/components/<name>.vue`.
`@joinery/forms/testing` has the Turnstile stand-in, the fake endpoint and the refusal a form's
spec needs.

## Configuration

| Runtime config | Env var | Set by |
| --- | --- | --- |
| `mail.from` | `NUXT_MAIL_FROM` | The app, as a literal |
| `mail.apiKey` | `NUXT_MAIL_API_KEY` | The environment |
| `turnstile.secretKey` | `NUXT_TURNSTILE_SECRET_KEY` | The environment |
| `public.turnstile.siteKey` | `NUXT_PUBLIC_TURNSTILE_SITE_KEY` | The environment |
| `forms.slowRepliesUntil` | `NUXT_FORMS_SLOW_REPLIES_UNTIL` | Optional, `YYYY-MM-DD` |

The app lists the ones its build must check under `joinery.env`, since where the secrets live
differs: a Netlify build sees them, a Cloudflare Pages build doesn't.

## What it leaves to the app

Every string, each form's markup and schema, the success panel, and every endpoint.
