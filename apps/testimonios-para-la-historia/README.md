# 📰 @joinery/testimonios-para-la-historia

Raw HTML, CSS and JS mock-ups for the redesign of
[testimoniosparalahistoria.com](https://www.testimoniosparalahistoria.com), planned in
[#560](https://github.com/xfontr/joinery/issues/560). There is no build, framework or test here:
each page opens straight from disk.

## Directions

| Page | Direction |
| --- | --- |
| [`designs/a.html`](./designs/a.html) | Muro: a light page that opens on a live wall of 300 faces with a paper card over it |
| [`designs/b.html`](./designs/b.html) | Revista: a sepia wall under a large serif headline, then an editor's letter |
| [`designs/c.html`](./designs/c.html) | Nocturna: the whole site at night, columns of faces drifting behind the headline |
| [`designs/d.html`](./designs/d.html) | Rostros: B with about 50 recognisable people, large, named and static, around the headline |

[`designs/index.html`](./designs/index.html) links all four.

## Content

The portraits, covers, quotes and contact details are copied from the live site, and the images
are compressed copies. Job titles that the live site leaves out were filled in by hand in
`designs/stars.js` and `designs/data.js` and still need checking against the source.

The reference sites behind these directions are in [`docs/benchmarks/`](../../docs/benchmarks/),
under `used-for: [testimonios-para-la-historia]`.
