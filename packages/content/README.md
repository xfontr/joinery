# 📦 @joinery/content

CMS client for entries, taxonomies and image galleries, with an optional cached Nuxt module.

| Import | Contains | Depends on |
| --- | --- | --- |
| `@joinery/content` | Domain, ports, adapters, vendor registry, cache key | `ofetch`, `ohash`, `entities` |
| `@joinery/content/nuxt` | The Nuxt module — see [`src/nuxt/README.md`](./src/nuxt/README.md) | `@nuxt/kit`, `h3`, `nitropack` |
| `@joinery/content/testing` | Seeded fakes and MSW handlers per vendor — see [🧪 Fake vendors](#fake-vendors) | `msw`, `@faker-js/faker` |

The second and third entries' dependencies are optional peers, so a plain consumer of the core
installs none of them.

## Structure

```
src/core/domain/      Entry, Term, Gallery, Page, errors, vendor config — imports nothing
src/core/ports/       HttpClient, ContentProvider, and the Entry/Term/Gallery reader ports
src/core/adapters/    OfetchHttpClient, and one folder per vendor under providers/
src/core/registry.ts  vendor name → provider, and the config type
src/core/readers.ts   which resources a provider holds, and readerOf
src/core/contentKey.ts  the cache key
src/nuxt/             the Nuxt module
src/testing/          fakes for consumers' specs and e2e
```

Nothing under `core/` may import Nuxt or Nitro; lint enforces it.

## The domain

```ts
interface Entry  { id, slug, title, excerpt?, body, wordCount?, publishedAt?, updatedAt?, image?, terms, authors, seo?, fields? }
interface Term   { id, resource, slug, name, description?, seo? }
interface Author { id, slug, name, bio?, avatar? }
interface Page<T> { items, page, perPage, total, totalPages }
interface Gallery { slug, photos, albums }
interface Album  { id, slug, title, photos }
interface Photo  { id, url, alt, width, height, featured }
```

| Family | Resources | Read with |
| --- | --- | --- |
| Entries | `posts`, `pages` | `listEntries`, `getEntry` |
| Terms | `categories`, `tags` | `listTerms`, `getTerm` |
| Galleries | `galleries` | `getGallery` |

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

```ts
interface HttpClient {
    get<T>(url: string, options?: RequestOptions): Promise<HttpResponse<T>>
}

abstract class ContentProvider<T extends object = object> {   // config and transport, no reads
    readonly baseURL: string
    readonly options: T
    protected configProblems(): string[]
}

interface EntryReader   { listEntries(resource, query?); getEntry(resource, slug) }
interface TermReader    { listTerms(resource, query?);   getTerm(resource, slug) }
interface GalleryReader { getGallery(slug) }
```

| Vendor | Implements |
| --- | --- |
| `WordpressProvider` | `EntryReader`, `TermReader` |
| `ImageKitProvider` | `GalleryReader` |

- A provider implements only the readers its vendor can serve, so nothing holds a method that only
  throws.
- `createProvider` is typed by the config's `name`: a literal config gets that vendor's readers.
  Code holding the `VendorConfig` union asks with `readerOf(provider, isEntryReader, "posts")`,
  which answers an `UndefinedResourceError` (404) naming what the vendor does hold.
  `useContent` does this on every read.
- A provider knows its vendor's URLs but does no I/O itself; the consumer injects the client.
- `url` is relative to the client's `baseURL`. `HttpResponse` exposes headers, since vendors
  paginate there.
- Every failed request becomes an `UpstreamError`, including a `200` that isn't JSON (a bot filter's
  HTML challenge page).

## ImageKit

A top-level folder is a gallery: its files are the photos and its subfolders the albums. The model
and its real counts are in [`0046`](../../docs/decisions/0046-alba-tomico-discovery.md#imagekit-content-model).

| ImageKit | Domain |
| --- | --- |
| The integer before a name's first hyphen | The order. Unnumbered names come first, ties keep ImageKit's order, `00` is 0 |
| Folder name without that number, hyphens as spaces | `Album.title`; the slug lower-cases it, spaces as hyphens |
| Tag `front` | `featured` |
| `customMetadata.<locale>` | `alt[<locale>]` |
| The file's `width` and `height` | The same, so nothing probes them in the browser |

- The private key is the only credential and the only option. It can change the whole account, so
  it stays on the server.
- A gallery is `1 + albums` listing requests, plus one to the root to tell a missing folder from an
  empty one.

## Validation

A provider validates its config in its constructor, so it can't exist misconfigured. `baseURL` must
be an absolute URL; `configProblems()` checks the vendor's `options`. All problems are reported at
once in one `MisconfiguredVendorError` (a `500`).

`configProblems()` runs from the base constructor, so an override may only read `options` — a
subclass's own fields aren't initialised yet.

## Framework-agnostic use

```ts
const http = new OfetchHttpClient(ofetch.create({ baseURL }));
const provider = await createProvider({ name: "wordpress", baseURL }, http);   // a WordpressProvider
const page = await provider.listEntries("posts", { perPage: 6 });
```

The core doesn't cache. It provides `contentKey(vendor, resource, query)`, the identity of an
upstream document: the vendor config minus `options` (credentials aren't identity), plus the sorted
query, hashed to word characters only because Nitro's storage splits keys on `/`, `:` and `?`.

## Fake vendors

```ts
import { fakeEntry, fakeTerm, wordpressHandlers } from "@joinery/content/testing";

const entry = fakeEntry({ terms: [fakeTerm({ slug: "derecho-penal" })] });
setupServer(...wordpressHandlers(baseURL, { posts: [entry] })).listen();
```

| Export | Gives |
| --- | --- |
| `wordpressHandlers(baseURL, content)` | MSW handlers for `/wp-json/wp/v2/:resource`: slug, term, search and paging filters, WordPress's headers and error codes |
| `imagekitHandlers(baseURL, galleries)` | MSW handlers for ImageKit's `/files`: folders, paging, the 401 without a key and the empty list for a missing folder |
| `fakeEntry`, `fakeTerm`, `fakeAuthor`, `fakeAsset` | Domain values; pass only the fields a spec asserts on |
| `fakeGallery`, `fakeAlbum`, `fakePhoto` | The same for galleries. An album's slug follows its title, as the provider derives it |
| `faker` | The seeded Spanish `faker` instance, for any other value |

The faker is seeded, so values are stable — but adding a call shifts every value after it. Use the
exported `faker`, not your own import. [`wordpress.spec.ts`](./src/testing/wordpress.spec.ts) and
[`imagekit.spec.ts`](./src/testing/imagekit.spec.ts) run the real provider against the handlers so
the fake can't drift.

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
| No timeout or retry | A slow vendor holds an SSR request open. ofetch supports both |
| Lists fetch every body | ~53 KB per post when a listing needs only `wordCount` |
| No sanitising of `body` | Fine while the CMS is first-party |
| No locale axis | Adding one later must touch the query, the cache key and the Nuxt reader together |
| Vendor plumbing duplicated with `@joinery/i18n` | Deliberate until a third consumer ([D2](../../docs/audits/2026-10-21-monorepo.md)) |
