import { describe, it, expect, beforeAll } from "bun:test"
import { existsSync, readFileSync } from "fs"
import { resolve } from "path"
import { $ } from "bun"

const DIST_PRIVACY = resolve(__dirname, "../../../dist/sinag/privacy/index.html")
const DIST_SUPPORT = resolve(__dirname, "../../../dist/sinag/support/index.html")
const SITEMAP = resolve(__dirname, "../../../public/sitemap.xml")

const readDist = (path: string) => readFileSync(path, "utf-8")

describe("Sinag privacy page build output", () => {
  beforeAll(async () => {
    const result = await $`bun run astro build`.nothrow()
    if (result.exitCode !== 0) {
      console.error("Build failed:", result.stderr.toString())
    }
  }, { timeout: 120000 })

  it("should produce /sinag/privacy as a static page", () => {
    expect(existsSync(DIST_PRIVACY)).toBe(true)
  })

  it("should carry its own title and description metadata", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("Sinag Privacy Policy")
    expect(html).toContain(
      'name="description" content="Sinag\'s privacy policy: no account, no analytics'
    )
  })

  it("should state a real effective date", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain('<time datetime="2026-12-02">2 December 2026</time>')
  })

  it("should make the no-analytics claim", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("No analytics and no tracking")
    expect(html).toContain("no analytics SDK, no advertising SDK")
  })

  it("should make the on-device and nothing-transmitted claims", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("Everything happens on your device")
    expect(html).toContain("It is processed on-device")
    expect(html).toContain("Nothing is transmitted to any server")
    expect(html).toContain("Scripture never comes from the network")
  })

  it("should say purchases are handled by Apple and the developer sees no buyer details", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("We never see your name, your payment card details")
    expect(html).toContain("reportaproblem.apple.com")
  })

  it("should document data deletion and children", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("Clear All Data")
    expect(html).toContain("Children")
    expect(html).toContain("rated 4+")
  })

  it("should contain the real contact address as a mailto link", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).toContain("adrianbonpin@gmail.com")
    expect(html).toContain('href="mailto:adrianbonpin@gmail.com"')
  })

  it("should not load the site's analytics script or consent banner", () => {
    const html = readDist(DIST_PRIVACY)
    expect(html).not.toContain("stat.ranio.xyz")
    expect(html).not.toContain("data-site-id")
    expect(html).not.toContain("analytics-accept")
    expect(html).not.toContain("Rybbit")
  })
})

describe("Sinag support page build output", () => {
  beforeAll(async () => {
    const result = await $`bun run astro build`.nothrow()
    if (result.exitCode !== 0) {
      console.error("Build failed:", result.stderr.toString())
    }
  }, { timeout: 120000 })

  it("should produce /sinag/support as a static page", () => {
    expect(existsSync(DIST_SUPPORT)).toBe(true)
  })

  it("should carry its own title and description metadata", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).toContain("Sinag Support")
    expect(html).toContain('name="description" content="Support for the Sinag Bible app')
  })

  it("should show the real contact address as a mailto link", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).toContain('href="mailto:adrianbonpin@gmail.com"')
    expect(html).toContain("adrianbonpin@gmail.com")
  })

  it("should explain what to include in a bug report", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).toContain("What to include in a bug report")
    expect(html).toContain("iPhone 14, iOS 18.3")
    expect(html).toContain("screenshot or screen recording")
  })

  it("should answer the required FAQs", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).toContain("Does Sinag work offline? Do I need an account?")
    expect(html).toContain("Where does my reading data live?")
    expect(html).toContain("Restore Purchases")
    expect(html).toContain("How do I delete my data?")
    expect(html).toContain("King James Version")
    expect(html).toContain("World English Bible")
    expect(html).toContain("Does the assistant need the network?")
    expect(html).toContain("Which devices does the assistant work on?")
  })

  it("should link to the privacy policy", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).toContain('href="/sinag/privacy"')
  })

  it("should not load the site's analytics script or consent banner", () => {
    const html = readDist(DIST_SUPPORT)
    expect(html).not.toContain("stat.ranio.xyz")
    expect(html).not.toContain("data-site-id")
    expect(html).not.toContain("analytics-accept")
    expect(html).not.toContain("Rybbit")
  })
})

describe("Sitemap", () => {
  it("should list both Sinag URLs", () => {
    const xml = readFileSync(SITEMAP, "utf-8")
    expect(xml).toContain("<loc>https://adrianbonpin.com/sinag/privacy</loc>")
    expect(xml).toContain("<loc>https://adrianbonpin.com/sinag/support</loc>")
  })
})
