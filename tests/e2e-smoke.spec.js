// tests/e2e-smoke.spec.js
// ============================================
// E2E SMOKE TEST — All Tags
// ============================================
// Verifies every tag's critical entry points work.
// Safe to run against production — no data creation, no mutations.
// Complements: loan-smoke, loan-lender-dashboard, notifications, ambulance.

const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://hospital-frontend-kiaeto.vercel.app';
const API_URL = 'https://hospital-backend-ilhi.onrender.com';

test.describe('E2E Smoke — All Tags', () => {

  // ============================================
  // 1. BACKEND HEALTH
  // ============================================
  test('01. Backend health endpoint', async ({ request }) => {
    const res = await request.get(`${API_URL}/api/health`, { timeout: 90000 });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.services.mongodb).toBe('connected');
    expect(body.services.redis).toBe('connected');
  });

  test('02. Loan module health', async ({ request }) => {
    const res = await request.get(`${API_URL}/api/loan/v2/health`, { timeout: 90000 });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.status).toBe('active');
  });

  // ============================================
  // 2. PUBLIC SEARCH ENDPOINTS (all tags)
  // ============================================
  test('03. All public search endpoints respond', async ({ request }) => {
    const endpoints = [
      '/api/hospitals?city=Mumbai',
      '/api/ayurveda/doctors?city=Mumbai',
      '/api/homeopathy/doctors?city=Mumbai',
      '/api/mentalhealth/therapists',
      '/api/caregivers',
      '/api/online-doctor/search',
      '/api/diagnostics/tests',
      '/api/health-packages',
      '/api/insurance/plans',
      '/api/ambulance/cities',
      '/api/loan/v2/products/public',
    ];
    for (const ep of endpoints) {
      const res = await request.get(`${API_URL}${ep}`, { timeout: 60000 });
      expect(res.status(), `${ep} should be 200`).toBe(200);
    }
  });

  // ============================================
  // 3. PUBLIC FRONTEND PAGES
  // ============================================
  test('04. Homepage loads', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const body = await page.locator('body').innerText();
    expect(body.length).toBeGreaterThan(100);
  });

    test('05. Public pages load (hospitals, diagnostics, ambulance, insurance)', async ({ page }) => {
    const paths = ['/hospitals', '/diagnostics', '/ambulance', '/insurance'];
    for (const path of paths) {
      await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(3000);
      // Assert page has at least one structural element (nav, header, h1, h2)
      const structural = await page.locator('nav, header, h1, h2').count();
      expect(structural, `${path} should have nav/header/heading`).toBeGreaterThan(0);
    }
  });

  // ============================================
  // 4. AUTH PAGES (patient, lender, admin)
  // ============================================
  test('06. Patient login page renders', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page).toHaveURL(/login/);
    const inputs = page.locator('input');
    expect(await inputs.count()).toBeGreaterThan(0);
  });

  test('07. Lender login page renders', async ({ page }) => {
    await page.goto(`${BASE_URL}/lender/login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page).toHaveURL(/lender\/login/);
    const inputs = page.locator('input');
    expect(await inputs.count()).toBeGreaterThan(0);
  });

  // ============================================
  // 5. AUTH GUARDS (protected endpoints return 401)
  // ============================================
  test('08. Protected loan endpoint requires auth', async ({ request }) => {
    const res = await request.get(`${API_URL}/api/loan/patient/applications`, { timeout: 90000 });
    expect([401, 403]).toContain(res.status());
  });

  test('09. Protected lender endpoint requires auth', async ({ request }) => {
    const res = await request.get(`${API_URL}/api/loan/v2/products`, { timeout: 90000 });
    expect([401, 403]).toContain(res.status());
  });

  // ============================================
  // 6. FRONTEND AUTH GUARDS (redirect unauthenticated)
  // ============================================
  test('10. Lender hub redirects unauthenticated', async ({ page }) => {
    await page.goto(`${BASE_URL}/lender/loan-hub`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
    const url = page.url();
    const body = await page.locator('body').innerText();
    const redirected = /login/i.test(url);
    const showsLogin = /login|sign in/i.test(body);
    expect(redirected || showsLogin).toBeTruthy();
  });
});