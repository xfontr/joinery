import { expect, test } from "@joinery/configs/playwright/utils/test";
import {
    baseContent,
    button,
    itemLevel,
    itemState,
    liveContent,
    openItem,
    proposedContent,
    resetMocks,
} from "./mocks.ts";

test.beforeEach(resetMocks);

test("marks an unreviewed article seen once it is opened", async ({ page }) => {
    await openItem(page, "posts-103");

    await expect.poll(() => itemLevel("posts-103")).toBe("seen");
});

test("saves a hand edit of the proposal and drops a confirmed article back to seen", async ({
    page,
}) => {
    await openItem(page, "posts-101");
    await page.getByRole("tab", { name: "HTML" }).click();
    await page.locator(".cm-content").nth(1).click();
    await page.keyboard.press("ControlOrMeta+End");
    await page.keyboard.type("<p>Añadido a mano.</p>");
    await button(page, "Save edit").click();

    await expect(button(page, "Save edit")).toBeHidden();
    expect(proposedContent("posts-101")).toContain("<p>Añadido a mano.</p>");
    expect(itemState("posts-101").level).toBe("seen");
});

test("confirms, rejects and undoes the reject of an article", async ({ page }) => {
    await openItem(page, "posts-102");

    await button(page, "Confirm").click();
    await expect(button(page, "Confirmed")).toBeVisible();
    expect(itemState("posts-102").level).toBe("confirmed");

    await button(page, "Reject").click();
    await expect(button(page, "Undo reject")).toBeVisible();
    expect(itemState("posts-102").rejected).toBe(true);

    await button(page, "Undo reject").click();
    await expect(button(page, "Reject")).toBeVisible();
    expect(itemState("posts-102").rejected).toBeFalsy();
});

test("writes the proposal to WordPress on Apply, and puts the original back on Restore", async ({
    page,
}) => {
    await openItem(page, "posts-101");

    await button(page, "Apply").click();
    await expect(button(page, "Restore")).toBeVisible();
    expect(liveContent("posts-101")).toBe(proposedContent("posts-101"));

    await button(page, "Restore").click();
    await expect(button(page, "Restore")).toBeHidden();
    expect(liveContent("posts-101")).toBe(baseContent("posts-101"));
});

test.describe("an article WordPress moved since the pull", () => {
    test.use({ allowedConsole: [/status of 409/] });

    test("is refused with the rule's reason and offered a re-pull", async ({ page }) => {
        const live = liveContent("posts-105");

        await openItem(page, "posts-105");
        await button(page, "Apply").click();

        await expect(
            page.getByText("Changed in WordPress since pull, re-pull.", { exact: true }),
        ).toBeVisible();
        await expect(button(page, "Re-pull")).toBeVisible();
        expect(liveContent("posts-105")).toBe(live);
    });
});

test("dry-runs every pending article, reports it, and writes nothing", async ({ page }) => {
    const live = liveContent("posts-102");

    await openItem(page, "posts-106");
    await button(page, "Dry run").click();

    const report = page.getByRole("dialog", { name: "Reports" });

    await expect(report.getByText("Would apply 4")).toBeVisible();
    await expect(report.getByText("Refused 1")).toBeVisible();
    expect(liveContent("posts-102")).toBe(live);
});

test("restores every applied article once Restore all is confirmed", async ({ page }) => {
    await openItem(page, "posts-101");
    await button(page, "Apply").click();
    await expect(button(page, "Restore")).toBeVisible();

    await button(page, "Restore all").click();
    await page.getByRole("dialog").getByRole("button", { name: "Restore all" }).click();

    await expect(
        page.getByRole("dialog", { name: "Reports" }).getByText("Restored 1"),
    ).toBeVisible();
    expect(liveContent("posts-101")).toBe(baseContent("posts-101"));
});
