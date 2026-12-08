# 🖼 ImageKit provider

How [`ImageKitProvider`](./ImageKitProvider.ts) maps an ImageKit media library onto the
[`@joinery/content`](../../../../../README.md) domain.

A top-level folder is a gallery: its files are the photos and its subfolders the albums. The model
and its real counts are in [`0046`](../../../../../../../docs/decisions/0046-alba-tomico-discovery.md#imagekit-content-model).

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
