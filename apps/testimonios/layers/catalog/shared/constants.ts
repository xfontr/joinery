export const TESTIMONIO_KINDS = ["entrevista", "prologo"] as const;

export const BOOK_SERIES = ["TH", "PC"] as const;

/** WordPress pages the page shell puts on the standard layout; a new legal page is one more slug. */
export const STANDARD_PAGES = ["aviso-legal"] as const;

export const BOOK_FIELDS = [
    "politica",
    "empresa",
    "derecho",
    "salud",
    "ciudad",
    "sociedad",
] as const;

interface VolumeDefinition {
    /** The `volumen` terms whose interviews the page lists, since WordPress spells a term differently from its page. */
    terms: readonly string[];
    /** An editorial call WordPress holds no data for; a volume that mixes fields goes under `sociedad`. */
    field: (typeof BOOK_FIELDS)[number];
}

/**
 * Every volume page, keyed by its slug, earliest first within each series: the order the home's
 * shelves, its wall of faces and the header's newest volumes follow. Terms read off the live site's
 * breadcrumbs on 19 Dec 2026.
 */
export const VOLUMES = {
    "la-transicion-politica-espanola": {
        terms: ["la-transicion-politica-espanola"],
        field: "politica",
    },
    "rey-y-alcaldes": { terms: ["rey-y-alcaldes"], field: "politica" },
    "el-estado-de-derecho-despues-de-1978": {
        terms: ["el-estado-de-derecho-despues-de-1978"],
        field: "politica",
    },
    "el-crac-del-2008": { terms: ["el-crac-del-2008"], field: "empresa" },
    "crisi-i-perspectiva": { terms: ["crisi-i-perspectiva"], field: "empresa" },
    "biografies-rellevants": {
        terms: ["th-7e-volum-biografies-rellevants-del-nostre-temps"],
        field: "sociedad",
    },
    "el-proces": { terms: ["el-proces"], field: "politica" },
    "biografies-arquitectes": {
        terms: ["th-9e-volum-biografies-rellevants-dels-nostres-arquitectes"],
        field: "ciudad",
    },
    "biografies-emprenedores-1": {
        terms: ["10e-volum-biografies-rellevants-de-les-nostres-emprenedores"],
        field: "empresa",
    },
    "biografies-emprenedores-2": {
        terms: ["11e-volum-biografies-rellevants-de-les-nostres-emprenedores"],
        field: "empresa",
    },
    // Its interviews' breadcrumbs name the volumes they first ran in; its own term shows after #680
    "el-covid-19-del-2020-crisis-y-perspectivas-2": { terms: [], field: "sociedad" },
    "biografias-relevantes-de-nuestros-empresarios-tomo-1": {
        terms: [
            "1r-tomo-empresarios-biografias-relevantes-de-nuestros-empresarios",
            "1r-tomo-biografias-relevantes-de-nuestros-empresarios",
        ],
        field: "empresa",
    },
    "biografias-relevantes-de-nuestros-empresarios-tomo-2": {
        terms: [
            "2-tomo-empresarios-biografias-relevantes",
            "13-volumen-biografias-relevantes-de-nuestros-empresarios-2022-tomo-2",
        ],
        field: "empresa",
    },
    "testimonios-para-compartir-conocimiento-para-crecer": {
        terms: ["volumen-14-biografias-relevantes-de-nuestros-empresarios-2023-tomo-3"],
        field: "empresa",
    },
    "biografias-relevantes-empresarios-de-cosmetica-y-belleza": {
        terms: ["volumen-16-biografias-relevantes-empresarios-de-cosmetica-y-belleza"],
        field: "empresa",
    },
    "alcaldes-catalunya": { terms: ["alcaldes"], field: "politica" },
    "restauradors-catalunya": {
        terms: ["pc-2n-volum-restauradors-de-catalunya"],
        field: "empresa",
    },
    "empresaries-catalunya": { terms: ["vol-3-empresaries"], field: "empresa" },
    "finques-catalunya": { terms: ["finques-de-catalunya"], field: "ciudad" },
    "arquitectes-catalunya": { terms: ["arquitectes"], field: "ciudad" },
    "advocats-catalunya": { terms: ["6e-volum-advocats-de-catalunya"], field: "derecho" },
    "empresaris-catalunya": { terms: ["vol-7-empresaris"], field: "empresa" },
    "industrials-catalunya": { terms: ["6e-volum-industrials-de-catalunya"], field: "empresa" },
    "auditors-consultors-i-fiscalistes": {
        terms: ["th-9e-volum-auditors-consultors-i-fiscalistes"],
        field: "derecho",
    },
    "assessors-dempresa": { terms: ["10e-volum-assessors-dempresa"], field: "derecho" },
    "assessors-juridics-dempresa": { terms: ["pc-11e-volum-assessors-juridics"], field: "derecho" },
    fundacions: { terms: ["fundacions"], field: "sociedad" },
    "associacionisme-professional": { terms: ["associacions-professionals"], field: "sociedad" },
    "associacionisme-cultural": {
        terms: ["associacionisme-cultural-esportiu-i-assistencial"],
        field: "sociedad",
    },
    "entitats-mediques": { terms: ["entitats-mediques"], field: "salud" },
    "especialitats-mediques-i": {
        terms: ["especialitats-mediques-de-barcelona-1a-part"],
        field: "salud",
    },
    "especialitats-mediques-ii": {
        terms: ["especialitats-mediques-de-catalunya-2a-part"],
        field: "salud",
    },
    "recerca-cientifica": { terms: ["recerca-cientifica"], field: "salud" },
    "impuls-immobiliari": { terms: ["impuls-immobiliari"], field: "ciudad" },
    "empenta-i-coratge": { terms: ["empenta-i-coratge"], field: "empresa" },
    "estetica-corporal-i-equilibri-emocional": {
        terms: ["estetica-corporal-i-equilibri-emocional"],
        field: "salud",
    },
} as const satisfies Record<string, VolumeDefinition>;

export type VolumeSlug = keyof typeof VOLUMES;

export const isVolumeSlug = (slug: string): slug is VolumeSlug => Object.hasOwn(VOLUMES, slug);

/** The one width a portrait is cut for wherever it shows, so it stays one file under the deploy's cap. */
export const PORTRAIT_FRAME = "240px";

/** The one width a cover is cut for wherever it shows, so it stays one file under the deploy's cap. */
export const COVER_FRAME = "360px";

/** The volume the home features as the newest; its title carries no number, so none is shown. */
export const LATEST_VOLUME: VolumeSlug = "biografias-relevantes-empresarios-de-cosmetica-y-belleza";

/**
 * The home wall's faces, in order: the first 40 fill the close-up. Each is a testimonio's path as the
 * browser shows it; one WordPress no longer serves is skipped, and the wall fills up from the rest.
 */
export const WALL_FACES: readonly string[] = [
    "/entrevista/juan-carlos-i-rey-de-espana/",
    "/entrevista/felipe-gonzalez-presidente-del-gobierno-de-1982-a-1996/",
    "/entrevista/adolfo-suarez-presidente-del-gobierno-de-1976-a-1981/",
    "/entrevista/johann-cruyff/",
    "/entrevista/josep-guardiola-futbolista/",
    "/entrevista/jordi-pujol-president-de-la-generalitat-de-catalunya-de-1980-a-2003/",
    "/entrevista/sr-josep-carreras-i-coll/",
    "/prologo/juan-roig-alfonso/",
    "/entrevista/pascual-maragall-alcalde-de-barcelona-de-1982-a-1997/",
    "/entrevista/sr-carles-puigdemont-casamajo/",
    "/entrevista/molt-honorable-sr-artur-mas-i-gavarro-president-de-la-generalitat-de-catalunya/",
    "/entrevista/pere-aragones-i-garcia/",
    "/entrevista/sr-oriol-junqueras-vies-prologo/",
    "/entrevista/sr-pablo-iglesias-turrion-prologo/",
    "/entrevista/sra-ines-arrimadas-garcia/",
    "/entrevista/excmo-sr-miquel-iceta-i-llorens-ministro-de-cultura-y-deporte/",
    "/entrevista/santigo-carrillo-secretario-general-del-partido-comunista-de-espana-1960-82/",
    "/entrevista/manuel-fraga-iribarne-presidente-de-la-xunta-de-galicia-desde-1990/",
    "/entrevista/leopoldo-calvo-sotelo-presidente-del-gobierno-de-1981-a-1982/",
    "/entrevista/joan-antoni-samaranch-presidente-del-comite-olimpico-internacional-de-1980-a-2001/",
    "/entrevista/ricard-bofill-arquitecto/",
    "/entrevista/valenti-fuster/",
    "/entrevista/sr-lluis-llach/",
    "/entrevista/inaki-gabilondo-periodista/",
    "/entrevista/julia-otero-periodista/",
    "/entrevista/sra-pilar-rahola/",
    "/entrevista/alberto-ruiz-gallardon-alcalde-de-madrid-desde-2003/",
    "/entrevista/julio-anguita/",
    "/entrevista/marcelino-camacho-fundador-y-secretario-general-de-comisiones-obreras-de-1976-a-1987/",
    "/entrevista/sr-jose-manuel-lara/",
    "/entrevista/jose-luis-bonet-ferrer-freixenet/",
    "/entrevista/sebastian-escarrer-jaume/",
    "/entrevista/carme-forcadell-lluis/",
    "/entrevista/sr-xavier-sarda-i-tamaro/",
    "/entrevista/angels-barcelo/",
    "/entrevista/albert-boadella/",
    "/entrevista/juan-luis-cebrian-fundador-y-director-de-el-pais/",
    "/entrevista/federico-mayor-zaragoza-director-general-de-la-unesco-1987-1999/",
    "/entrevista/xavier-trias-i-vidal-de-llobatera-alcalde-de-barcelona/",
    "/entrevista/juan-jose-ibarretxe-lehendakari-desde-1999/",
    "/prologo/excmo-sr-carlos-prieto-gomez-delegado-del-gobierno-en-catalunya/",
    "/entrevista/maria-gay/",
    "/entrevista/dacha-jimenez-pereiras/",
    "/entrevista/dr-joan-guardia-olmos-rector-de-la-universitat-de-barcelona/",
    "/entrevista/alejandro-echevarria-busquet/",
    "/entrevista/marta-lara-garcia/",
    "/entrevista/joaquim-vidal/",
    "/prologo/koldo-echebarria-prologo/",
    "/entrevista/yolanda-barcina-angulo-alcaldesa-de-pamplona-desde-1999/",
    "/entrevista/guillermo-luca-de-tena-director-de-abc-de-1975-a-1983-marques-del-valle-de-tena-y-grande-de-espana/",
    "/entrevista/fernando-sanchez-drago-escritor/",
    "/entrevista/manuel-alfonso-sanchez-benitez-de-soto-sanchez-benitez-de-soto-abogados/",
    "/entrevista/roger_torrent_i_ramio/",
    "/entrevista/josep-sanchez-llibre/",
    "/entrevista/antoni-canete/",
    "/entrevista/sr-jordi-mateo-cubota-tecnitasa/",
    "/entrevista/sr-ramon-maria-calduch-farnos/",
    "/entrevista/tomas-florencio-pascual-gomez-cuetara-grupo-leche-pascual/",
    "/entrevista/sr-miquel-roca-junyent/",
    "/entrevista/sr-xavier-rubert-ventos/",
    "/entrevista/juan-vicente-garcia-jordan/",
    "/entrevista/eloi-planes-i-corts/",
    "/entrevista/joan-rossell/",
    "/entrevista/sr-joan-tarda-i-coma/",
    "/entrevista/jorge-sendagorta-gomendio-sener/",
    "/entrevista/monica-terribas-sala-tv3/",
    "/entrevista/agustin-markaide-soraluce-grupo-eroski/",
    "/entrevista/eugenia-bieto/",
    "/entrevista/sr-joan-dexeus-trias-bes/",
    "/entrevista/narcis-serra-vicepresidente-del-gobierno-de-1991-1995/",
    "/entrevista/jaime-mayor-oreja-ministro-del-interior-de-1996-a-2001/",
    "/entrevista/josep-pique-politico-y-economista/",
    "/entrevista/josep-antoni-duran-i-lleida-presidente-del-comite-de-govern-d%e2%80%99unio-democratica-de-catalunya/",
    "/entrevista/josep-lluis-carod-rovira-secretario-general-de-esquerra-republicana-de-catalunya-desde-1996/",
    "/entrevista/xabier-arzalluz/",
    "/entrevista/carmen-alborch/",
    "/entrevista/jose-maria-alvarez-del-manzano/",
    "/entrevista/xose-manuel-beiras-presidente-del-bloque-nacionalista-galego/",
    "/entrevista/rafael-ribo-presidente-del-grupo-parlamentario-de-iniciativa-per-catalunya-verds/",
    "/entrevista/francesc-antich-president-del-govern-de-les-illes-balears-de-1999-a-2003/",
    "/entrevista/nicolas-redondo-urbieta-secretario-general-de-la-union-general-de-trabajadores-1976-1994/",
    "/entrevista/jordi-sole-tura-ministro-de-cultura-1991-1993-senador/",
    "/entrevista/ricard-maria-carles-cardenal-arzobispo-de-barcelona/",
    "/entrevista/carles-reixach-futbolista-entrenador-y-tecnico-del-fc-barcelona/",
    "/entrevista/pere-portabella-director-y-productor-cinematografico/",
    "/entrevista/lluis-maria-xirinacs-senador-de-1977-a-1979-escritor/",
    "/entrevista/pedro-ruiz-artista/",
    "/entrevista/josep-cuni-periodista/",
    "/entrevista/beatriz-de-moura-editora/",
    "/entrevista/paco-candel-escritor/",
    "/entrevista/antonio-franco/",
    "/entrevista/cristina-almeida-abogada/",
    "/entrevista/santiago-dexeus-medico-ginecologo/",
    "/entrevista/joan-gaspart-empresario/",
    "/entrevista/enrique-lacalle-presidente-ejecutivo-del-consorcio-de-la-zona-franca-de-barcelon/",
    "/entrevista/vicenc-villatoro-presidente-de-la-corporacio-catalana-de-radio-i-televisio/",
    "/entrevista/maria-de-la-pau-janer-novelista-y-profesora-universitaria/",
    "/entrevista/fernando-onega/",
    "/entrevista/juuan-miguel-villar-mir/",
    "/entrevista/antonio-vazquez-romero-iberia/",
    "/entrevista/excmo-sr-bruno-delaye/",
    "/entrevista/alfonso-rodes-i-vila/",
    "/entrevista/miguel-torres-i-riera/",
    "/entrevista/jose-garcia-carrion-jordan/",
    "/entrevista/manuel-fernandez-sousa-faro-pescanova/",
    "/entrevista/adelaida-de-la-calle/",
    "/entrevista/xavier-garcia-albiol/",
    "/entrevista/nuria-gispert-catala/",
    "/entrevista/montserrat-tura-camafreita/",
    "/entrevista/joan-rigol-roig/",
    "/entrevista/sr-anna-gabriel-sabate/",
    "/entrevista/sr-francesc-xavier-domenech-sampere/",
    "/entrevista/angel-ros-domingo/",
    "/entrevista/sra-alicia-sanchez-camacho-perez/",
    "/entrevista/sr-joel-joan-i-juve/",
    "/entrevista/sr-joan-pera/",
    "/entrevista/sr-lluis-foix-i-carnice/",
    "/entrevista/sra-magda-oranich-i-solagran/",
    "/entrevista/sr-david-fernandez-i-ramos/",
    "/entrevista/pare-manel-pousa-engronat/",
    "/entrevista/sra-angels-gonyalons/",
    "/entrevista/jordi-canals-i-margalef/",
    "/entrevista/didac-ramirez-i-sarrio/",
    "/entrevista/jaume-casals-i-pons-2/",
    "/entrevista/josep-gonzalez-i-sala/",
    "/entrevista/carmina-ganyet-cirera-inmobiliaria-colonial/",
    "/entrevista/teofila-martinez-saiz-alcaldesa-de-cadiz-desde-1995/",
    "/entrevista/rosa-aguilar-rivero-alcaldesa-de-cordoba-desde-1999/",
    "/entrevista/francisco-manuel-de-la-torre-prados-alcalde-de-malaga-desde-2000/",
    "/entrevista/josefa-luzardo-romano-alcaldesa-de-las-palmas-de-gran-canaria-desde-2003/",
    "/entrevista/celestino-corbacho-chaves-alcalde-de-l%e2%80%99hospitalet-de-llobregat-desde-1994/",
    "/entrevista/miguel-zerolo-aguilar-alcalde-de-santa-cruz-de-tenerife-desde-1995/",
    "/entrevista/gabino-de-lorenzo-ferrera-alcalde-de-oviedo-desde-1991/",
    "/entrevista/jose-torres-hurtado-alcalde-de-granada-desde-2003/",
    "/entrevista/luis-diaz-alperi-alcalde-de-alicante-desde-1995/",
    "/entrevista/catalina-cirera-adrover-alcaldesa-de-palma-de-mallorca-desde-2003/",
    "/entrevista/miguel-angel-camara-botia-alcalde-de-murcia-desde-1995/",
    "/entrevista/teresa-jorda-i-roura-consellera-daccio-climatica-alimentacio-i-agenda-rural/",
    "/entrevista/honorable-conseller-sr-joaquim-llena-i-cortina-departament-dagricultura-alimentacio-i-accio-rural-de-la-generalitat-de-catalunya/",
    "/entrevista/hble-sr-josep-huguet-i-biosca-conselleria-dinnovacio-universitats-i-empresa-de-la-generalitat-de-catalunya/",
    "/entrevista/pilar-sanchez-munoz-alcaldesa-de-jerez-de-la-frontera-desde-2005/",
    "/entrevista/alfonso-alonso-aranegui-alcalde-de-vitoria-gasteiz-desde-1999/",
    "/entrevista/maria-jose-figueras/",
    "/entrevista/angel-arias-astorgano/",
    "/entrevista/miquel-valls-i-maseda/",
    "/entrevista/fernando-echevarne-fundador-del-laboratorio-de-analisis-dr-f-echevarne/",
    "/entrevista/francisco-martin-frias-empresario/",
    "/entrevista/anna-maria-duran-maestra-y-pedagoga/",
    "/entrevista/josep-maria-cullell-politico/",
    "/entrevista/sr-xavier-botey-puig/",
    "/entrevista/sra-maria-angels-rial-villa/",
    "/entrevista/joan-singla-casasayas/",
    "/entrevista/sr-pepita-largo-orteu/",
    "/entrevista/sr-lluis-franco-rabell/",
    "/entrevista/lydie-deguilhem/",
    "/entrevista/sra-eulalia-vintro/",
    "/entrevista/pere-alavedra-i-ribot-proleg/",
    "/entrevista/sr-jaime-alfonso-riviere-llobet/",
    "/entrevista/sr-josep-enric-millo-roche-prologo/",
    "/entrevista/inaki-trincado-garcia-coty-beauty-iberia/",
];
