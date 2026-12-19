export interface Law {
    boeId: string;
    title: string;
    /** Every way a text names the law, as a regex source. */
    names: string;
    lastArticle?: number;
    /** What precedes the number in BOE's anchors. Unset, they don't follow the number. */
    anchorPrefix?: string;
    /** BOE's anchors that break the pattern, by article. */
    anchors?: Record<string, string>;
}

const organicLaw = (number: string, year: number): string =>
    String.raw`(?:[Ll]ey\s[Oo]rgánica|L\.?\s?O\.?)\s${number}/(?:${year}|${String(year).slice(2)})(?!\d)`;

export const LAWS: Law[] = [
    {
        boeId: "BOE-A-1978-31229",
        title: "Constitución Española",
        names: String.raw`[Cc]onstitución(?:\s[Ee]spañola)?|C\.\s?E\.?|CE`,
        lastArticle: 169,
        anchorPrefix: "a",
    },
    {
        boeId: "BOE-A-1889-4763",
        title: "Código Civil",
        names: String.raw`[Cc]ódigo\s[Cc]ivil|C\.\s?C\.?|CC`,
        lastArticle: 1976,
        anchorPrefix: "art",
        anchors: { "1": "a1", "172bis": "a172bis", "172ter": "a172ter", "333bis": "a3-3" },
    },
    {
        boeId: "BOE-A-1995-25444",
        title: "Código Penal",
        names: String.raw`[Cc]ódigo\s[Pp]enal|C\.\s?P\.?|CP|${organicLaw("10", 1995)}`,
        lastArticle: 639,
        anchorPrefix: "a",
        anchors: {
            "142bis": "a1-2",
            "143bis": "a1-4",
            "152bis": "a1-3",
            "156quater": "a1-5",
            "156quinquies": "a1-6",
            "172quater": "a1-8",
            "189ter": "a1-7",
            "194bis": "a1-9",
            "285bis": "a2-2",
            "285ter": "a2-3",
            "285quater": "a2-4",
            "288bis": "a2-5",
            "340bis": "a3-4",
            "340ter": "a3-5",
            "340quater": "a3-6",
            "340quinquies": "a3-7",
            "382bis": "a3-2",
            "399ter": "a3-3",
            "432bis": "a4-3",
            "433ter": "a4-4",
            "435bis": "a4-2",
            "438bis": "a4-5",
            "580bis": "a5-2",
        },
    },
    {
        boeId: "BOE-A-2000-323",
        title: "Ley de Enjuiciamiento Civil",
        names: String.raw`[Ll]ey\s(?:1/2000,?\s(?:de\s7\sde\senero,?\s)?)?de\s[Ee]njuiciamiento\s[Cc]ivil|L\.\s?E\.\s?C\.?|LEC`,
        lastArticle: 827,
        anchorPrefix: "a",
        anchors: {
            "7bis": "a7-2",
            "11ter": "a1-3",
            "11quater": "a1-5",
            "15ter": "a1-2",
            "15quater": "a1-4",
            "43bis": "a4-3",
            "129bis": "a1-6",
            "137bis": "a1-7",
            "226": "a2-13",
            "245bis": "a2-15",
            "268bis": "a2-14",
            "438bis": "a4-4",
            "439bis": "a4-5",
            "447bis": "a4-2",
            "655bis": "a6-2",
        },
    },
    {
        boeId: "BOE-A-1882-6036",
        title: "Ley de Enjuiciamiento Criminal",
        names: String.raw`[Ll]ey\sde\s[Ee]njuiciamiento\s[Cc]riminal|L\.?\s?E\.?\s?[Cc]rim\.?|LECRIM`,
        lastArticle: 999,
        anchorPrefix: "a",
        anchors: {
            "1": "co",
            "2": "a2-2",
            "3": "a3-2",
            "4": "a4-4",
            "5": "a5-2",
            "123": "as123",
            "124": "as124",
            "125": "as125",
            "126": "as126",
            "127": "as127",
            "258bis": "a2-3",
            "449bis": "a4-2",
            "449ter": "a4-3",
            "703bis": "a7-2",
            "787bis": "a7-3",
            "787ter": "a7-4",
            "988bis": "a9-2",
        },
    },
    {
        boeId: "BOE-A-2015-11430",
        title: "Estatuto de los Trabajadores",
        names: String.raw`[Ee]statuto\sde\slos\s[Tt]rabajadores|E\.\s?T\.?|ET`,
        lastArticle: 92,
        anchorPrefix: "a",
        anchors: { "20bis": "a2-2", "21bis": "a2-3", "47bis": "a4-2", "48bis": "a4-3" },
    },
    {
        boeId: "BOE-A-1985-12666",
        title: "Ley Orgánica del Poder Judicial",
        names: `LOPJ|${organicLaw("6", 1985)}`,
    },
    {
        boeId: "BOE-A-1979-23709",
        title: "Ley Orgánica del Tribunal Constitucional",
        names: `LOTC|${organicLaw("2", 1979)}`,
    },
    {
        boeId: "BOE-A-1980-21166",
        title: "Ley Orgánica 8/1980",
        names: `LOFCA|${organicLaw("8", 1980)}`,
    },
    { boeId: "BOE-A-1982-11196", title: "Ley Orgánica 1/1982", names: organicLaw("1", 1982) },
    {
        boeId: "BOE-A-2018-16673",
        title: "Ley Orgánica 3/2018",
        names: `LOPDGDD|${organicLaw("3", 2018)}`,
    },
    { boeId: "BOE-A-2022-14630", title: "Ley Orgánica 10/2022", names: organicLaw("10", 2022) },
    {
        boeId: "BOE-A-2000-641",
        title: "Ley Orgánica 5/2000",
        names: organicLaw("5", 2000),
        anchorPrefix: "a",
    },
    {
        boeId: "BOE-A-2000-544",
        title: "Ley Orgánica 4/2000",
        names: organicLaw("4", 2000),
        anchorPrefix: "a",
    },
    {
        boeId: "BOE-A-2004-21760",
        title: "Ley Orgánica 1/2004",
        names: organicLaw("1", 2004),
        anchorPrefix: "a",
    },
    {
        boeId: "BOE-A-2007-6115",
        title: "Ley Orgánica 3/2007",
        names: organicLaw("3", 2007),
        anchorPrefix: "a",
    },
    {
        boeId: "BOE-A-2015-3442",
        title: "Ley Orgánica 4/2015",
        names: organicLaw("4", 2015),
        anchorPrefix: "a",
    },
];

/** The public page of a law, opened at one article when there is an anchor for it. */
export const toBoeUrl = (boeId: string, anchor?: string): string => {
    const page = `https://www.boe.es/buscar/act.php?id=${boeId}`;

    return anchor ? `${page}#${anchor}` : page;
};
