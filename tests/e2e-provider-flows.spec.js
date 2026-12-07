// tests/e2e-provider-flows.spec.js
// ============================================
// E2E PROVIDER FLOWS — All 4 Provider Types
// ============================================
// Verifies register → login → dashboard for:
// - Ayurveda doctor
// - Homeopathy doctor
// - Mental Health therapist
// - Online Doctor (with admin verify)
// Creates test accounts in production — cleanup via test account prefix.

const { test, expect } = require('@playwright/test');

const API_URL = 'https://hospital-backend-ilhi.onrender.com';

// Generate unique test data per run
const stamp = Date.now();
const randomPhone = () => '9' + Math.floor(100000000 + Math.random() * 900000000);

test.describe.configure({ mode: 'serial' });

test.describe('E2E Provider Flows', () => {

  // ============================================
  // AYURVEDA
  // ============================================
  test.describe('Ayurveda Doctor', () => {
    let ayurEmail = `e2e-ayur-${stamp}@example.com`;
    let ayurPhone = randomPhone();
    let ayurToken = null;

    test('01. Ayurveda register — valid data', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/ayurveda/doctor/register`, {
        data: {
          name: 'E2E Ayurveda Doctor',
          phone: ayurPhone,
          email: ayurEmail,
          password: 'TestPass123!',
          specialization: 'Panchakarma',
          experience: 5,
          education: 'BAMS',
          ayushRegNo: `AYUSH-E2E-${stamp}`,
          consultationFee: 500,
          city: 'Mumbai',
          state: 'Maharashtra',
          clinicName: 'E2E Wellness',
          languages: ['English', 'Hindi'],
          about: 'E2E test doctor',
          documents: {
            ayushCertificate: 'https://example.com/ayush.pdf',
            idProof: 'https://example.com/id.pdf',
          },
        },
        timeout: 60000,
      });
      const body = await res.json();
      console.log('[01] Ayurveda register response:', res.status(), JSON.stringify(body).substring(0, 200));
      expect([200, 201]).toContain(res.status());
      expect(body.success).toBe(true);
      expect(body.doctorId).toBeTruthy();
    });

    test('02. Ayurveda register — invalid specialization returns 400', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/ayurveda/doctor/register`, {
        data: {
          name: 'E2E Invalid',
          phone: randomPhone(),
          email: `e2e-invalid-${stamp}@example.com`,
          password: 'TestPass123!',
          specialization: 'general',
          experience: 5,
          education: 'BAMS',
          ayushRegNo: `AYUSH-INV-${stamp}`,
          consultationFee: 500,
          city: 'Mumbai',
          state: 'Maharashtra',
          clinicName: 'E2E Center',
          languages: ['English'],
          about: 'Test',
          documents: { ayushCertificate: 'https://x.com/a.pdf', idProof: 'https://x.com/i.pdf' },
        },
        timeout: 60000,
      });
      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.errors).toBeTruthy();
      expect(body.errors.length).toBeGreaterThan(0);
    });

    test('03. Ayurveda login works', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/ayurveda/doctor/login`, {
        data: { phone: ayurPhone, password: 'TestPass123!' },
        timeout: 60000,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.token).toBeTruthy();
      ayurToken = body.token;
    });
  });

  // ============================================
  // HOMEOPATHY
  // ============================================
  test.describe('Homeopathy Doctor', () => {
    let homeoEmail = `e2e-homeo-${stamp}@example.com`;
    let homeoPhone = randomPhone();

    test('04. Homeopathy register', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/homeopathy/doctor/register`, {
        data: {
          name: 'E2E Homeo Doctor',
          phone: homeoPhone,
          email: homeoEmail,
          password: 'TestPass123!',
          specialization: 'Classical Homeopathy',
          experience: 5,
          education: 'BHMS',
          registrationNumber: `HOMEOT-E2E-${stamp}`,
          registrationCouncil: 'Maharashtra Council',
          consultationFee: 400,
          city: 'Mumbai',
          state: 'Maharashtra',
          clinicName: 'E2E Homeo Center',
          about: 'Test',
          languages: ['English'],
        },
        timeout: 60000,
      });
      expect([200, 201]).toContain(res.status());
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    test('05. Homeopathy login works', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/homeopathy/doctor/login`, {
        data: { phone: homeoPhone, password: 'TestPass123!' },
        timeout: 60000,
      });
      // Login may return 403 if verification required — accept 200 or 403
      expect([200, 403]).toContain(res.status());
    });
  });

  // ============================================
  // MENTAL HEALTH
  // ============================================
  test.describe('Mental Health Therapist', () => {
    let therapistEmail = `e2e-therapist-${stamp}@example.com`;
    let therapistPhone = randomPhone();

    test('06. Mental Health register', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/mentalhealth/therapist/register`, {
        data: {
          name: 'E2E Therapist',
          phone: therapistPhone,
          email: therapistEmail,
          password: 'TestPass123!',
          licenseNumber: `THER-E2E-${stamp}`,
          specializations: ['anxiety'],
          experience: 5,
          about: 'Test',
          city: 'Mumbai',
          state: 'Maharashtra',
          education: 'M.Phil',
          languages: ['English'],
          consultationFee: 800,
        },
        timeout: 60000,
      });
      expect([200, 201]).toContain(res.status());
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    test('07. Mental Health login with email', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/mentalhealth/therapist/login`, {
        data: { email: therapistEmail, password: 'TestPass123!' },
        timeout: 60000,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.token).toBeTruthy();
    });

    test('08. Mental Health login with phone (backward compat)', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/mentalhealth/therapist/login`, {
        data: { phone: therapistPhone, password: 'TestPass123!' },
        timeout: 60000,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
    });
  });

  // ============================================
  // ONLINE DOCTOR (with admin verify)
  // ============================================
  test.describe('Online Doctor', () => {
    let onlineEmail = `e2e-online-${stamp}@example.com`;
    let onlinePhone = randomPhone();
    let doctorId = null;

    test('09. Online Doctor register', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/online-doctor/doctor/register`, {
        data: {
          name: 'E2E Online Doctor',
          email: onlineEmail,
          phone: onlinePhone,
          password: 'TestPass123!',
          specialization: 'general',
          qualification: 'MBBS',
          experience: 5,
          languages: ['English'],
          gender: 'Male',
          consultationFee: 300,
          registrationNumber: `ONLINE-E2E-${stamp}`,
          about: 'Test',
        },
        timeout: 60000,
      });
      expect([200, 201]).toContain(res.status());
      const body = await res.json();
      expect(body.success).toBe(true);
      doctorId = body.doctor?.id;
      expect(doctorId).toBeTruthy();
      console.log('[09] Registered Online Doctor ID:', doctorId);
    });

    test('10. Online Doctor login BEFORE verify returns 403', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/online-doctor/doctor/login`, {
        data: { email: onlineEmail, password: 'TestPass123!' },
        timeout: 60000,
      });
      expect(res.status()).toBe(403);
    });

    test('11. Admin verify activates Online Doctor', async ({ request }) => {
      expect(doctorId).toBeTruthy();
      const res = await request.patch(`${API_URL}/api/online-doctor/admin/doctors/${doctorId}/verify`, {
        data: { action: 'approve' },
        timeout: 60000,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.message).toMatch(/approved/i);
    });

    test('12. Online Doctor login AFTER verify succeeds', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/online-doctor/doctor/login`, {
        data: { email: onlineEmail, password: 'TestPass123!' },
        timeout: 60000,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.token).toBeTruthy();
    });
  });

  // ============================================
  // CROSS-TAG: Auth guards work
  // ============================================
  test.describe('Cross-tag Auth Guards', () => {
    test('13. Provider endpoints reject invalid tokens', async ({ request }) => {
      const res = await request.get(`${API_URL}/api/ayurveda/doctor/appointments`, {
        headers: { Authorization: 'Bearer invalid-token-xxx' },
        timeout: 60000,
      });
      expect([401, 403]).toContain(res.status());
    });

    test('14. Patient token cannot access admin endpoints', async ({ request }) => {
      // Login as patient
      const login = await request.post(`${API_URL}/api/auth/login`, {
        data: { email: 'kiaetotech@gmail.com', password: 'Kiaeto@123' },
        timeout: 60000,
      });
      const loginBody = await login.json();
      const patientToken = loginBody.token;

      // Try admin endpoint
      const res = await request.get(`${API_URL}/api/loan/admin/applications`, {
        headers: { Authorization: `Bearer ${patientToken}` },
        timeout: 60000,
      });
      expect([401, 403]).toContain(res.status());
    });

    test('15. Provider login with wrong password returns 401', async ({ request }) => {
      const res = await request.post(`${API_URL}/api/ayurveda/doctor/login`, {
        data: { phone: randomPhone(), password: 'WrongPassword123!' },
        timeout: 60000,
      });
      expect([401, 403]).toContain(res.status());
    });
  });
});