/**
 * The Sinag legal pages used to be served from this site at /sinag/privacy and
 * /sinag/support. They now live on apps.ranio.xyz, and this site's only job for
 * those paths is a permanent redirect — an older build of the app, an
 * already-approved App Store listing, and any bookmark must all still land on
 * the document rather than a 404.
 *
 * Cloudflare Workers assets evaluate `public/_redirects` before serving a file,
 * so this checks the rule list rather than a rendered page, and checks that the
 * pages that used to satisfy the rule are actually gone.
 */

import { describe, expect, it } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

const ROOT = resolve(import.meta.dir, "../../..")
const REDIRECTS = resolve(ROOT, "public/_redirects")
const SITEMAP = resolve(ROOT, "public/sitemap.xml")

const NEW_HOME = "https://apps.ranio.xyz"

const rules = () => {
    const text = readFileSync(REDIRECTS, "utf-8")
    return text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith("#"))
        .map((line) => {
            const [from, to, status] = line.split(/\s+/)
            return { from, to, status }
        })
}

describe("Sinag legal redirects", () => {
    it("ships a _redirects file", () => {
        expect(existsSync(REDIRECTS)).toBe(true)
    })

    it("redirects the bare and trailing-slash forms of both documents", () => {
        const byFrom = new Map(rules().map((rule) => [rule.from, rule]))

        const expected: Record<string, string> = {
            "/sinag": `${NEW_HOME}/sinag/`,
            "/sinag/": `${NEW_HOME}/sinag/`,
            "/sinag/privacy": `${NEW_HOME}/sinag/privacy/`,
            "/sinag/privacy/": `${NEW_HOME}/sinag/privacy/`,
            "/sinag/support": `${NEW_HOME}/sinag/support/`,
            "/sinag/support/": `${NEW_HOME}/sinag/support/`,
        }

        for (const [from, to] of Object.entries(expected)) {
            const rule = byFrom.get(from)
            expect(rule, `no rule for ${from}`).toBeDefined()
            expect(rule!.to).toBe(to)
        }
    })

    it("uses a permanent redirect, not a temporary one", () => {
        for (const rule of rules()) {
            if (!rule.from.startsWith("/sinag")) continue
            expect(rule.status, `${rule.from} should be a 301`).toBe("301")
        }
    })

    it("no longer renders the pages it redirects", () => {
        expect(existsSync(resolve(ROOT, "src/pages/sinag/privacy.astro"))).toBe(false)
        expect(existsSync(resolve(ROOT, "src/pages/sinag/support.astro"))).toBe(false)
    })

    /**
     * `_redirects` is only consulted by hosts that serve the file directly. On a
     * deployment where a Worker answers the request it is ignored, so Astro also
     * emits a stub at each old path. These assertions pin the second mechanism.
     */
    it("emits a redirect stub for each old path", () => {
        for (const [from, to] of [
            ["sinag", `${NEW_HOME}/sinag/`],
            ["sinag/privacy", `${NEW_HOME}/sinag/privacy/`],
            ["sinag/support", `${NEW_HOME}/sinag/support/`],
        ] as const) {
            const stub = resolve(ROOT, "dist", from, "index.html")
            expect(existsSync(stub), `no stub for /${from}`).toBe(true)
            const html = readFileSync(stub, "utf-8")
            expect(html).toContain(`http-equiv="refresh" content="0;url=${to}"`)
            expect(html).toContain(`<link rel="canonical" href="${to}">`)
            expect(html).toContain('name="robots" content="noindex"')
        }
    })

    it("drops the moved URLs from this site's sitemap", () => {
        const xml = readFileSync(SITEMAP, "utf-8")
        expect(xml).not.toContain("adrianbonpin.com/sinag")
        expect(xml).toContain("adrianbonpin.com/")
    })
})
