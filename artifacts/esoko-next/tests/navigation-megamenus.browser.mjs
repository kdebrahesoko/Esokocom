// Read-only checks for every desktop mega-menu and mobile navigation section.
import assert from "node:assert/strict";
import { launchBrowser } from "../../esoko-website/tests/browser.mjs";

const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
const basePath = "/esoko-next";

function normalizeHref(href) {
  const url = new URL(href, origin);
  if (url.origin !== origin) return url.href;
  const pathname = url.pathname.replace(new RegExp(`^${basePath}(?=/|$)`), "").replace(/\/+$/, "") || "/";
  return `${pathname}${url.search}${url.hash}`;
}

const menus = [
  {
    label: "Company",
    desktopTrigger: "nav-company",
    mobileTrigger: "mobile-nav-company",
    desktopId: "#site-menu-company",
    mobileId: "#mobile-section-company",
    desktopLinks: {
      "menu-about-esoko": "/company",
      "menu-our-mission": "/company#mission",
      "menu-company-overview": "/company#overview",
      "menu-our-impact": "/company#impact",
      "menu-gallery": "/company#gallery",
      "menu-our-leadership": "/company#team",
      "menu-careers": "/careers",
      "menu-partners-&-certifications": "/company#partners",
      "menu-market-opportunity": "/resources/research",
      "menu-contact-us": "/#contact",
      "menu-company-feature": "/company",
    },
    mobileLinks: {
      "mobile-menu-about-esoko": "/company",
      "mobile-menu-our-mission": "/company#mission",
      "mobile-menu-company-overview": "/company#overview",
      "mobile-menu-our-impact": "/company#impact",
      "mobile-menu-gallery": "/company#gallery",
      "mobile-menu-our-leadership": "/company#team",
      "mobile-menu-careers": "/careers",
      "mobile-menu-partners-&-certifications": "/company#partners",
      "mobile-menu-market-opportunity": "/resources/research",
      "mobile-menu-contact-us": "/#contact",
      "mobile-company-feature": "/company",
    },
  },
  {
    label: "Sectors",
    desktopTrigger: "nav-sectors",
    mobileTrigger: "mobile-nav-sectors",
    desktopId: "#site-menu-sectors",
    mobileId: "#mobile-section-sectors",
    desktopLinks: {
      "menu-agriculture": "/sectors/agriculture",
      "menu-government": "/sectors/government",
      "menu-ngos-&-development": "/sectors/ngos-development",
      "menu-education": "/sectors/education",
      "menu-sustainability": "/sectors/sustainability",
      "menu-financial-inclusion": "/sectors/financial-inclusion",
      "menu-renewable-energy": "/sectors/renewable-energy",
      "menu-supply-chain": "/sectors/supply-chain",
    },
    mobileLinks: {
      "mobile-menu-agriculture": "/sectors/agriculture",
      "mobile-menu-government": "/sectors/government",
      "mobile-menu-ngos-&-development": "/sectors/ngos-development",
      "mobile-menu-education": "/sectors/education",
      "mobile-menu-sustainability": "/sectors/sustainability",
      "mobile-menu-financial-inclusion": "/sectors/financial-inclusion",
      "mobile-menu-renewable-energy": "/sectors/renewable-energy",
      "mobile-menu-supply-chain": "/sectors/supply-chain",
    },
  },
  {
    label: "Products & Services",
    desktopTrigger: "nav-products & services",
    mobileTrigger: "mobile-nav-products & services",
    desktopId: "#site-menu-products-services",
    mobileId: "#mobile-section-products-services",
    desktopLinks: {
      "nav-ecosystem-overview": "/products-services",
      "menu-insyt-&-survey": "https://insyt-survey.esoko.com/",
      "menu-push-messaging": "https://push.esoko.com/",
      "menu-e-content": "https://content-web.esoko.com/",
      "menu-marketplace": "/solutions/marketplace",
      "menu-dcaas": "/solutions/deployments",
      "menu-esoko-ai-hub": "/solutions/ai-hub",
      "menu-software-development": "/products-services#software-dev",
      "menu-messaging-services": "/solutions/messaging",
      "menu-content-services": "/solutions/content",
    },
    mobileLinks: {
      "nav-ecosystem-overview": "/products-services",
      "mobile-menu-insyt-&-survey": "https://insyt-survey.esoko.com/",
      "mobile-menu-push-messaging": "https://push.esoko.com/",
      "mobile-menu-e-content": "https://content-web.esoko.com/",
      "mobile-menu-marketplace": "/solutions/marketplace",
      "mobile-menu-dcaas": "/solutions/deployments",
      "mobile-menu-esoko-ai-hub": "/solutions/ai-hub",
      "mobile-menu-software-development": "/products-services#software-dev",
      "mobile-menu-messaging-services": "/solutions/messaging",
      "mobile-menu-content-services": "/solutions/content",
    },
  },
  {
    label: "Resources",
    desktopTrigger: "nav-resources",
    mobileTrigger: "mobile-nav-resources",
    desktopId: "#site-menu-resources",
    mobileId: "#mobile-section-resources",
    desktopLinks: {
      "menu-resources-blog": "/resources/blog",
      "menu-resources-webinars": "/resources/webinars",
      "menu-resources-events": "/resources/events",
      "menu-resources-podcasts": "/resources/podcasts",
      "menu-resources-customer-stories": "/resources/customer-stories",
      "menu-resources-weather": "/weather",
      "menu-resources-learn": "/resources/learn",
      "menu-resources-guides": "/resources/guides",
      "menu-resources-reports": "/resources/reports",
      "menu-resources-research": "/resources/research",
      "menu-resources-documentation": "external",
      "menu-resources-sub-support-ticket": "external",
      "menu-resources-view-all": "/resources",
    },
    mobileLinks: {
      "mobile-menu-resources-blog": "/resources/blog",
      "mobile-menu-resources-webinars": "/resources/webinars",
      "mobile-menu-resources-events": "/resources/events",
      "mobile-menu-resources-podcasts": "/resources/podcasts",
      "mobile-menu-resources-customer-stories": "/resources/customer-stories",
      "mobile-menu-resources-weather": "/weather",
      "mobile-menu-resources-learn": "/resources/learn",
      "mobile-menu-resources-guides": "/resources/guides",
      "mobile-menu-resources-reports": "/resources/reports",
      "mobile-menu-resources-research": "/resources/research",
      "mobile-menu-resources-documentation": "external",
      "mobile-menu-resources-sub-support-ticket": "external",
      "mobile-menu-resources-view-all": "/resources",
    },
  },
];

const browser = await launchBrowser();
try {
  for (const [mode, width, height] of [["desktop", 1440, 1000], ["mobile", 360, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    await page.route("**/*", route => {
      const request = route.request();
      if (request.url().includes("/api/resources?status=published&featured=true")) {
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ resources: [] }) });
      }
      return ["GET", "HEAD", "OPTIONS"].includes(request.method()) ? route.continue() : route.abort();
    });
    const errors = [];
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", error => errors.push(error.message));
    assert.equal((await page.goto(`${origin}${basePath}/products-services/`, { waitUntil: "networkidle" })).status(), 200);

    if (mode === "mobile") {
      await page.getByTestId("nav-mobile-toggle").click();
      await page.locator("#site-mobile-menu").waitFor({ state: "visible" });
    }

    for (const menu of menus) {
      const trigger = page.getByTestId(mode === "desktop" ? menu.desktopTrigger : menu.mobileTrigger);
      if (mode === "desktop") {
        await trigger.focus();
        await page.keyboard.press("ArrowDown");
      } else {
        await trigger.click();
      }
      assert.equal(await trigger.getAttribute("aria-expanded"), "true", `${menu.label} opens by pointer/keyboard activation`);
      const panel = page.locator(mode === "desktop" ? menu.desktopId : menu.mobileId);
      await panel.waitFor({ state: "visible" });
      const expected = mode === "desktop" ? menu.desktopLinks : menu.mobileLinks;
      for (const [testId, expectedHref] of Object.entries(expected)) {
        const link = panel.getByTestId(testId);
        await link.waitFor({ state: "visible" });
        const href = await link.getAttribute("href");
        if (expectedHref === "external") {
          assert.match(href, /^https:\/\//, `${menu.label} ${testId} remains an external HTTPS link`);
          assert.equal(await link.getAttribute("target"), "_blank");
          assert.match(await link.getAttribute("rel"), /noopener/);
          assert.match(await link.getAttribute("rel"), /noreferrer/);
        } else {
          assert.equal(normalizeHref(href), expectedHref, `${menu.label} ${testId} route`);
        }
      }
      if (menu.label !== "Resources") {
        const footerLabel = `${mode === "desktop" ? "View all" : "View All"} ${menu.label}`;
        const footer = panel.getByRole("link", { name: new RegExp(`^${footerLabel}`) });
        assert.equal(normalizeHref(await footer.getAttribute("href")), {
          Company: "/company", Sectors: "/sectors", "Products & Services": "/products-services",
        }[menu.label]);
      }
      const links = panel.locator("a");
      for (const link of await links.all()) {
        const box = await link.boundingBox();
        if (box) assert.ok(box.width >= 44 && box.height >= 44, `${menu.label} touch target is at least 44px`);
      }
      await page.screenshot({ path: `/tmp/esoko-${mode}-${menu.label.toLowerCase().replaceAll(/[^a-z]+/g, "-")}-menu.png` });
      if (mode === "desktop") {
        await page.locator("body").click({ position: { x: 6, y: height - 10 } });
        await panel.waitFor({ state: "hidden" });
      }
    }
    assert.deepEqual(errors, [], `${mode} navigation has no browser or hydration errors`);
    console.log(`PASS ${mode}: all four menus expose their expected links, destinations, external-link safety and target sizes.`);
    await page.close();
  }
} finally {
  await browser.close();
}
