import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchError, ofetch, type $Fetch } from "ofetch";
import { OfetchHttpClient } from "./OfetchHttpClient";
import { UpstreamError } from "#core/domain/errors";

const createFetch = (response: unknown) => {
    const raw = vi.fn().mockResolvedValue(response);

    return { raw, $fetch: { raw } as unknown as $Fetch };
};

const createFailingFetch = (cause: unknown) => {
    const raw = vi.fn().mockRejectedValue(cause);

    return { raw, $fetch: { raw } as unknown as $Fetch };
};

const fetchError = (status: number): FetchError =>
    Object.assign(new FetchError("upstream said no"), {
        response: { status } as unknown as FetchError["response"],
    });

describe("OfetchHttpClient", () => {
    it("returns the parsed body together with the response headers", async () => {
        const headers = new Headers({ "x-wp-total": "12" });
        const { $fetch } = createFetch({ _data: [{ id: 1 }], headers });

        await expect(
            new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts"),
        ).resolves.toEqual({
            data: [{ id: 1 }],
            headers,
        });
    });

    it("passes an absolute url through untouched", async () => {
        const { raw, $fetch } = createFetch({ _data: [], headers: new Headers() });

        await new OfetchHttpClient($fetch).get("https://wp.test/blog/wp-json/wp/v2/posts");

        expect(raw).toHaveBeenCalledWith(
            "https://wp.test/blog/wp-json/wp/v2/posts",
            expect.objectContaining({ headers: undefined, query: undefined }),
        );
    });

    it("forwards headers and query, so a vendor that needs auth or paging can be reached", async () => {
        const { raw, $fetch } = createFetch({ _data: [], headers: new Headers() });

        await new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts", {
            headers: { "X-API-Key": "abc" },
            query: { per_page: 10, search: undefined },
        });

        expect(raw).toHaveBeenCalledWith(
            "https://wp.test/wp-json/wp/v2/posts",
            expect.objectContaining({
                headers: { "X-API-Key": "abc" },
                query: { per_page: 10, search: undefined },
            }),
        );
    });

    describe("when the vendor answers with something other than JSON", () => {
        const challenge = {
            _data: "<!DOCTYPE html>\n<html>\n  <title>Just a moment</title>\n</html>",
            headers: new Headers({ "content-type": "text/html; charset=UTF-8" }),
            status: 200,
        };

        it("fails the read instead of passing the page off as a parsed body", async () => {
            const { $fetch } = createFetch(challenge);

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts"),
            ).rejects.toMatchObject({ upstreamStatus: 200, statusCode: 502 });
        });

        it("names the url, type, status and start of the body on the cause, where logs reach it", async () => {
            const { $fetch } = createFetch(challenge);

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts"),
            ).rejects.toMatchObject({
                cause: {
                    message:
                        "Expected JSON from https://wp.test/wp-json/wp/v2/posts, got " +
                        `text/html; charset=UTF-8 (200): ${challenge._data}`,
                },
            });
        });

        it("keeps the vendor's url and body out of the message a client receives", async () => {
            const { $fetch } = createFetch(challenge);

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts"),
            ).rejects.toMatchObject({ statusMessage: "Upstream request failed" });
        });

        it("keeps only the start of the body, so a full page never floods the log", async () => {
            const { $fetch } = createFetch({ ...challenge, _data: "x".repeat(5000) });

            const error = await new OfetchHttpClient($fetch)
                .get("https://wp.test/wp-json/wp/v2/posts")
                .catch((caught: UpstreamError) => caught);

            expect((error as UpstreamError).cause).toHaveProperty(
                "message",
                expect.stringMatching(/: x{300}$/),
            );
        });

        it.each([["application/json; charset=UTF-8"], ["application/problem+json"], [null]])(
            "accepts a %s body as JSON",
            async (contentType) => {
                const headers = new Headers(contentType ? { "content-type": contentType } : {});
                const { $fetch } = createFetch({ _data: [{ id: 1 }], headers, status: 200 });

                await expect(
                    new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts"),
                ).resolves.toMatchObject({ data: [{ id: 1 }] });
            },
        );
    });

    describe("when the request fails", () => {
        it("never surfaces a transport-specific error", async () => {
            const { $fetch } = createFailingFetch(fetchError(404));

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json"),
            ).rejects.not.toBeInstanceOf(FetchError);
            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json"),
            ).rejects.toBeInstanceOf(UpstreamError);
        });

        it("hands the upstream status to the domain", async () => {
            const { $fetch } = createFailingFetch(fetchError(404));

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json"),
            ).rejects.toMatchObject({
                upstreamStatus: 404,
                statusCode: 404,
            });
        });

        it("hands the vendor's error body to the domain, where a provider reads its own error codes", async () => {
            const error = Object.assign(fetchError(400), {
                data: { code: "rest_post_invalid_page_number" },
            });

            const { $fetch } = createFailingFetch(error);

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json"),
            ).rejects.toMatchObject({ body: { code: "rest_post_invalid_page_number" } });
        });

        it("reports a failure that never reached the vendor without a status", async () => {
            const cause = new Error("connect ECONNREFUSED");
            const { $fetch } = createFailingFetch(cause);

            await expect(
                new OfetchHttpClient($fetch).get("https://wp.test/wp-json"),
            ).rejects.toMatchObject({
                upstreamStatus: undefined,
                statusCode: 502,
                cause,
            });
        });
    });

    describe("when the vendor drops a connection", () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        const flakyFetch = (failures: number) => {
            const fetch = vi.fn(() =>
                fetch.mock.calls.length <= failures
                    ? Promise.reject(new TypeError("read ECONNRESET"))
                    : Promise.resolve(Response.json([{ id: 1 }])),
            );

            return {
                fetch,
                $fetch: ofetch.create({}, { fetch: fetch }),
            };
        };

        it("reads it again, so one reset in a long run of list requests doesn't fail the run", async () => {
            vi.useFakeTimers();
            const { $fetch } = flakyFetch(3);

            const read = new OfetchHttpClient($fetch).get("https://wp.test/wp-json/wp/v2/posts");
            await vi.runAllTimersAsync();

            await expect(read).resolves.toMatchObject({ data: [{ id: 1 }] });
        });

        it("gives up once the retries run out", async () => {
            vi.useFakeTimers();
            const { fetch, $fetch } = flakyFetch(Infinity);

            const read = new OfetchHttpClient($fetch)
                .get("https://wp.test/wp-json/wp/v2/posts")
                .catch((caught: unknown) => caught);

            await vi.runAllTimersAsync();

            await expect(read).resolves.toBeInstanceOf(UpstreamError);
            expect(fetch).toHaveBeenCalledTimes(4);
        });
    });
});
