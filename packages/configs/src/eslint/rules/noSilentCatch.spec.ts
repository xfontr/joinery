import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import noSilentCatch from "./noSilentCatch.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

ruleTester.run("no-silent-catch", noSilentCatch, {
    valid: [
        "read().catch((error) => { log(error); return []; });",
        "read().catch((error) => fallbackFor(error));",
        "try { read(); } catch (error) { if (isMissing(error)) return null; throw error; }",
        "try { read(); } catch (error) { return (error as Errno).code === 'EPERM'; }",
        "try { read(); } catch (error) { throw new Error('read failed', { cause: error }); }",
        "read().then(() => []);",
        "try { cache(); } catch {\n    // Cache writes fail open\n}",
    ],
    invalid: [
        ...[
            "read().catch(() => []);",
            "read().catch(() => null);",
            "read().catch(() => undefined);",
            "read().catch(() => ({}));",
            "read().catch(() => {});",
            "read().catch(() => [] as string[]);",
            "read().catch(function () { return false; });",
            "try { read(); } catch {}",
            "try { read(); } catch { return null; }",
            "try { read(); } catch (error) { return []; }",
            "for (const f of files) { try { read(f); } catch { continue; } }",
        ].map((code) => ({ code, errors: [{ messageId: "silent" }] })),
    ],
});
