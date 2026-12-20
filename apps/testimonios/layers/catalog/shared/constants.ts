export const TESTIMONIO_KINDS = ["entrevista", "prologo"] as const;

export const BOOK_SERIES = ["TH", "PC"] as const;

/** WordPress pages the page shell puts on the standard layout; a new legal page is one more slug. */
export const STANDARD_PAGES = ["aviso-legal"] as const;

/**
 * Every volume page and the `volumen` terms whose interviews it lists, read off the live site's
 * breadcrumbs on 19 Dec 2026, since WordPress spells a term differently from its page. The keys'
 * order is the collection's, which the home's shelves and its wall of faces follow.
 */
export const VOLUME_PAGES: Record<string, readonly string[]> = {
    "la-transicion-politica-espanola": ["la-transicion-politica-espanola"],
    "el-estado-de-derecho-despues-de-1978": ["el-estado-de-derecho-despues-de-1978"],
    "el-crac-del-2008": ["el-crac-del-2008"],
    "crisi-i-perspectiva": ["crisi-i-perspectiva"],
    "biografies-rellevants": ["th-7e-volum-biografies-rellevants-del-nostre-temps"],
    "el-proces": ["el-proces"],
    "biografies-arquitectes": ["th-9e-volum-biografies-rellevants-dels-nostres-arquitectes"],
    "biografies-emprenedores-1": ["10e-volum-biografies-rellevants-de-les-nostres-emprenedores"],
    "biografies-emprenedores-2": ["11e-volum-biografies-rellevants-de-les-nostres-emprenedores"],
    "biografias-relevantes-de-nuestros-empresarios-tomo-1": [
        "1r-tomo-empresarios-biografias-relevantes-de-nuestros-empresarios",
        "1r-tomo-biografias-relevantes-de-nuestros-empresarios",
    ],
    "biografias-relevantes-de-nuestros-empresarios-tomo-2": [
        "2-tomo-empresarios-biografias-relevantes",
        "13-volumen-biografias-relevantes-de-nuestros-empresarios-2022-tomo-2",
    ],
    "testimonios-para-compartir-conocimiento-para-crecer": [
        "volumen-14-biografias-relevantes-de-nuestros-empresarios-2023-tomo-3",
    ],
    "biografias-relevantes-empresarios-de-cosmetica-y-belleza": [
        "volumen-16-biografias-relevantes-empresarios-de-cosmetica-y-belleza",
    ],
    "rey-y-alcaldes": ["rey-y-alcaldes"],
    // Its interviews' breadcrumbs name the volumes they first ran in; its own term shows after #680
    "el-covid-19-del-2020-crisis-y-perspectivas-2": [],
    "alcaldes-catalunya": ["alcaldes"],
    "restauradors-catalunya": ["pc-2n-volum-restauradors-de-catalunya"],
    "empresaries-catalunya": ["vol-3-empresaries"],
    "finques-catalunya": ["finques-de-catalunya"],
    "arquitectes-catalunya": ["arquitectes"],
    "advocats-catalunya": ["6e-volum-advocats-de-catalunya"],
    "empresaris-catalunya": ["vol-7-empresaris"],
    "industrials-catalunya": ["6e-volum-industrials-de-catalunya"],
    "auditors-consultors-i-fiscalistes": ["th-9e-volum-auditors-consultors-i-fiscalistes"],
    "assessors-dempresa": ["10e-volum-assessors-dempresa"],
    "assessors-juridics-dempresa": ["pc-11e-volum-assessors-juridics"],
    fundacions: ["fundacions"],
    "associacionisme-professional": ["associacions-professionals"],
    "associacionisme-cultural": ["associacionisme-cultural-esportiu-i-assistencial"],
    "entitats-mediques": ["entitats-mediques"],
    "especialitats-mediques-i": ["especialitats-mediques-de-barcelona-1a-part"],
    "especialitats-mediques-ii": ["especialitats-mediques-de-catalunya-2a-part"],
    "recerca-cientifica": ["recerca-cientifica"],
    "impuls-immobiliari": ["impuls-immobiliari"],
    "empenta-i-coratge": ["empenta-i-coratge"],
    "estetica-corporal-i-equilibri-emocional": ["estetica-corporal-i-equilibri-emocional"],
};

/** The one width a portrait is cut for wherever it shows, so it stays one file under the deploy's cap. */
export const PORTRAIT_FRAME = "240px";

/** The one width a cover is cut for wherever it shows, so it stays one file under the deploy's cap. */
export const COVER_FRAME = "360px";

/** The volume the home features as the newest; its title carries no number, so none is shown. */
export const LATEST_VOLUME = "biografias-relevantes-empresarios-de-cosmetica-y-belleza";
