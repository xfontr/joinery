import { expect, test } from "@joinery/configs/playwright/utils/test";
import type { Page } from "@playwright/test";
import { button, itemState, liveContent, openItem, proposedContent, resetMocks } from "./mocks.ts";

test.beforeEach(resetMocks);

interface Workflow {
    gate: "All articles" | "Flagged for review" | "None";
    requireDryRun?: boolean;
    dryRun?: boolean;
}

const choose = async (page: Page, field: string, option: string) => {
    await page.getByRole("combobox", { name: field }).click();
    await page.getByRole("option", { name: option }).click();
};

/** Saves the workflow through the Settings screen, with no pause so a bulk run is quick. */
const saveWorkflow = async (
    page: Page,
    { gate, requireDryRun = false, dryRun = false }: Workflow,
) => {
    await page.goto("/settings");
    await choose(page, "Require review", gate);
    if (gate !== "None") await choose(page, "Reviewed means", "Confirmed");
    await page.getByRole("switch", { name: "Require a dry run" }).setChecked(requireDryRun);
    await page.getByRole("switch", { name: "Dry-run mode" }).setChecked(dryRun);
    await page.getByRole("spinbutton", { name: "Pause between articles" }).fill("0");
    // The field commits its value on blur
    await page.keyboard.press("Tab");
    await button(page, "Save").click();

    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
};

const confirm = async (page: Page, key: string) => {
    await openItem(page, key);
    await button(page, "Confirm").click();
    await expect(button(page, "Confirmed")).toBeVisible();
};

test("with no review, bulk applies every pending article and reports each one", async ({
    page,
}) => {
    await saveWorkflow(page, { gate: "None" });
    await openItem(page, "posts-106");
    await button(page, "Bulk apply").click();

    const report = page.getByRole("dialog", { name: "Reports" });

    await expect(report.getByText("Applied 4")).toBeVisible();
    await expect(report.getByText("Refused 1")).toBeVisible();
    expect(liveContent("posts-103")).toBe(proposedContent("posts-103"));
    expect(itemState("posts-103").applied).toBeDefined();
});

test("with review-requested only, keeps bulk apply shut until the flagged article is confirmed", async ({
    page,
}) => {
    await saveWorkflow(page, { gate: "Flagged for review" });
    await openItem(page, "posts-106");
    await expect(button(page, "Bulk apply")).toBeDisabled();

    await confirm(page, "posts-104");

    await expect(button(page, "Bulk apply")).toBeEnabled();
});

test("with all articles, keeps bulk apply shut until every pending article is confirmed", async ({
    page,
}) => {
    await saveWorkflow(page, { gate: "All articles" });

    for (const key of ["posts-102", "posts-103"]) {
        await confirm(page, key);
        await expect(button(page, "Bulk apply")).toBeDisabled();
    }

    await confirm(page, "posts-104");

    await expect(button(page, "Bulk apply")).toBeEnabled();
});

test("with a required dry run, opens bulk apply only once a dry run clears every pending article", async ({
    page,
}) => {
    await saveWorkflow(page, { gate: "None", requireDryRun: true });

    // posts-105 drifts on any check, so it would keep the dry run from clearing
    await openItem(page, "posts-105");
    await button(page, "Reject").click();
    await expect(button(page, "Undo reject")).toBeVisible();
    await expect(button(page, "Bulk apply")).toBeDisabled();

    await button(page, "Dry run").first().click();
    await expect(
        page.getByRole("dialog", { name: "Reports" }).getByText("Would apply 4"),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await expect(button(page, "Bulk apply")).toBeEnabled();
});

test("in dry-run mode, checks an article without writing it and shuts every write", async ({
    page,
}) => {
    const live = liveContent("posts-101");

    await saveWorkflow(page, { gate: "None", dryRun: true });
    await openItem(page, "posts-101");

    await expect(button(page, "Apply")).toBeHidden();
    await expect(button(page, "Bulk apply")).toBeDisabled();
    await expect(button(page, "Restore all")).toBeDisabled();

    // The header's bulk Dry run comes first; the article's own takes Apply's place in its toolbar
    await button(page, "Dry run").last().click();

    await expect(page.getByText("Dry-run posts-101", { exact: true })).toBeVisible();
    expect(liveContent("posts-101")).toBe(live);
    expect(itemState("posts-101").applied).toBeUndefined();
});
