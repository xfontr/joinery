// The hidden WordPress types #680 exposes over REST, each at `/wp-json/wp/v2/<name>`
declare module "@joinery/content" {
    interface CustomResources {
        entrevista: "entry";
        prologo: "entry";
        obra: "entry";
        agradecimiento: "entry";
        volumen: "term";
    }
}

export {};
