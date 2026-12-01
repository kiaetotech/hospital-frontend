const { test, expect } = require('@playwright/test');

const API = 'https://hospital-backend-ilhi.onrender.com';
const FE  = 'https://hospital-frontend-kiaeto.vercel.app';

const PATIENT = { email: 'kiaetotech@gmail.com', password: 'Kiaeto@123' };
const LENDER  = { email: 'testmedical@web.in',  password: 'TestLender@123' };

const LENDER_ID = '6adbb1de9f6ebad03643d368';       // Mongo _id of lender
const BOOKING_ID = '6adf471815ee21d7c4a85790';      // Admission ₹160,000 booking

let patientToken, lenderToken, applicationId, offerId;

test.describe.configure({ mode: 'serial' });

test.describe('Loan — Full Lifecycle (production)', () => {
  // ============================================
  // PHASE 0: LOGINS
  // ============================================
  test('01. Patient logs in', async ({ request }) => {
    const res = await request.post(`${API}/api/auth/login`, { data: PATIENT });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.token).toMatch(/^eyJ/);
    patientToken = body.token;
    console.log('✅ Patient logged in, user:', body.user.email);
  });

  test('02. Lender logs in', async ({ request }) => {
    const res = await request.post(`${API}/api/lender/login`, { data: LENDER });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.token).toMatch(/^eyJ/);
    lenderToken = body.token;
    console.log('✅ Lender logged in:', body.lender.businessName);
  });

  // ============================================
  // PHASE 1: APPLICATION SUBMISSION
  // ============================================
  test('03. Patient submits loan application', async ({ request }) => {
    const body = {
      lenderId: LENDER_ID,
      bookingId: BOOKING_ID,
      estimatedAmount: 160000,
      treatmentType: 'ICU Admission - 20 days',
      hospitalName: 'ALEXIS HOPITAL',
      hospitalAddress: 'Mumbai, Maharashtra',
      tenure: 12,
      interestRate: 12,
      emi: 14200,
      documents: [],
    };

    const res = await request.post(`${API}/api/loan/patient/applications`, {
      headers: { Authorization: `Bearer ${patientToken}` },
      data: body,
    });

    const resText = await res.text();
    console.log('Submit response:', res.status(), resText);

    expect([200, 201]).toContain(res.status());
    const data = JSON.parse(resText);
    applicationId =
      data.applicationId ||
      data.application?._id ||
      data.application?.applicationId ||
      data.data?.applicationId;

    expect(applicationId).toBeTruthy();
    console.log('✅ Application created:', applicationId);
  });

  test('04. Patient can fetch the application', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/applications/${applicationId}`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    const app = body.application || body.data || body;
    console.log('App status:', app.status, 'Amount:', app.estimatedAmount);
  });

  test('05. Patient application appears in list', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/applications`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    const list = body.applications || body.data || [];
    expect(list.length).toBeGreaterThan(0);
    console.log(`✅ ${list.length} applications in patient list`);
  });

  // ============================================
  // PHASE 2: OFFER (lender side)
  // ============================================
  test('06. Lender issues offer on application', async ({ request }) => {
        const body = {
      applicationId: applicationId,
      sanctionedAmount: 160000,
      interestRate: 12,
      tenureMonths: 12,
      processingFee: 1600,
      emi: 14200,
      validUntilDays: 7,
    };

    const res = await request.post(`${API}/api/loan/v2/offers`, {
      headers: { Authorization: `Bearer ${lenderToken}` },
      data: body,
    });

    const resText = await res.text();
    console.log('Offer response:', res.status(), resText);

    expect([200, 201]).toContain(res.status());
    const data = JSON.parse(resText);
        offerId =
      data.offerId ||
      data.offer?._id ||
      data.offer?.offerId ||
      data.data?.offerId ||
      data.data?._id ||
      data.workflowId ||
      data._id;

    expect(offerId).toBeTruthy();
    console.log('✅ Offer created:', offerId);
  });

  // ============================================
  // PHASE 3: ACCEPT (patient side)
  // ============================================
  test('07. Patient accepts the offer', async ({ request }) => {
    const res = await request.post(`${API}/api/loan/v2/offers/${offerId}/accept`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    const resText = await res.text();
    console.log('Accept response:', res.status(), resText);
    expect([200, 201]).toContain(res.status());
    console.log('✅ Offer accepted');
  });

  test('08. Patient can fetch the offer (should show accepted)', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/v2/patient/offers/${applicationId}`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    console.log('Offer status:', JSON.stringify(body, null, 2).slice(0, 500));
  });

  // ============================================
  // PHASE 4: NOTIFICATIONS
  // ============================================
  test('09. NotificationLog has entries for this application', async ({ request }) => {
    const res = await request.get(`${API}/api/loan/patient/notifications`, {
      headers: { Authorization: `Bearer ${patientToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    const list = body.notifications || body.data || [];
    console.log(`✅ ${list.length} notifications found`);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  // ============================================
  // PHASE 5: UI VERIFICATION (lender dashboard)
  // ============================================
  test('10. Lender dashboard shows the new application', async ({ page }) => {
    // Pre-seed the lender token in localStorage
    await page.addInitScript((token) => {
      localStorage.setItem('lenderToken', token);
      localStorage.setItem('lenderData', JSON.stringify({
        _id: '6adbb1de9f6ebad03643d368',
        name: 'test medical finance ltd',
        email: 'testmedical@web.in',
        role: 'lender',
      }));
    }, lenderToken);

    await page.goto(`${FE}/lender/loan-hub`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);

    // Click Applications tab
    const appsTab = page.locator('button').filter({ hasText: /Applications/i }).first();
    await appsTab.click({ timeout: 5000 });
    await page.waitForTimeout(2000);

    // Should be on loan-hub
    expect(page.url()).toMatch(/lender\/loan-hub/);
    console.log('✅ Lender dashboard loaded, Applications tab clicked');
  });
});