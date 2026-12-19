import { describe, expect, it } from "vitest";
import { eachElement, parseFragment, textContent } from "#layers/articles/server/utils/hast";
import { linkLawArticles } from "./lawLinks";

const BOE = "https://www.boe.es/buscar/act.php?id=";

const linksIn = (html: string): [string, unknown][] => {
    const tree = parseFragment(html);
    const links: [string, unknown][] = [];

    linkLawArticles(tree);
    eachElement(tree, (element) => {
        if (element.tagName === "a") links.push([textContent(element), element.properties.href]);
    });

    return links;
};

describe("linkLawArticles", () => {
    it.each([
        ["artículo 1902 del Código Civil", "BOE-A-1889-4763#art1902"],
        ["art. 1.902 CC", "BOE-A-1889-4763#art1902"],
        ["artículo 24.2 de la Constitución Española", "BOE-A-1978-31229#a24"],
        ["art. 9.3 CE", "BOE-A-1978-31229#a9"],
        ["artículo 87.3 de nuestra Constitución", "BOE-A-1978-31229#a87"],
        ["art. 31 bis del Código Penal", "BOE-A-1995-25444#a31bis"],
        ["artículo 22 de la LO 10/1995", "BOE-A-1995-25444#a22"],
        ["artículo 217 de la Ley de Enjuiciamiento Civil", "BOE-A-2000-323#a217"],
        ["art. 326 LEC", "BOE-A-2000-323#a326"],
        ["art. 849 LECrim", "BOE-A-1882-6036#a849"],
        ["artículo 45 de la Ley Orgánica 3/2007", "BOE-A-2007-6115#a45"],
    ])("sends «%s» to its own article, not a neighbour's", (citation, target) => {
        expect(linksIn(`<p>Según el ${citation}, procede.</p>`)).toEqual([
            [citation, `${BOE}${target}`],
        ]);
    });

    it("follows BOE's own anchor where it breaks the pattern", () => {
        expect(linksIn("<p>El art. 142 bis CP.</p>")).toEqual([
            ["art. 142 bis CP", `${BOE}BOE-A-1995-25444#a1-2`],
        ]);
    });

    it("opens an organic law at the top when its anchors don't follow the number", () => {
        expect(linksIn("<p>El artículo 3 de la Ley Orgánica 10/22.</p>")).toEqual([
            ["artículo 3 de la Ley Orgánica 10/22", `${BOE}BOE-A-2022-14630`],
        ]);
    });

    it("links each article of a list, so none hides behind the first", () => {
        expect(linksIn("<p>Los arts. 14, 15 y 24.2 CE.</p>")).toEqual([
            ["14", `${BOE}BOE-A-1978-31229#a14`],
            ["15", `${BOE}BOE-A-1978-31229#a15`],
            ["24.2", `${BOE}BOE-A-1978-31229#a24`],
        ]);
    });

    it.each([
        ["no law named", "El artículo 5 establece el plazo."],
        ["a law it doesn't know", "El artículo 10 de la Ley 39/2015."],
        ["another organic law with the same digits", "El artículo 3 de la LO 10/2021."],
        ["an article the law doesn't have", "El artículo 900 de la Constitución."],
        ["a repealed wording", "El antiguo artículo 86 del CC."],
        ["Argentina's civil code", "El art. 765 del Código Civil y Comercial."],
        ["Argentina's civil code, abbreviated", "El art. 765 C.C. y C.N."],
        ["Argentina's constitution", "El art. 18 de la Constitución Nacional."],
        ["Colombia's constitution", "El artículo 29 de la Constitución Política."],
        ["Italy's procedure code", "El artículo 816 C.P.C. fija la sede."],
        ["Catalonia's civil code", "El artículo 211 del Código Civil de Cataluña."],
        ["a longer abbreviation", "El artículo 6 CEDH."],
    ])("leaves %s as text rather than link the wrong law", (_, text) => {
        expect(linksIn(`<p>${text}</p>`)).toEqual([]);
    });

    it("links nothing in a post about another country's law, where a bare name means theirs", () => {
        expect(
            linksIn(
                "<p>El derecho argentino y la doctrina argentina.</p><p>En Argentina, el art. 54 C.P. y el artículo 11 de la Constitución.</p>",
            ),
        ).toEqual([]);
    });

    it("still links a Spanish article that mentions another country in passing", () => {
        expect(linksIn("<p>Como en Italia o México, el art. 15 CE.</p>")).toHaveLength(1);
    });

    it("leaves headings and the author's own links as written", () => {
        expect(
            linksIn('<h2>El artículo 15 CE</h2><p><a href="/propio/">artículo 15 CE</a></p>'),
        ).toEqual([["artículo 15 CE", "/propio/"]]);
    });
});
