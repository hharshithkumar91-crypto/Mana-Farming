import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { CATEGORIES, DEFAULT_LISTINGS, mergeCatalogListings } from "./products.js";
import { CROP_LIBRARY, RESEARCH_CATEGORIES } from "./crops.js";
import { INDIA_LOCATIONS } from "./locations.js";

describe("Marketplace catalog integrity", () => {
  it("contains unique product IDs, positive stock/price, and covers all categories", () => {
    const ids = new Set();
    for (const item of DEFAULT_LISTINGS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.price).toBeGreaterThan(0);
      expect(item.stock).toBeGreaterThan(0);
      expect(item.unit).toBeTruthy();
      expect(item.img).toMatch(/^(https:\/\/|\/Mana-Farming\/)/);
    }
    expect(DEFAULT_LISTINGS.length).toBeGreaterThanOrEqual(110);
    for (const item of DEFAULT_LISTINGS) {
      expect(item.sampleListing).toBe(true);
      expect(item.verified).toBe(false);
      expect(item.rating).toBeNull();
      expect(item.reviewsCount).toBe(0);
    }
  });

  it("does not restore old sample ratings, reviews, or seller verification from browser cache", () => {
    const legacy = mergeCatalogListings([
      { id: 1, stock: 25, rating: 5, reviewsCount: 99, verified: true, reviews: [{ id: 1, text: "old demo review" }] },
    ]);
    const item = legacy.find((entry) => entry.id === 1);
    expect(item.stock).toBe(25);
    expect(item.rating).toBeNull();
    expect(item.reviewsCount).toBe(0);
    expect(item.verified).toBe(false);
    expect(item.reviews).toEqual([]);
    const productCardSrc = fs.readFileSync(path.resolve(__dirname, "../features/discovery/ProductCard.jsx"), "utf8");
    expect(productCardSrc).toContain("Demo Product – Not a Real Offer");
    expect(productCardSrc.indexOf("item.sampleListing")).toBeLessThan(productCardSrc.indexOf("item.verified"));
  });

  it("merges cached listings cleanly with expanded catalog and preserves custom seller items", () => {
    const oldSaved = [
      { id: 1, stock: 42 },
      { id: 9999, title: "Custom Farm Honey", seller: "Local Apiaries", price: 320, unit: "kg", stock: 12, category: "Organic", img: "/Mana-Farming/images/seeds.jpg" },
    ];
    const merged = mergeCatalogListings(oldSaved);
    expect(merged.length).toBe(DEFAULT_LISTINGS.length + 1);
    expect(merged.find((i) => i.id === 1)?.stock).toBe(42);
    expect(merged.some((i) => i.id === 105)).toBe(true);
    expect(merged.some((i) => i.id === 9999)).toBe(true);
  });

  it("maps every product to a defined category and separates offers from popular", () => {
    const catIds = new Set(CATEGORIES.map((c) => c.id));
    for (const item of DEFAULT_LISTINGS) {
      expect(catIds.has(item.category)).toBe(true);
    }
    const offerIds = new Set(DEFAULT_LISTINGS.filter((i) => i.section === "offer").map((i) => i.id));
    const popularIds = new Set(DEFAULT_LISTINGS.filter((i) => i.section === "popular").map((i) => i.id));
    expect(offerIds.size).toBeGreaterThanOrEqual(3);
    expect(popularIds.size).toBeGreaterThanOrEqual(3);
    for (const id of offerIds) {
      expect(popularIds.has(id)).toBe(false);
    }
  });
});

describe("Crop Research Library integrity", () => {
  it("includes authoritative sources, review dates, and growth stages for every crop", () => {
    const researchCats = new Set(RESEARCH_CATEGORIES.map((c) => c.id));
    for (const crop of CROP_LIBRARY) {
      expect(researchCats.has(crop.category)).toBe(true);
      expect(crop.source).toBeTruthy();
      expect(crop.lastReviewed).toMatch(/^\d{4}-\d{2}$/);
      expect(crop.stages.length).toBeGreaterThanOrEqual(4);
      expect(crop.calendars.Default).toBeTruthy();
    }
  });
});

describe("India location hierarchy", () => {
  it("provides valid coordinates and mandals per district", () => {
    for (const [, districts] of Object.entries(INDIA_LOCATIONS)) {
      for (const [, info] of Object.entries(districts)) {
        expect(info.lat).toBeGreaterThan(6);
        expect(info.lat).toBeLessThan(38);
        expect(info.lon).toBeGreaterThan(68);
        expect(info.lon).toBeLessThan(98);
        expect(info.mandals.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("Repository configuration & security hygiene", () => {
  it("uses Mana-Farming in README and Firebase config without private VITE_ secrets", () => {
    const rootDir = path.resolve(__dirname, "../..");
    const readme = fs.readFileSync(path.join(rootDir, "README.md"), "utf8");
    const envProd = fs.readFileSync(path.join(rootDir, ".env.production"), "utf8");
    const firebaserc = fs.readFileSync(path.join(rootDir, ".firebaserc"), "utf8");

    expect(readme).toContain("Mana-Farming");
    expect(readme).not.toContain("Smart-Crop-Advisor-AI");
    expect(envProd).toContain("VITE_API_URL=");
    expect(envProd).not.toContain("REACT_APP_");
    expect(firebaserc).toContain("mana-farming");
    expect(firebaserc).not.toContain("smart-crop-advisor-ai");
  });

  const backendRoot = path.resolve(__dirname, "../../../backend/src");
  if (fs.existsSync(backendRoot)) {
    it("enforces non-admin signup roles and server-side order pricing when backend is present", () => {
      const authCtrl = fs.readFileSync(path.join(backendRoot, "controllers/authController.js"), "utf8");
      const ordersRoute = fs.readFileSync(path.join(backendRoot, "routes/orders.js"), "utf8");
      expect(authCtrl).toContain("ALLOWED_SIGNUP_ROLES");
      expect(authCtrl).not.toContain("['farmer', 'buyer', 'seller', 'admin']");
      expect(ordersRoute).toContain("Product.findOneAndUpdate");
      expect(ordersRoute).toContain("product.price * qty");
    });
  } else {
    it.skip("backend security checks (backend folder is not included in this repository)", () => {});
  }

  it("includes Messages, Transport, Startup Wizard, and Academy pages wired in App.jsx and API client", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const appJsx = fs.readFileSync(path.join(srcRoot, "App.jsx"), "utf8");
    const apiJs = fs.readFileSync(path.join(srcRoot, "api.js"), "utf8");
    expect(appJsx).toContain("/messages");
    expect(appJsx).toContain("/transport");
    expect(appJsx).toContain("/students");
    expect(appJsx).toContain("/start");
    expect(appJsx).toContain("/academy");
    expect(apiJs).toContain("getConversations");
    expect(apiJs).toContain("sendMessage");
    expect(apiJs).toContain("createProduct");
    expect(apiJs).toContain("logoutAll");
    expect(apiJs).toContain("exportAccount");
    expect(apiJs).toContain("deactivateAccount");
    expect(apiJs).toContain("askAi");
    expect(apiJs.match(/\bupdateMe\s*:/g)?.length).toBe(1);
  });

  it("includes Journey Tracker, Risk Monitor, AI Farm Memory, Crop Comparison, Simple Mode, Soil Explorer, and Atlas", () => {
    const pagesDir = path.resolve(__dirname, "../pages");
    const homePage = fs.readFileSync(path.join(pagesDir, "Home.jsx"), "utf8");
    const farmPage = fs.readFileSync(path.join(pagesDir, "Farm.jsx"), "utf8");
    const aiPage = fs.readFileSync(path.join(pagesDir, "ManaAI.jsx"), "utf8");
    const startPage = fs.readFileSync(path.join(pagesDir, "StartFarming.jsx"), "utf8");
    const researchPage = fs.readFileSync(path.join(pagesDir, "Research.jsx"), "utf8");
    const advisorPage = fs.readFileSync(path.join(pagesDir, "Advisor.jsx"), "utf8");
    const schemesPage = fs.readFileSync(path.join(pagesDir, "Schemes.jsx"), "utf8");
    expect(homePage).toContain("Discover Today");
    expect(homePage).toContain("Matching Crop Guides");
    expect(homePage).toContain("Simple Farmer Mode");
    expect(homePage).toContain("Platform Tools, Lessons & Schemes");
    expect(farmPage).toContain("Mana Farming Journey Tracker");
    expect(farmPage).toContain("Farming Risk Monitor");
    expect(farmPage).toContain("Digital Farm Twin");
    expect(farmPage).toContain("Farm Expense & Decision Journal");
    expect(farmPage).toContain("Batch Passport");
    expect(researchPage).toContain("India Agriculture Atlas");
    expect(researchPage).toContain("Mana Crop Time Machine");
    expect(researchPage).toContain("Underground Soil & Root Explorer");
    expect(aiPage).toContain("Farm Memory:");
    expect(aiPage).toContain("हिन्दी");
    expect(startPage).toContain("Smart Crop Comparison");
    expect(advisorPage).toContain("← Home");
    expect(schemesPage).toContain("← Home");
  });

  it("avoids Math.random price, diagnosis, or suitability fabrication across pages", () => {
    const pagesDir = path.resolve(__dirname, "../pages");
    for (const file of ["Mandi.jsx", "Advisor.jsx", "Scan.jsx", "StartFarming.jsx", "Academy.jsx", "ManaAI.jsx", "Home.jsx", "Farm.jsx", "Research.jsx"]) {
      const content = fs.readFileSync(path.join(pagesDir, file), "utf8");
      expect(content).not.toContain("Math.random(");
    }
  });
});
