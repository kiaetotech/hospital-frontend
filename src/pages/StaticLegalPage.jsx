import React from 'react';

const CONTENT = {
  about: {
    title: 'About DietCare',
    body: [
      'DietCare is a HospitalHub nutrition platform offering personalised Indian meal planning, food intelligence and clinical nutrition support.',
      'DietCare combines an in-house nutrition engine, verified Indian food catalogue, professional review workflow and optional AI assistance. It does not diagnose, treat or cure medical conditions.',
      'HospitalHub is a healthcare marketplace connecting patients, hospitals, doctors, diagnostics, wellness services and other care providers across India.'
    ]
  },
  contact: {
    title: 'Contact Us',
    body: [
      'For questions about DietCare, your account, membership or a complaint, please use the Support section inside your DietCare dashboard.',
      'For general HospitalHub enquiries, write to support@hospitalhub.in.',
      'Response time: within 2 business days for general queries; within 24 hours for payment-related issues.'
    ]
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'This Privacy Policy describes how HospitalHub collects, stores and processes personal information when you use DietCare, in line with the Digital Personal Data Protection Act, 2023 (DPDP Act).',
      'Data we collect: account information (name, email, phone), health profile details you provide, meal and nutrition logs, membership and payment records, and camera scan metadata (frames are processed on your device and not stored).',
      'Purpose: to provide personalised meal planning, safety screening, professional review, membership services and customer support.',
      'Consent: DietCare requests explicit, purpose-specific consent for clinical health data processing and AI features. You can grant or withdraw consent from the Clinical Hub in your dashboard.',
      'Your rights under DPDP: access, correction, erasure, grievance redressal. You can request a data export or deletion from the Clinical Hub.',
      'Retention: personal data is retained only as long as necessary to provide the service and comply with legal obligations.',
      'Contact for privacy matters: dpo@hospitalhub.in.'
    ]
  },
  'nutrition-disclaimer': {
    title: 'Nutrition Disclaimer',
    body: [
      'DietCare provides general nutrition education, meal planning and food intelligence services. DietCare does not diagnose, treat, cure or prevent any medical condition.',
      'For diagnosed conditions, pregnancy, kidney disease, eating disorders or medication interactions, DietCare routes your plan to a verified professional for review before use.',
      'The AI Nutrition Coach and AI Food Scanner are educational tools. They do not replace advice from your doctor, dietitian or other qualified health professional.',
      'Weekly camera presence checks are an optional wellness feature. They do not measure pulse, blood pressure, oxygen or glucose and are not a medical device.',
      'If you have a medical emergency, contact your doctor or emergency services immediately.'
    ]
  },
  'refund-policy': {
    title: 'Refund Policy',
    body: [
      'DietCare memberships are billed in advance for the chosen period (Monthly, Quarterly or Yearly).',
      'If you cancel renewal before the next billing date, your paid access continues until the expiry date; no further charge is raised.',
      'If a duplicate payment or an accidental double charge occurs, raise a complaint from the Support section. Verified duplicates are refunded to the original payment method within 7–10 business days.',
      'Dietitian/Nutritionist consultation fees: if a booked consultation is cancelled by the patient before the scheduled time, a full refund is initiated. No-shows are not refunded. If the professional cannot attend, the consultation is rescheduled or fully refunded.',
      'For refund queries, use the Support section or email support@hospitalhub.in.'
    ]
  }
};

export default function StaticLegalPage({ page }) {
  const c = CONTENT[page];
  if (!c) return <main style={{ padding: '40px 20px', maxWidth: 820, margin: '0 auto' }}><h1>Page not found</h1></main>;
  return (
    <main style={{ padding: '40px 20px', maxWidth: 820, margin: '0 auto', color: '#172820', fontFamily: 'Inter, system-ui, sans-serif', lineHeight: 1.75 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>{c.title}</h1>
      {c.body.map((p, i) => <p key={i} style={{ marginBottom: 16, fontSize: 15 }}>{p}</p>)}
      <p style={{ marginTop: 30, fontSize: 12, color: '#94a3b8' }}>Last updated: January 2027</p>
    </main>
  );
}