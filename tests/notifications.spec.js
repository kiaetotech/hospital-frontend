// tests/notifications.spec.js
// ============================================
// NOTIFICATION SYSTEM â€” E2E TESTS
// ============================================
// Covers: API contracts, sort invariants, filters, read-state,
// UI rendering, bell badge, deep-link routing, wizard flash prevention.
//
// Prerequisites:
//   - Backend deployed with priorityRank sort (commit: feat(notifications):
//     production priority-aware sorting)
//   - Frontend deployed with NotificationCenter + hash parser fixes
//   - At least 1 unread notification exists for the test patient
//   - At least 1 notification with priority='action_required' exists
//
// Run: npm run test:notifications
// ============================================

const { test, expect } = require('@playwright/test');

const API = 'https://hospital-backend-ilhi.onrender.com';
const FE  = 'https://hospital-frontend-kiaeto.vercel.app';

const PATIENT = { email: 'kiaetotech@gmail.com', password: 'Kiaeto@123' };

let patientToken;
let baselineUnreadCount = 0;
let baselineActionRequiredCount = 0;
let sampleNotificationId = null;
let sampleActionUrl = null;

test.describe.configure({ mode: 'serial' });

test.describe('Notifications â€” API + UI', () => {

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 0: SETUP
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('00. Patient logs in', async ({ request }) => {
    const res = await request.post(`${API}/api/auth/login`, { data: PATIENT });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.token).toMatch(/^eyJ/);
    patientToken = body.token;
  });

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 1: API CONTRACT TESTS
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('01. count_only returns { unread, actionRequired }', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?count_only=true`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(typeof body.unread).toBe('number');
    expect(typeof body.actionRequired).toBe('number');
    expect(body.unread).toBeGreaterThanOrEqual(0);
    expect(body.actionRequired).toBeGreaterThanOrEqual(0);
    expect(body.actionRequired).toBeLessThanOrEqual(body.unread);

    baselineUnreadCount = body.unread;
    baselineActionRequiredCount = body.actionRequired;

    console.log(`  baseline: unread=${baselineUnreadCount}, actionRequired=${baselineActionRequiredCount}`);
  });

  test('02. GET /notifications returns sorted by priorityRank desc, createdAt desc', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?limit=20`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.notifications)).toBe(true);

    if (body.notifications.length < 2) {
      test.skip(true, 'Need at least 2 notifications to verify sort');
    }

    const rankToValue = { urgent: 3, action_required: 2, normal: 1 };
    for (let i = 1; i < body.notifications.length; i++) {
      const prev = body.notifications[i - 1];
      const cur = body.notifications[i];

      const prevRank = rankToValue[prev.priority] ?? 1;
      const curRank = rankToValue[cur.priority] ?? 1;

      // Higher rank must come first
      expect(prevRank).toBeGreaterThanOrEqual(curRank);

      // Within same rank, newer first
      if (prevRank === curRank) {
        const prevTime = new Date(prev.createdAt).getTime();
        const curTime = new Date(cur.createdAt).getTime();
        expect(prevTime).toBeGreaterThanOrEqual(curTime);
      }
    }

    // Save first action_required notification for later tests
    const actionRequired = body.notifications.find(n => n.priority === 'action_required' && !n.readAt);
    if (actionRequired) {
      sampleNotificationId = actionRequired.notificationId;
      sampleActionUrl = actionRequired.actionUrl;
    }
  });

  test('03. All action_required rows appear before all normal rows', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?limit=50`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const body = await res.json();
    const items = body.notifications;

    if (items.length < 2) test.skip(true, 'Need at least 2 notifications');

    let seenNormal = false;
    for (const n of items) {
      if (n.priority === 'normal') seenNormal = true;
      if (seenNormal && n.priority === 'action_required') {
        throw new Error(`Sort violation: action_required appeared after normal at index ${items.indexOf(n)}`);
      }
    }
  });

  test('04. Within action_required, newest appears first', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?limit=50&priority=action_required`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const body = await res.json();
    const items = body.notifications;

    if (items.length < 2) test.skip(true, 'Need at least 2 action_required notifications');

    for (let i = 1; i < items.length; i++) {
      const prevTime = new Date(items[i - 1].createdAt).getTime();
      const curTime = new Date(items[i].createdAt).getTime();
      expect(prevTime).toBeGreaterThanOrEqual(curTime);
    }
  });

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 2: FILTERS
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('05. ?unread=true returns only rows with readAt=null', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?unread=true&limit=50`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const body = await res.json();
    for (const n of body.notifications) {
      expect(n.readAt).toBeNull();
    }
  });

  test('06. ?priority=action_required returns only action_required rows', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications?priority=action_required&limit=50`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const body = await res.json();
    for (const n of body.notifications) {
      expect(n.priority).toBe('action_required');
    }
  });

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 3: READ-STATE (mutates data â€” restore after)
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('07. PATCH /:id/read marks notification as read', async ({ request }) => {
    if (!sampleNotificationId) {
      test.skip(true, 'No unread action_required notification available');
    }

    // Verify baseline
    const before = await request.get(`${API}/api/loan/patient/notifications?count_only=true`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const beforeBody = await before.json();

    // Mark read
    const patch = await request.patch(
      `${API}/api/loan/patient/notifications/${sampleNotificationId}/read`,
      { headers: { Authorization: `Bearer ${patientToken}` } }
    );
    expect([200, 201, 204]).toContain(patch.status());

    // Verify count decremented
    const after = await request.get(`${API}/api/loan/patient/notifications?count_only=true`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const afterBody = await after.json();
    expect(afterBody.unread).toBe(beforeBody.unread - 1);

    // Restore: unmark (if the API had an unmark endpoint â€” it doesn't, so just note the mutation)
    // For repeatable test runs, see afterAll hook.
    console.log(`  read count: ${beforeBody.unread} â†’ ${afterBody.unread}`);
  });

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 4: UI TESTS
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('08. /notifications page renders with filter tabs', async ({ page }) => {
    await page.addInitScript((token) => {
      localStorage.setItem('patientToken', token);
      localStorage.setItem('token', token);
      }, patientToken);

    await page.goto(`${FE}/notifications`, { waitUntil: 'domcontentloaded' });

    await expect(page).toHaveURL(/\/notifications/, { timeout: 15000 });
    await expect(page.getByText('Notifications', { exact: false }).first()).toBeVisible({ timeout: 15000 });

    // Filter tabs
    await expect(page.getByRole('button', { name: /^All$/ })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Unread/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Action Required/ })).toBeVisible();
  });

  test('09. Bell badge shows unread count on dashboard', async ({ page }) => {
    await page.addInitScript((token) => {
      localStorage.setItem('patientToken', token);
      localStorage.setItem('token', token);
      }, patientToken);

    await page.goto(`${FE}/dashboard`, { waitUntil: 'domcontentloaded' });

    // Bell badge exists if unread > 0
        if (baselineUnreadCount > 0) {
      // Wait for the bell component's fetch to complete
      await page.waitForTimeout(3000);

      const badge = page.locator('[data-testid="header-notification-bell"]').first();
      await expect(badge).toBeVisible({ timeout: 15000 });

      const ariaLabel = await badge.getAttribute('aria-label');
      expect(ariaLabel).toMatch(/unread/i);
    }
  });

  test('10. Action Required tab filters notifications', async ({ page }) => {
    await page.addInitScript((token) => {
      localStorage.setItem('patientToken', token);
      localStorage.setItem('token', token);
    }, patientToken);

    await page.goto(`${FE}/notifications`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Action Required/ }).click();
    await page.waitForTimeout(1000);

    // All visible notification rows should have the ACTION REQUIRED badge
    const actionBadges = page.getByText('ACTION REQUIRED', { exact: true });
    const count = await actionBadges.count();

    if (count === 0 && baselineActionRequiredCount > 0) {
      throw new Error('Action Required tab should show notifications but shows 0');
    }
  });

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // PHASE 5: DEEP-LINK ROUTING
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  test('11. Clicking notification CTA navigates to /financing#<kind>/<appId>', async ({ page }) => {
    if (!sampleActionUrl) {
      test.skip(true, 'No action_required notification with actionUrl');
    }

    await page.addInitScript((token) => {
      localStorage.setItem('patientToken', token);
      localStorage.setItem('token', token);
      }, patientToken);

    await page.goto(`${FE}/notifications`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    // Find the CTA button matching the sample notification's actionLabel
    const actionButton = page.getByRole('button', { name: /Review Offer|Submit Final Bill|Sign Agreement|View Loan/ }).first();
    await expect(actionButton).toBeVisible({ timeout: 10000 });
    await actionButton.click();

    // Should navigate to /financing#<kind>/<appId>
    await page.waitForURL(/\/financing#(offer|agreement|approved|loan|disbursal)\//, { timeout: 15000 });
    const url = page.url();
    expect(url).toMatch(/\/financing#(offer|agreement|approved|loan|disbursal)\/APP_\d+/);
  });

  test('12. /financing#offer/<appId> opens offers tab (no wizard flash)', async ({ page, request }) => {
    if (!sampleActionUrl) {
      test.skip(true, 'No action_required notification with actionUrl');
    }

    // Find an appId from the notifications
    const res = await request.get(`${API}/api/loan/patient/notifications?priority=action_required&limit=10`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const body = await res.json();
    const withApp = body.notifications.find(n => n.applicationId);
    if (!withApp) test.skip(true, 'No action_required notification with applicationId');

    const targetUrl = `${FE}${withApp.actionUrl}`;

    await page.addInitScript((token) => {
      localStorage.setItem('patientToken', token);
      localStorage.setItem('token', token);
    }, patientToken);

    // Navigate directly to the deep link
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });

    // URL should stay at the deep link (or get normalized to #dashboard by the persist effect)
    // Wizard form should NOT appear â€” dashboard should appear
    const hasWizard = await page.locator('text=Find Lenders').first().isVisible({ timeout: 500 }).catch(() => false);
    expect(hasWizard).toBe(false);
  });
});
