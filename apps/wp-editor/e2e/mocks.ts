import { cpSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Locator, Page } from "@playwright/test";
import type { WpPost } from "../server/adapters/wordpress.ts";
import type { ItemState } from "../shared/types/ItemState.ts";

const FIXTURES = resolve(import.meta.dirname, "../mocks");

/** Where `mocks/server.ts` keeps the state the e2e server reads on every request. */
export const MOCKS = resolve(import.meta.dirname, "../.data/mocks");

const CHANGESET = "0002-limpiar-encabezados";

/** Puts the fixtures back under the running server, keeping its `.server.lock`. */
export const resetMocks = (): void => {
    for (const path of ["store/changesets", "store/settings.json", "wordpress.json"]) {
        rmSync(join(MOCKS, path), { recursive: true, force: true });
    }

    cpSync(join(FIXTURES, "store/changesets"), join(MOCKS, "store/changesets"), {
        recursive: true,
    });
    cpSync(join(FIXTURES, "wordpress.json"), join(MOCKS, "wordpress.json"));
};

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

const changesetFile = (...path: string[]) => join(MOCKS, "store/changesets", CHANGESET, ...path);

/** The fake WordPress's copy of an article's content. */
export const liveContent = (key: string): string => {
    const [type, id] = key.split("-");

    const post = readJson<WpPost[]>(join(MOCKS, "wordpress.json")).find(
        (candidate) =>
            candidate.id === Number(id) && candidate.type === (type === "pages" ? "page" : "post"),
    );

    return post!.content.raw;
};

export const baseContent = (key: string): string =>
    readFileSync(changesetFile("base", `${key}.html`), "utf8");

export const proposedContent = (key: string): string =>
    readFileSync(changesetFile("proposed", `${key}.html`), "utf8");

export const itemState = (key: string): ItemState =>
    readJson<ItemState>(changesetFile("state", `${key}.json`));

/** An article's review level, or nothing while the server hasn't written its state yet. */
export const itemLevel = (key: string): ItemState["level"] | undefined =>
    existsSync(changesetFile("state", `${key}.json`)) ? itemState(key).level : undefined;

export const openItem = (page: Page, key: string) =>
    page.goto(`/changesets/${CHANGESET}?item=${key}`);

/** A button by its exact label, since the rail's article buttons contain any word in a title. */
export const button = (page: Page | Locator, name: string) =>
    page.getByRole("button", { name, exact: true });
