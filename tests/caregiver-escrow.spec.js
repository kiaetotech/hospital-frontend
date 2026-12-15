// tests/caregiver-escrow.spec.js
const { test, expect } = require('@playwright/test');

const API_URL = 'https://hospital-backend-ilhi.onrender.com';
const stamp = Date.now();
const randomPhone = () => '9' + Math.floor(100000000 + Math.random() * 900000000);

const PATIENT_EMAIL = 'kiaetotech@gmail.com';
const PATIENT_PASSWORD = 'Kiaeto@123';
const CAREGIVER_ID = '6b16de4ca6a6affb51c26683'; // smita patil

test.describe.configure({ mode: 'serial' });

test.describe('E2E Caregiver Escrow', () => {
  let newCaregiverEmail = `e2e-caregiver-${stamp}@example.com`;
  let newCaregiverPhone = randomPhone();
  let patientToken = null;
  let bookingId = null;

  test('01. Caregiver register', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/caregivers/register`, {
      data: {
        name: 'E2E Caregiver',
        gender: 'female',
        phone: newCaregiverPhone,
        email: newCaregiverEmail,
        password: 'TestPass123!',
        address: 'Sakkardara',
        city: 'Nagpur',
        state: 'Maharashtra',
        pincode: '440024',
        specialization: 'elder_care',
        experience: '5',
        qualifications: ['CPR'],
        hourlyRate: '250',
        dailyRate: '1500',
      },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[01] register:', res.status(), JSON.stringify(body).substring(0, 150));
    expect([200, 201]).toContain(res.status());
    expect(body.success).toBe(true);
    expect(body.token).toBeTruthy();
    expect(body.data.caregiver.passwordHash).toBeUndefined();
  });

  test('02. Caregiver login', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/caregivers/login`, {
      data: { email: newCaregiverEmail, password: 'TestPass123!' },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[02] login:', res.status());
    expect(res.status()).toBe(200);
    expect(body.success).toBe(true);
    expect(body.token).toBeTruthy();
  });

  test('03. Patient login', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/auth/login`, {
      data: { email: PATIENT_EMAIL, password: PATIENT_PASSWORD },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[03] patient login:', res.status());
    expect(res.status()).toBe(200);
    expect(body.token).toBeTruthy();
    patientToken = body.token;
  });

    test('04. Patient books caregiver', async ({ request }) => {
    // Cancel existing pending bookings to avoid 409 conflicts from previous runs
    const listRes = await request.get(`${API_URL}/api/caregivers/my-bookings`, {
      headers: { Authorization: `Bearer ${patientToken}` },
      timeout: 60000,
    });
    const listBody = await listRes.json();
    const pending = (listBody.data || []).filter(b => ['pending', 'confirmed'].includes(b.status));
    for (const b of pending) {
      console.log('[04] cancelling old booking:', b._id);
            await request.put(`${API_URL}/api/caregivers/bookings/${b._id}/cancel`, {
        headers: { Authorization: `Bearer ${patientToken}` },
        data: { reason: 'E2E test cleanup' },
        timeout: 60000,
      });
    }

    const res = await request.post(`${API_URL}/api/caregivers/book`, {
      headers: { Authorization: `Bearer ${patientToken}` },
      data: {
        caregiverId: CAREGIVER_ID,
        serviceType: 'personal',
        durationType: 'hourly',
        duration: 2,
        startDate: new Date().toISOString().slice(0, 10),
        startTime: '18:00',
        serviceAddressLine1: 'Sakkardara',
        serviceCity: 'Nagpur',
        serviceState: 'Maharashtra',
        servicePincode: '440024',
        patientName: 'E2E Patient',
        patientPhone: '9999999999',
      },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[04] book:', res.status(), JSON.stringify(body).substring(0, 150));
    expect([200, 201]).toContain(res.status());
    expect(body.success).toBe(true);
    expect(body.data.milestones.length).toBe(1);
    expect(body.data.milestones[0].status).toBe('pending');
    bookingId = body.data._id;
  });

  test('05. Caregiver check-in', async ({ request }) => {
    const loginRes = await request.post(`${API_URL}/api/caregivers/login`, {
      data: { email: 'smita@web.in', password: 'Smitapatil@123' },
      timeout: 60000,
    });
    const smitaToken = (await loginRes.json()).token;

    const res = await request.post(`${API_URL}/api/caregivers/daily-checkin/${bookingId}`, {
      headers: { Authorization: `Bearer ${smitaToken}` },
      data: { lat: 21.1458, lng: 79.0882 },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[05] check-in:', res.status(), JSON.stringify(body).substring(0, 150));
    expect(res.status()).toBe(200);
    expect(body.data.milestones[0].status).toBe('checked_in');
  });

  test('06. Caregiver check-out', async ({ request }) => {
    const loginRes = await request.post(`${API_URL}/api/caregivers/login`, {
      data: { email: 'smita@web.in', password: 'Smitapatil@123' },
      timeout: 60000,
    });
    const smitaToken = (await loginRes.json()).token;

    const res = await request.post(`${API_URL}/api/caregivers/daily-checkout/${bookingId}`, {
      headers: { Authorization: `Bearer ${smitaToken}` },
      data: { lat: 21.1458, lng: 79.0882, tasksCompleted: ['bathing', 'meals'], notes: 'E2E test' },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[06] check-out:', res.status(), JSON.stringify(body).substring(0, 150));
    expect(res.status()).toBe(200);
    expect(body.data.milestones[0].status).toBe('completed');
  });

  test('07. Patient confirm', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/caregivers/confirm-day/${bookingId}`, {
      headers: { Authorization: `Bearer ${patientToken}` },
      data: { milestoneIndex: 0, rating: 5 },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[07] confirm:', res.status(), JSON.stringify(body).substring(0, 150));
    expect(res.status()).toBe(200);
    expect(body.data.milestones[0].familyConfirmed).toBe(true);
    expect(body.data.milestones[0].paymentStatus).toBe('releasable');
  });

  test('08. Caregiver earnings reflect milestone', async ({ request }) => {
    const loginRes = await request.post(`${API_URL}/api/caregivers/login`, {
      data: { email: 'smita@web.in', password: 'Smitapatil@123' },
      timeout: 60000,
    });
    const smitaToken = (await loginRes.json()).token;

    const res = await request.get(`${API_URL}/api/caregivers/earnings`, {
      headers: { Authorization: `Bearer ${smitaToken}` },
      timeout: 60000,
    });
    const body = await res.json();
    console.log('[08] earnings:', res.status());
    expect(res.status()).toBe(200);
    expect(body.data.totalEarned).toBeGreaterThan(0);
  });
});