import { Parser } from "htmlparser2";

const MARKER = /^(\/?)wp:([\w/-]+)/;

/** The ordered `<!-- wp:… -->` sequence, attributes dropped, e.g. `paragraph`, `/paragraph`. */
export const blockMarkers = (html: string): string[] => {
    const markers: string[] = [];

    const parser = new Parser({
        oncomment: (data) => {
            const text = data.trim();
            const [, close, name] = MARKER.exec(text) ?? [];
            if (name) markers.push(`${close}${name}${text.endsWith("/") ? "/" : ""}`);
        },
    });

    parser.end(html);

    return markers;
};

export const markersDiffer = (base: string, proposed: string): boolean =>
    blockMarkers(base).join("\n") !== blockMarkers(proposed).join("\n");
