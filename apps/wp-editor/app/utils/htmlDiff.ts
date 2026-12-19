import { diffArrays } from "diff";
import { Parser } from "htmlparser2";

const RAW_TEXT = new Set(["style", "script"]);

/** Where each tag, comment and doctype sits in `html`; a raw-text element is one span, contents included. */
const markupSpans = (html: string): [number, number][] => {
    const spans: [number, number][] = [];
    let rawStart: number | undefined;

    const parser = new Parser({
        onopentag: (name) => {
            if (RAW_TEXT.has(name)) rawStart = parser.startIndex;
            else spans.push([parser.startIndex, parser.endIndex + 1]);
        },
        onclosetag: (name, isImplied) => {
            if (RAW_TEXT.has(name) && rawStart !== undefined) {
                spans.push([rawStart, isImplied ? html.length : parser.endIndex + 1]);
                rawStart = undefined;
            } else if (!isImplied) {
                spans.push([parser.startIndex, parser.endIndex + 1]);
            }
        },
        oncommentend: () => spans.push([parser.startIndex, parser.endIndex + 1]),
        onprocessinginstruction: () => spans.push([parser.startIndex, parser.endIndex + 1]),
    });

    parser.end(html);

    return spans;
};

const words = (text: string): string[] => text.match(/\s+|\S+/g) ?? [];

/** Markup, raw-text elements, comments, whitespace runs and words, each sliced from `html` itself. */
export const htmlTokens = (html: string): string[] => {
    const tokens: string[] = [];
    let at = 0;

    for (const [start, end] of markupSpans(html)) {
        tokens.push(...words(html.slice(at, start)), html.slice(start, end));
        at = end;
    }

    return [...tokens, ...words(html.slice(at))];
};

const isMarkup = (token: string): boolean => /^<[a-z/!?]/i.test(token);

const wrap = (tokens: string[], tag: "ins" | "del"): string => {
    let out = "";
    let run = "";

    const flush = () => {
        if (run.trim()) out += `<${tag}>${run}</${tag}>`;
        else out += run;
        run = "";
    };

    for (const token of tokens) {
        if (isMarkup(token)) {
            flush();
            out += token;
        } else {
            run += token;
        }
    }

    flush();

    return out;
};

/**
 * Both sides keep their own markup untouched; only changed text runs are wrapped, so each side
 * stays exactly as balanced as its source.
 */
export const htmlDiff = (before: string, after: string): { before: string; after: string } => {
    let left = "";
    let right = "";

    for (const { added, removed, value } of diffArrays(htmlTokens(before), htmlTokens(after))) {
        if (removed) left += wrap(value, "del");
        else if (added) right += wrap(value, "ins");
        else {
            left += value.join("");
            right += value.join("");
        }
    }

    return { before: left, after: right };
};
