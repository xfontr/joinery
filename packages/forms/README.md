# 📦 @joinery/forms

A site's public forms as a Nuxt layer: a Turnstile challenge, a honeypot, a form's request state,
server checks that end in a Resend email, and a whole contact endpoint.

```ts
// an app's nuxt.config.ts, or one of its layers
export default defineNuxtConfig({
    extends: ["@joinery/forms"],
    runtimeConfig: { mail: { from: "web@example.com", to: "hola@example.com" } },
});
```

## What it adds

| Where | Name | What it does |
| --- | --- | --- |
| Component | `FormChallenge` | Mounts Turnstile on the form's first focus and hands its slot a `challenge` that waits for a single-use token |
| Component | `FormHoneypot` | A field people never see; the form sends whatever a bot types into it |
| Component | `FormSuccessPanel` | Replaces a sent form and takes focus to its heading |
| Component | `FormReplyNotice` | Says replies are slower than usual while `/api/replies` names a day |
| Composable | `useFormPost` | One form's request: idle, submitting, success, invalid (a `422`'s field issues) or error |
| Composable | `useFormSubmission` | Sends a form's fields with its honeypot through the challenge and puts the server's issues on the fields |
| Composable | `useErrorSummary` | Turns a form's errors into rows an error summary links to |
| Composable | `useContact` | `useFormPost` for `/api/contact` |
| Composable | `useReplyPace` | The last slow-reply day from `/api/replies`. [`__mocks__`](./app/composables/__mocks__) holds a slow one for Storybook's `sb.mock` |
| Schema | `contactSchema` | Name, a way to reach the sender, a message and consent, shaped by the site's settings |
| Server util | `assertForm` | Parses a body with a Valibot schema or throws `422` with one issue per field |
| Server util | `assertChallenge` | Throws `403` unless Cloudflare accepts the token, `502` when it can't answer |
| Server util | `sendMail` | One plain-text email through Resend, from the site's sender; `502` when Resend fails |
| Route | `POST /api/contact` | Honeypot, challenge, `contactSchema`, then one email to `mail.to` with consent recorded |
| Route | `GET /api/replies` | `{ slowUntil }` while `forms.slowRepliesUntil` hasn't passed in Madrid |

Typed imports for what an app's own code names: `@joinery/forms/composables/<name>`,
`/types/<name>`, `/schemas/<name>`, `/server/<name>`, `/shared/<name>` and `/components/<name>.vue`.
`@joinery/forms/testing` has the Turnstile stand-in, the fake endpoint and the refusal a form's
spec needs.

## Configuration

| Runtime config | Env var | Set by |
| --- | --- | --- |
| `mail.from`, `mail.to` | `NUXT_MAIL_FROM`, `NUXT_MAIL_TO` | The app, as literals |
| `mail.apiKey` | `NUXT_MAIL_API_KEY` | The environment |
| `turnstile.secretKey` | `NUXT_TURNSTILE_SECRET_KEY` | The environment |
| `public.turnstile.siteKey` | `NUXT_PUBLIC_TURNSTILE_SITE_KEY` | The environment |
| `forms.slowRepliesUntil` | `NUXT_FORMS_SLOW_REPLIES_UNTIL` | Optional, `YYYY-MM-DD` |
| `public.forms.contact.acceptsPhone` | — | The app; `false` by default, so only an email reaches the sender |
| `public.forms.contact.requiresMessage` | — | The app; `true` by default |

The app lists the ones its build must check under `joinery.env`, since where the secrets live
differs: a Netlify build sees them, a Cloudflare Pages build doesn't.

Set them in the app layer that extends the package: it outranks the package, and the app's other
layers don't. `forms.successPanel.{root,icon,heading,body}` in the app's root `app/app.config.ts`
restyles the success panel, whose defaults use Nuxt UI's colour roles.

## What it leaves to the app

Every string, each form's markup, and every endpoint other than contact.
