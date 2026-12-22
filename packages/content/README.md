# 📦 @joinery/content

CMS client for entries, taxonomies and image galleries, with an optional cached Nuxt module.

| Import | Contains | Depends on |
| --- | --- | --- |
| `@joinery/content` | Domain, ports, adapters, vendor registry, cache key | `ofetch`, `ohash`, `entities` |
| `@joinery/content/nuxt` | The Nuxt module — see [`src/nuxt/README.md`](./src/nuxt/README.md) | `@nuxt/kit`, `h3`, `nitropack` |
| `@joinery/content/testing` | Seeded fakes and MSW handlers per vendor — see [`src/testing/README.md`](./src/testing/README.md) | `msw`, `@faker-js/faker` |

The second and third entries' dependencies are optional peers, so a plain consumer of the core
installs none of them.

## Structure

```
src/core/domain/      Entry, Term, Gallery, Page, errors, vendor config — imports nothing
src/core/ports/       HttpClient and ContentProvider
src/core/adapters/    OfetchHttpClient, and one folder per vendor under providers/ (ImageKit has a README)
src/core/registry.ts  vendor name → provider, and the config type
src/core/contentKey.ts  the cache key
src/nuxt/             the Nuxt module
src/testing/          fakes for consumers' specs and e2e
```

Nothing under `core/` may import Nuxt or Nitro; lint enforces it.

## The domain

The types are in [`core/domain/`](./src/core/domain).

| Family | Resources | Read with |
| --- | --- | --- |
| Entries | `posts`, `pages` | `listEntries`, `getEntry` |
| Terms | `categories`, `tags` | `listTerms`, `getTerm` |
| Galleries | `galleries` | `getGallery` |

- A site's own post types and taxonomies join the two families by augmenting `CustomResources`
  (`declare module "@joinery/content" { interface CustomResources { entrevista: "entry"; volumen: "term" } }`);
  WordPress reads each at `/wp-json/wp/v2/<name>`. An embedded term of a custom taxonomy keeps its
  taxonomy as its resource; WordPress's own (`wp_*`, `post_format`, `nav_menu`) are dropped. Only a
  built-in taxonomy can filter a list.
- `body` and `excerpt` are HTML (`{ format: "html", value }`). **Every other string is plain text**,
  already decoded.
- `seo` comes from Yoast, `avatar` from Simple Local Avatars, `fields` from ACF — each unset when the
  plugin isn't installed. `fields` is unvalidated.
- `Photo.alt` is keyed by locale and empty when the vendor holds none; the app supplies the default.
- `photos` and `albums` arrive in display order, and every photo carries its stored `width` and
  `height`.
- Ids are always strings.
- `MAX_PAGE`, `MAX_PER_PAGE` and `MAX_SEARCH_LENGTH` bound any query forwarded from a request, so the
  cache key space stays finite.

## Vendors

A vendor is one entry in [`core/registry.ts`](./src/core/registry.ts), which drives both the runtime
lookup and the config type. `baseURL` holds whatever picks the document; `options` holds credentials
only, and is required when the provider declares it, forbidden when it doesn't:

```ts
{ name: "wordpress", baseURL }                       // options not allowed
{ name: "imagekit", baseURL: "https://api.imagekit.io/v1", options: { privateKey } }
```

| Vendor | Serves | Notes |
| --- | --- | --- |
| `wordpress` | Entries, terms | Yoast, Simple Local Avatars and ACF read when installed |
| `imagekit` | Galleries | Below |

Adding a vendor (the `content-new-vendor` skill walks it):

1. Write `core/adapters/providers/<name>/<Name>Provider.ts` extending `ContentProvider` (or
   `ContentProvider<YourOptions>`) and implementing the reader ports for what the vendor holds, and
   only those. Directory, file, class and registry key share the name.
2. Put the wire contract (paths, limits, response types) in `<Name>Api.ts` and the mapping to the
   domain in `<Name>Mappers.ts`, as [`wordpress/`](./src/core/adapters/providers/wordpress) and
   [`imagekit/`](./src/core/adapters/providers/imagekit) do.
3. If it takes `options`, override `configProblems()` — see [validation](#validation).
4. Add one line to `providers`.

The import is lazy, so a deployment ships only the vendor it configured.

## The ports

[`ContentProvider`](./src/core/ports/ContentProvider.ts) has a default for every read.

| Vendor | `resources` | Overrides |
| --- | --- | --- |
| `WordpressProvider` | posts, pages, categories, tags | the entry and term reads |
| `ImageKitProvider` | galleries | `getGallery` |

- A read a vendor doesn't override rejects with an `UndefinedResourceError` (404) naming the
  vendor's `resources`, before any request, so callers just call it.
- A vendor overrides the read for every resource it lists; the registry spec fails one that
  doesn't.
- A provider knows its vendor's URLs but does no I/O itself; the consumer injects the client.
- `url` is relative to the client's `baseURL`. `HttpResponse` exposes headers, since vendors
  paginate there.
- Every failed request becomes an `UpstreamError`, including a `200` that isn't JSON (a bot filter's
  HTML challenge page).

## Validation

A provider can't exist misconfigured: `baseURL` and `configProblems()` are checked in the
constructor, and every problem comes back at once in one `MisconfiguredVendorError` (a `500`).

## Framework-agnostic use

```ts
const http = new OfetchHttpClient(ofetch.create({ baseURL }));
const provider = await createProvider({ name: "wordpress", baseURL }, http);   // a WordpressProvider
const page = await provider.listEntries("posts", { perPage: 6 });
```

The core doesn't cache. It provides `contentKey(vendor, resource, query)`, the identity of an
upstream document: the vendor config minus `options` (credentials aren't identity), plus the sorted
query, hashed to word characters only because Nitro's storage splits keys on `/`, `:` and `?`.

## Errors

All extend `ContentError` and carry their own `statusCode`. `statusMessage` never includes the
vendor's URL; the real failure is on `cause`, and logging it is the app's job.

| Error | Status | Raised when |
| --- | --- | --- |
| `MalformedQueryError` | 400 | A query parameter is unparseable or out of range |
| `UndefinedResourceError` | 404 | The resource or taxonomy doesn't exist |
| `NotFoundError` | 404 | Nothing under that slug |
| `PageNotFoundError` | 404 | A page past the last one |
| `UpstreamError` | 400 / 404 / 502 | The vendor failed. Only 400 and 404 are relayed; an upstream 401/403 means our credentials are wrong, so it's a 502 |
| `ContentUnavailableError` | 502 | Any other read failure, including a mapping bug |
| `UndefinedVendorError` | 500 | Config names an unregistered vendor |
| `MisconfiguredVendorError` | 500 | The vendor's config can't work; `problems` lists why |

## Known gaps

| Gap | Note |
| --- | --- |
| No timeout | A slow vendor holds an SSR request open. A failed `GET` is retried three times, a second longer each time |
| Lists fetch every body | ~53 KB per post when a listing needs only `wordCount` |
| No sanitising of `body` | Fine while the CMS is first-party |
| No list filter by a custom taxonomy | `query.ts` bounds the term's resource against the built-ins; a custom one needs a runtime list of the app's names |
| No locale axis | Adding one later must touch the query, the cache key and the Nuxt reader together |
| Vendor plumbing duplicated with `@joinery/i18n` | Deliberate until a third consumer ([D2](../../docs/audits/2026-10-21-monorepo.md)) |
