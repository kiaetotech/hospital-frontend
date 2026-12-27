import axios from 'axios';

// ============================================
// AXIOS INSTANCE
// ============================================

const api = axios.create({
  baseURL: 'https://hospital-backend-ilhi.onrender.com/api'
});

// ============================================
// ROLE-AWARE TOKEN SELECTION (Multi-role support)
// ============================================
const getTokenForCurrentContext = () => {
  const path = window.location.pathname;

  if (path.startsWith('/ambulance/driver')) {
    return sessionStorage.getItem('token') || sessionStorage.getItem('driverToken');
  }
  if (path.startsWith('/admin')) {
    return localStorage.getItem('adminToken');
  }
    if (path.startsWith('/ayurveda/doctor/')) {
    return localStorage.getItem('doctorToken');
  }
    if (path.startsWith('/homeopathy/doctor/')) {
    return localStorage.getItem('homeopathyDoctorToken');
  }
  if (path.startsWith('/homeopathy/center/dashboard')) {
    return localStorage.getItem('homeopathyCenterToken');
  }
  if (path.startsWith('/homeopathy/pharmacy/dashboard')) {
    return localStorage.getItem('pharmacyToken');
  }
    // Patient-facing booking URLs — use patient token, not center token
  if (path.match(/^\/homeopathy\/center\/[^/]+\/book\//)) {
    return localStorage.getItem('token');
  }
  if (path.startsWith('/homeopathy/center/')) {
    return localStorage.getItem('homeopathyCenterToken');
  }
  if (path.startsWith('/homeopathy/pharmacy/')) {
    return localStorage.getItem('pharmacyToken');
  }

  if (path.startsWith('/homeopathy-legacy/')) {
    return localStorage.getItem('homeopathyDoctorToken') || localStorage.getItem('providerToken');
  }

  // Center token ONLY for center-owner pages, NOT patient-facing booking pages
  // Patient booking URL: /ayurveda/center/:centerId/book/:packageId  → must use patient token
  const isCenterOwnerPage =
    path === '/ayurveda/center/dashboard' ||
    path.startsWith('/ayurveda/center/dashboard/') ||
    path === '/ayurveda/center/profile' ||
    path === '/ayurveda/center/bookings' ||
    path === '/ayurveda/center/packages' ||
    path === '/ayurveda/center/settings' ||
    path.startsWith('/ayurveda/wellness-center');
  if (isCenterOwnerPage) {
    return localStorage.getItem('centerToken');
  }
  if (path.startsWith('/ambulance/dashboard') || path.startsWith('/ambulance/login')) {
    return localStorage.getItem('providerToken');
  }
  if (path.startsWith('/hospital/dashboard') || path.startsWith('/hospital/provider')) {
    return localStorage.getItem('providerToken');
  }
  if (path.startsWith('/diagnostics/dashboard')) {
    return localStorage.getItem('providerToken');
  }
    if (path.startsWith('/caregiver/dashboard')) {
    return localStorage.getItem('caregiverToken');
  }
  if (path.startsWith('/mentalhealth/therapist')) {
    return localStorage.getItem('therapistToken');
  }
  if (path.startsWith('/online-doctor/dashboard')) {
    return localStorage.getItem('onlineDoctorToken');
  }
  if (path.startsWith('/lender')) {
    return localStorage.getItem('lenderToken');
  }
  if (path.startsWith('/insurance/company')) {
    return localStorage.getItem('insuranceToken');
  }
  if (path.startsWith('/corporate/hr')) {
    return localStorage.getItem('corporateToken');
  }
  if (path.startsWith('/employee/')) {
    return localStorage.getItem('employeeToken');
  }

  // Patient default
  return localStorage.getItem('token');
};

api.interceptors.request.use((config) => {
  // Respect explicit Authorization header (for special cases)
  if (config.headers.Authorization) return config;

  const token = getTokenForCurrentContext();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// RESPONSE INTERCEPTOR - FIXED
// ============================================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status !== 401) return Promise.reject(error);

    const path = window.location.pathname;

    // Skip redirects when already on auth pages
    if (path.includes('/login') || path.includes('/register')) {
      return Promise.reject(error);
    }

    // Clear only the CURRENT role's tokens, then redirect to its login
        if (path.startsWith('/ayurveda/doctor/')) {
      localStorage.removeItem('doctorToken');
      localStorage.removeItem('doctor');
      window.location.href = '/ayurveda/doctor/login';
    } else if (path.startsWith('/homeopathy/doctor/')) {
      localStorage.removeItem('homeopathyDoctorToken');
      localStorage.removeItem('doctor');
      window.location.href = '/homeopathy/doctor/login';
    } else if (path.startsWith('/homeopathy/center/dashboard')) {
      localStorage.removeItem('homeopathyCenterToken');
      localStorage.removeItem('center');
      window.location.href = '/homeopathy/center/login';
    } else if (path.startsWith('/homeopathy/pharmacy/dashboard')) {
      localStorage.removeItem('pharmacyToken');
      localStorage.removeItem('pharmacy');
      window.location.href = '/homeopathy/pharmacy/login';
    } else if (
      path === '/ayurveda/center/dashboard' ||
      path.startsWith('/ayurveda/center/dashboard/') ||
      path === '/ayurveda/center/profile' ||
      path === '/ayurveda/center/bookings' ||
      path === '/ayurveda/center/packages' ||
      path === '/ayurveda/center/settings' ||
      path.startsWith('/ayurveda/wellness-center')
    ) {
      localStorage.removeItem('centerToken');
      localStorage.removeItem('center');
      window.location.href = '/ayurveda/center/login';
    } else if (path.startsWith('/admin')) {
      localStorage.removeItem('adminToken');
      window.location.href = '/admin/login';
    } else if (path.startsWith('/ambulance/driver')) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('driverToken');
      window.location.href = '/ambulance/driver/login';
    } else if (path.startsWith('/ambulance/dashboard')) {
      localStorage.removeItem('providerToken');
      window.location.href = '/ambulance/login';
    } else if (path.startsWith('/hospital/dashboard')) {
      localStorage.removeItem('providerToken');
      window.location.href = '/hospital/login';
    } else if (path.startsWith('/diagnostics/dashboard')) {
      localStorage.removeItem('providerToken');
      window.location.href = '/diagnostics/login';
    } else if (path.startsWith('/caregiver/dashboard')) {
      localStorage.removeItem('caregiverToken');
      localStorage.removeItem('caregiverData');
      window.location.href = '/caregiver/login';
    } else if (path.startsWith('/mentalhealth/therapist')) {
      localStorage.removeItem('therapistToken');
      window.location.href = '/mentalhealth/therapist/login';
    } else if (path.startsWith('/online-doctor/dashboard')) {
      localStorage.removeItem('onlineDoctorToken');
      window.location.href = '/online-doctor/login';
    } else if (path.startsWith('/lender')) {
      localStorage.removeItem('lenderToken');
      window.location.href = '/lender/login';
    } else if (path.startsWith('/insurance/company')) {
      localStorage.removeItem('insuranceToken');
      window.location.href = '/insurance/company/login';
    } else if (path.startsWith('/corporate/hr')) {
      localStorage.removeItem('corporateToken');
      window.location.href = '/corporate/hr/login';
    } else if (path.startsWith('/employee/')) {
      localStorage.removeItem('employeeToken');
      window.location.href = '/employee/login';
    } else {
      // Patient default
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH
// ============================================

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data);
export const getPatientProfile = () => api.get('/auth/patient/profile');
export const updatePatientProfile = (data) => api.put('/auth/patient/profile', data);

// ============================================
// HOSPITALS
// ============================================

export const searchHospitals = (params) => api.get('/hospitals/search', { params });
export const getHospitalById = (id) => api.get(`/hospitals/${id}`);
export const getHospitals = (params) => api.get('/hospitals', { params });
export const getHospitalDoctors = (hospitalId) => api.get(`/hospitals/${hospitalId}/doctors`);
export const getDoctorsBySpecialization = (hospitalId, specialization) => api.get(`/hospitals/${hospitalId}/doctors`, { params: { specialization } });
export const getHospitalSchemes = (hospitalId) => api.get(`/hospitals/${hospitalId}/schemes`);
export const getHospitalFacilities = (hospitalId) => api.get(`/hospitals/${hospitalId}/facilities`);
export const getHospitalReviews = (hospitalId, params) => api.get(`/hospitals/${hospitalId}/reviews`, { params });
export const getHospitalBedStatus = (hospitalId) => api.get(`/hospitals/${hospitalId}/bed-status`);
export const getNearbyHospitals = (lat, lng, radius = 50) => api.get('/hospitals/search', { params: { lat, lng, radius } });
export const emergencySearch = (params) => api.get('/hospitals/search', { params: { ...params, emergency: 'true' } });
export const searchByScheme = (scheme, params = {}) => api.get('/hospitals/search', { params: { ...params, scheme } });
export const searchByInsurance = (insurance, params = {}) => api.get('/hospitals/search', { params: { ...params, insurance } });
export const bookOPD = (data) => api.post('/hospitals/book-opd', data);
export const bookAdmission = (data) => api.post('/hospitals/book-admission', data);
export const updateBedStatus = (hospitalId, data) => api.put(`/hospitals/${hospitalId}/bed-status`, data);
export const whatsappBedUpdate = (data) => api.post('/hospitals/whatsapp-update', data);
export const uploadDoctorsExcel = (hospitalId, file) => { const f = new FormData(); f.append('file', file); return api.post(`/hospitals/${hospitalId}/upload-doctors`, f, { headers: { 'Content-Type': 'multipart/form-data' } }); };
export const uploadHospitalDataExcel = (hospitalId, file) => { const f = new FormData(); f.append('file', file); return api.post(`/hospitals/${hospitalId}/upload-data`, f, { headers: { 'Content-Type': 'multipart/form-data' } }); };
export const downloadDoctorTemplate = () => api.get('/hospitals/template/download', { responseType: 'blob' });
export const updateHospitalProfile = (hospitalId, data) => api.put(`/hospitals/${hospitalId}`, data);
export const updateHospitalSchemes = (hospitalId, data) => api.put(`/hospitals/${hospitalId}/schemes`, data);
export const updateHospitalInsurance = (hospitalId, data) => api.put(`/hospitals/${hospitalId}/insurance`, data);
export const updateHospitalFacilities = (hospitalId, data) => api.put(`/hospitals/${hospitalId}/facilities`, data);
export const addDoctor = (hospitalId, data) => api.post(`/hospitals/${hospitalId}/doctors`, data);
export const updateDoctor = (hospitalId, doctorId, data) => api.put(`/hospitals/${hospitalId}/doctors/${doctorId}`, data);
export const removeDoctor = (hospitalId, doctorId) => api.delete(`/hospitals/${hospitalId}/doctors/${doctorId}`);
export const getHospitalDashboardStats = () => api.get('/hospitals/dashboard/stats');
export const getHospitalBookings = (params) => api.get('/hospitals/bookings', { params });
export const getHospitalAnalytics = (params) => api.get('/hospitals/analytics', { params });
export const getBulkHospitalStatus = (hospitalIds) => api.post('/hospital-status/bulk', { hospitalIds });
export const reportHospitalWaitTime = (hospitalId, waitMinutes) => api.post(`/hospital-status/${hospitalId}/wait-time`, { waitMinutes });

// ============================================
// AMBULANCE
// ============================================

export const emergencyDispatch = (data) => api.post('/ambulance/emergency-dispatch', data);
export const acceptEmergency = (bookingId, data) => api.post(`/ambulance/accept-emergency/${bookingId}`, data);
export const ambulanceTripStart = (bookingId) => api.post(`/ambulance/trip-start/${bookingId}`);
export const ambulancePatientOnboard = (bookingId, data) => api.post(`/ambulance/patient-onboard/${bookingId}`, data);
export const ambulanceArrivedHospital = (bookingId, data) => api.post(`/ambulance/arrived-hospital/${bookingId}`, data);
export const ambulanceTripComplete = (bookingId, data) => api.post(`/ambulance/trip-complete/${bookingId}`, data);
export const ambulanceCancelEmergency = (bookingId, data) => api.post(`/ambulance/cancel-emergency/${bookingId}`, data);
export const ambulanceUpdateLocation = (data) => api.post('/ambulance/update-location', data);
export const getNearbyAmbulances = (params) =>
  api.get('/ambulance/nearby-ambulances', {
    params
  });
export const getActiveEmergency = (bookingId) => api.get(`/ambulance/active-emergency/${bookingId}`);
export const getSurgeCheck = (params) => api.get('/ambulance/surge-check', { params });
export const scheduleTransport = (data) => api.post('/ambulance/schedule-transport', data);
export const getScheduledBookings = () => api.get('/ambulance/scheduled-bookings');
export const getAmbulanceBookings = (params) => api.get('/ambulance/my-bookings', { params });
export const getAmbulanceBookingById = (bookingId) => api.get(`/ambulance/booking/${bookingId}`);
export const getTripSheet = (bookingId) => api.get(`/ambulance/trip-sheet/${bookingId}`);
export const getDriverDashboard = (params = {}) => api.get('/ambulance/driver/dashboard', { params });
export const toggleDriverAvailability = (data) => api.post('/ambulance/driver/toggle-availability', data);
export const getDriverTripHistory = (params) => api.get('/ambulance/driver/trip-history', { params });
export const getAmbulanceFareEstimate = (params) => api.get('/ambulance/fare-estimate', { params });
export const getEmergencyContacts = () => api.get('/ambulance/emergency-contacts');
export const updateEmergencyContacts = (data) => api.post('/ambulance/emergency-contacts', data);
export const sendSOSSMS = (data) => api.post('/ambulance/send-sos-sms', data);
export const notifyHospital = (data) => api.post('/ambulance/notify-hospital', data);
export const getAmbulances = (params) => api.get('/ambulance', { params });
export const bookAmbulance = (data) => api.post('/ambulance/book', data);
export const trackAmbulance = (bookingId) => api.get(`/ambulance/track/${bookingId}`);

// ============================================
// CAREGIVERS
// ============================================

export const getCaregivers = (params) => api.get('/caregivers', { params });
export const getCaregiverById = (id) => api.get(`/caregivers/${id}`);
export const getAICaregiverMatch = (data) => api.post('/caregivers/ai-match', data);
export const getCaregiverSuggestions = (query) => api.get('/caregivers/suggestions', { params: { q: query } });
export const caregiverLogin = (data) => api.post('/caregivers/login', data);
export const caregiverRegister = (data) => api.post('/caregivers/register', data);
export const getCaregiverProfile = () => api.get('/caregivers/profile/me');
export const getCaregiverUnreadCount = () => api.get('/caregivers/me/notes/unread-count');
export const markCaregiverNotesRead = () => api.put('/caregivers/me/notes/read');
export const replyToAdminNote = (data) => api.post('/caregivers/me/reply', data);
export const getCaregiverEarnings = () => api.get('/caregivers/earnings');
export const getCaregiverSettlements = () => api.get('/caregivers/settlements');
export const requestCaregiverSettlement = (data) => api.post('/caregivers/settlements/request', data);
export const uploadCaregiverFile = (formData) => api.post('/caregivers/me/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const getCaregiverAdminNotes = () => api.get('/caregivers/me/notes');
export const updateCaregiverProfile = (data) => api.post('/caregivers/profile', data);
export const bookCaregiver = (data) => api.post('/caregivers/book', data);
export const getMyCaregiverBookings = () => api.get('/caregivers/my-bookings');
export const getCaregiverDashboard = () => api.get('/caregivers/dashboard/stats');
export const toggleCaregiverAvailability = (data) => api.put('/caregivers/availability', data);
export const checkinCaregiver = (bookingId, data) => api.post(`/caregivers/checkin/${bookingId}`, data);
export const checkoutCaregiver = (bookingId, data) => api.post(`/caregivers/checkout/${bookingId}`, data);
export const rateCaregiver = (bookingId, data) => api.post(`/caregivers/rate/${bookingId}`, data);

// ============================================
// DIAGNOSTICS
// ============================================

export const getDiagnostics = (params) => api.get('/diagnostics', { params });
export const getTests = (params) => api.get('/diagnostics/tests', { params });
export const getTestById = (id) => api.get(`/diagnostics/tests/${id}`);
export const getHealthPackages = (params) => api.get('/diagnostics/packages', { params });
export const getPackageById = (id) => api.get(`/diagnostics/packages/${id}`);
export const compareProviders = (testId, params) => api.get(`/diagnostics/compare/${testId}`, { params });
export const bookLabTest = (data) => api.post('/diagnostics/book', data);
export const getLabReports = (bookingId) => api.get(`/diagnostics/reports/${bookingId}`);
export const createCustomPackage = (data) => api.post('/diagnostics/custom-package', data);

// ============================================
// BOOKINGS
// ============================================

export const getMyBookings = (params) => api.get('/bookings/my-bookings', { params });
export const getBookingById = (id) => api.get(`/bookings/${id}`);
export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`);
export const getBookingStatus = (id) => api.get(`/bookings/${id}/status`);

// ============================================
// PAYMENT
// ============================================

export const createPaymentOrder = (data) => api.post('/payment/create-order', data);
export const verifyPayment = (data) => api.post('/payment/verify', data);
export const getPaymentStatus = (orderId) => api.get(`/payment/status/${orderId}`);

// ============================================
// REVIEWS
// ============================================

export const getReviews = (params) => api.get('/reviews', { params });
export const createReview = (data) => api.post('/reviews', data);
export const updateReview = (id, data) => api.put(`/reviews/${id}`, data);
export const deleteReview = (id) => api.delete(`/reviews/${id}`);

// ============================================
// ADMIN
// ============================================

export const getDashboardStats = () => api.get('/admin/stats');
export const getUsers = (params) => api.get('/admin/users', { params });
export const updateUser = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

// ============================================
// UPLOAD
// ============================================

export const uploadFile = (file, folder) => { const f = new FormData(); f.append('file', file); f.append('folder', folder); return api.post('/upload', f); };
export const uploadMultipleFiles = (files, folder) => { const f = new FormData(); files.forEach(file => f.append('files', file)); f.append('folder', folder); return api.post('/upload/multiple', f); };

// ============================================
// AYURVEDA
// ============================================

export const getAyurvedaDoctors = (params) => api.get('/ayurveda/doctors', { params });
export const getAyurvedaDoctorById = (id) => api.get(`/ayurveda/doctors/${id}`);
export const getPanchakarmaCenters = (params) => api.get('/ayurveda/centers', { params });
export const getPanchakarmaCenterById = (id) => api.get(`/ayurveda/centers/${id}`);
export const bookAyurvedaConsultation = (data) => api.post('/ayurveda/book-consultation', data);
export const bookPanchakarmaPackage = (data) => api.post('/ayurveda/book-panchakarma', data);
export const getAyurvedaPrescription = (id) => api.get(`/ayurveda/prescriptions/${id}`);
export const submitAyurvedaPrescription = (data) => api.post('/ayurveda/prescriptions', data);
export const getAyurvedaReports = (params) => api.get('/ayurveda/reports', { params });
export const takePrakritiQuiz = (data) => api.post('/ayurveda/prakriti-quiz', data);
export const getPrakritiResult = (id) => api.get(`/ayurveda/prakriti-result/${id}`);

// ============================================
// AYURVEDA PRODUCTS & PANCHAKARMA
// ============================================

export const getAyurvedaProducts = (params) => api.get('/ayurveda/products', { params });
export const getAyurvedaProductById = (id) => api.get(`/ayurveda/products/${id}`);
export const getProductsByPrakriti = (prakritiType) => api.get(`/ayurveda/products/prakriti/${prakritiType}`);
export const getPanchakarmaProgress = (bookingId) => api.get(`/ayurveda/panchakarma-progress/${bookingId}`);
export const updatePanchakarmaLog = (bookingId, data) => api.put(`/ayurveda/panchakarma-progress/${bookingId}`, data);
export const getSeasonalRecommendations = () => api.get('/ayurveda/seasonal-recommendations');

// ============================================
// HOMEOPATHY
// ============================================

export const getHomeopathyDoctors = (params) => api.get('/homeopathy/doctors', { params });
export const getHomeopathyDoctorById = (id) => api.get(`/homeopathy/doctors/${id}`);
export const getNaturopathyCenters = (params) => api.get('/homeopathy/naturopathy', { params });
export const getPharmacyProducts = (params) => api.get('/homeopathy/pharmacy', { params });
export const bookHomeopathyConsultation = (data) => api.post('/homeopathy/book-consultation', data);
export const orderHomeopathyMedicine = (data) => api.post('/homeopathy/order-medicine', data);
export const getHomeopathyPrescription = (id) => api.get(`/homeopathy/prescriptions/${id}`);

// ============================================
// INSURANCE
// ============================================

export const getInsurancePlans = (params) => api.get('/insurance/plans', { params });
export const getFeaturedPlans = () => api.get('/insurance/plans/featured');
export const getPopularPlans = () => api.get('/insurance/plans/popular');
export const getInsurancePlanById = (id) => api.get(`/insurance/plans/${id}`);
export const getInsuranceCompanies = () => api.get('/insurance/companies');
export const calculatePremium = (data) => api.post('/insurance/calculate-premium', data);
export const applyInsurance = (data) => api.post('/insurance/apply', data);
export const verifyInsurancePayment = (data) => api.post('/insurance/verify-payment', data);
export const getMyPolicies = () => api.get('/insurance/my-policies');
export const getPolicyById = (id) => api.get(`/insurance/my-policies/${id}`);
export const cancelPolicy = (id, data) => api.post(`/insurance/cancel-policy/${id}`, data);
export const downloadPolicy = (id) => api.get(`/insurance/download-policy/${id}`);
export const submitClaim = (data) => api.post('/insurance/claims', data);
export const getClaims = (policyId) => api.get(`/insurance/claims/${policyId}`);
export const getClaimById = (policyId, claimId) => api.get(`/insurance/claims/${policyId}/${claimId}`);
export const getInsuranceStats = () => api.get('/insurance/stats');

// ============================================
// OTP
// ============================================

export const sendOTP = (data) => api.post('/otp/send', data);
export const verifyOTP = (data) => api.post('/otp/verify', data);
export const resendOTP = (data) => api.post('/otp/resend', data);
export const getOTPStatus = (params) => api.get('/otp/status', { params });

// ============================================
// INSURANCE ADMIN
// ============================================

export const getInsuranceCompaniesAdmin = (params) => api.get('/insurance-admin/companies', { params });
export const verifyInsuranceCompany = (id, data) => api.put(`/insurance-admin/companies/${id}/verify`, data);
export const getInsuranceCompanyDetails = (id) => api.get(`/insurance-admin/companies/${id}`);
export const createInsurancePlan = (data) => api.post('/insurance-admin/plans', data);
export const updateInsurancePlan = (id, data) => api.put(`/insurance-admin/plans/${id}`, data);
export const toggleInsurancePlanStatus = (id) => api.patch(`/insurance-admin/plans/${id}/toggle-status`);
export const deleteInsurancePlan = (id) => api.delete(`/insurance-admin/plans/${id}`);
export const getPoliciesAdmin = (params) => api.get('/insurance-admin/policies', { params });
export const getPolicyDetailsAdmin = (id) => api.get(`/insurance-admin/policies/${id}`);
export const getPendingSettlements = () => api.get('/insurance-admin/settlements/pending');
export const processSettlements = (data) => api.post('/insurance-admin/settlements/process', data);
export const getSalesReport = (params) => api.get('/insurance-admin/reports/sales', { params });
export const getCommissionReport = (params) => api.get('/insurance-admin/reports/commission', { params });
export const getSummaryReport = () => api.get('/insurance-admin/reports/summary');

// ============================================
// LOAN
// ============================================

export const applyLoan = (data) => api.post('/loan/patient/apply', data);
export const getLoanApplications = (params) => api.get('/loan/patient/applications', { params });
export const getLoanApplicationById = (id) => api.get(`/loan/patient/applications/${id}`);
export const getLenderDashboard = () => api.get('/loan/lender/dashboard');
export const getLenderApplications = (params) => api.get('/loan/lender/applications', { params });
export const updateLenderApplication = (id, data) => api.put(`/loan/lender/applications/${id}`, data);
export const getAdminLoans = (params) => api.get('/loan/admin/loans', { params });
export const updateAdminLoan = (id, data) => api.put(`/loan/admin/loans/${id}`, data);

// ============================================
// LENDER
// ============================================

export const lenderLogin = (data) => api.post('/lender/auth/login', data);
export const lenderRegister = (data) => api.post('/lender/auth/register', data);
export const getLenderProfile = () => api.get('/lender/profile');
export const updateLenderProfile = (data) => api.put('/lender/profile', data);
export const getLenderStats = () => api.get('/lender/stats');

// ============================================
// PROVIDER
// ============================================

export const providerLogin = (data) => api.post('/provider-auth/login', data);
export const providerRegister = (data) => api.post('/provider-auth/register', data);
export const getProviderProfile = () => api.get('/provider-auth/profile');
export const updateProviderProfile = (data) => api.put('/provider-auth/profile', data);
export const getProviderStats = () => api.get('/provider-auth/stats');

// ============================================
// ONLINE DOCTOR
// ============================================

export const searchOnlineDoctors = (params) => api.get('/online-doctor/search', { params });
export const getFeaturedOnlineDoctors = () => api.get('/online-doctor/doctors/featured');
export const getOnlineDoctorById = (id) => api.get(`/online-doctor/doctor/${id}`);
export const getDoctorPricing = (doctorId, patientId) => api.get(`/online-doctor/${doctorId}/pricing${patientId ? `?patientId=${patientId}` : ''}`);
export const bookOnlineConsult = (data) => api.post('/online-doctor/book', data);
export const getOnlineConsultations = () => api.get('/online-doctor/my-bookings');
export const getOnlineConsultById = (id) => api.get(`/online-doctor/booking/${id}`);
export const cancelOnlineConsult = (id, reason) => api.put(`/online-doctor/booking/${id}/cancel`, { reason });
export const submitOnlineReview = (data) => api.post('/online-doctor/review', data);
export const onlineDoctorRegister = (data) => api.post('/online-doctor/doctor/register', data);
export const onlineDoctorLogin = (data) => api.post('/online-doctor/doctor/login', data);
export const getOnlineDoctorProfile = () => api.get('/online-doctor/doctor/profile');
export const updateOnlineDoctorProfile = (data) => api.put('/online-doctor/doctor/profile', data);
export const updateOnlineDoctorAvailability = (data) => api.put('/online-doctor/doctor/availability', data);
export const getOnlineDoctorDashboard = () => api.get('/online-doctor/doctor/dashboard');
export const getDoctorFeeSettings = () => api.get('/online-doctor/fee-settings');
export const updateDoctorFeeSettings = (data) => api.put('/online-doctor/fee-settings', data);
export const getPendingOnlineDoctors = () => api.get('/online-doctor/admin/doctors/pending');
export const getAllOnlineDoctors = () => api.get('/online-doctor/admin/doctors');
export const verifyOnlineDoctor = (id, data) => api.put(`/online-doctor/admin/doctor/${id}/verify`, data);
export const autoGenerateSlots = (data) => api.post('/online-doctor/doctor/auto-generate-slots', data);
export const getDoctorAnalytics = (params) => api.get('/online-doctor/doctor/analytics', { params });
export const sendConsultReminder = (data) => api.post('/online-doctor/send-reminder', data);
export const savePrescription = (data) => api.post('/online-doctor/prescription', data);
export const completeConsultation = (id) => api.put(`/online-doctor/booking/${id}/complete`);
export const doctorForgotPassword = (data) => api.post('/online-doctor/doctor/forgot-password', data);
export const doctorResetPassword = (token, data) => api.post(`/online-doctor/doctor/reset-password/${token}`, data);
export const doctorSendOTP = (data) => api.post('/online-doctor/doctor/send-otp', data);
export const doctorVerifyOTP = (data) => api.post('/online-doctor/doctor/verify-otp', data);

// ============================================
// CORPORATE
// ============================================

export const registerCompany = (data) => api.post('/corporate/company/register', data);
export const employeeBook = (data) => api.post('/corporate/employee/book', data);

// Global Search
export const globalSearch = (query, limit = 20) => api.get(`/search?q=${encodeURIComponent(query)}&limit=${limit}`);

// Employee Portal
export const employeeSendOTP = (data) => api.post('/employee/send-otp', data);
export const employeeVerifyOTP = (data) => api.post('/employee/verify-otp', data);
export const getEmployeeProfile = () => {
  const token = localStorage.getItem('employeeToken');
  return api.get('/employee/profile', { headers: { Authorization: `Bearer ${token}` } });
};
export const getEmployeeServices = () => {
  const token = localStorage.getItem('employeeToken');
  return api.get('/employee/services', { headers: { Authorization: `Bearer ${token}` } });
};
export const getEmployeeBookings = () => {
  const token = localStorage.getItem('employeeToken');
  return api.get('/employee/bookings', { headers: { Authorization: `Bearer ${token}` } });
};
export const getEmployeeTransactions = () => {
  const token = localStorage.getItem('employeeToken');
  return api.get('/employee/transactions', { headers: { Authorization: `Bearer ${token}` } });
};
export const employeeBookService = (data) => {
  const token = localStorage.getItem('employeeToken');
  return api.post('/employee/book', data, { headers: { Authorization: `Bearer ${token}` } });
};

// ============================================
// DIETCARE - PATIENT / NUTRITION
// ============================================

export const getDietCareProfile = () => api.get('/dietcare/profile');
export const saveDietCareProfile = (data) => api.put('/dietcare/profile', data);
export const startDietCareTrial = () => api.post('/dietcare/membership/trial');
export const generateDietCarePlan = (data) => api.post('/dietcare/generate-plan', data);
export const getLatestDietCarePlan = () => api.get('/dietcare/plans/latest');
export const changeDietCareMeal = (planId, data) => api.post(`/dietcare/plans/${planId}/change-meal`, data);
export const trackDietCareDay = (data) => api.post('/dietcare/track', data);
export const getDietCareProgress = () => api.get('/dietcare/progress');
export const getDietCareMembership = () => api.get('/dietcare/membership');
export const createDietCareMembershipOrder = (plan, renewalOf) => api.post('/dietcare/membership/order', { plan, ...(renewalOf ? { renewalOf } : {}) });
export const verifyDietCareMembership = (data) => api.post('/dietcare/membership/verify', data);
export const cancelDietCareMembership = (membershipId) => api.post(`/dietcare/membership/${membershipId}/cancel`);
export const requestDietCareDeletion = (reason) => api.post('/dietcare/privacy/deletion-request', { reason });
export const getMyDietCarePrivacyRequests = () => api.get('/dietcare/privacy/requests/mine');
export const executeDietCarePrivacyDeletion = (requestId, retentionReview) => api.post(`/dietcare/admin/privacy/requests/${requestId}/execute`, { confirm: true, retentionReview });
export const refundDietCareMembership = (membershipId, reason) => api.post(`/dietcare/admin/membership/${membershipId}/refund`, { reason });
export const getDietCarePlans = () => api.get('/dietcare/plans-public');
export const getDietCareGroceryList = (planId) => api.get(`/dietcare/plans/${planId}/grocery-list`);
export const getDietCarePlanOptions = (consultationId) => api.get(`/dietcare/consultations/${consultationId}/plan-options`);
export const createDietCareProfessionalPlan = (consultationId, data) => api.post(`/dietcare/consultations/${consultationId}/plan`, data);
export const updateDietCareProfessionalPlan = (consultationId, data) => api.put(`/dietcare/consultations/${consultationId}/plan`, data);

const dietCareAdminConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('adminToken') || localStorage.getItem('token') || ''}`
  }
});

export const getDietCarePendingReviews = () =>
  api.get('/dietcare/review/pending', dietCareAdminConfig());

export const reviewDietCarePlan = (planId, data) =>
  api.put(`/dietcare/review/${planId}`, data, dietCareAdminConfig());

export const rateDietCarePlan = (data) => api.post('/dietcare/rating', data);
export const sendDietCareFeedback = (data) => api.post('/dietcare/feedback', data);
export const getMyDietCareFeedback = () => api.get('/dietcare/feedback/mine');
export const submitDietCareComplaint = (data) => api.post('/dietcare/complaints', data);
export const getMyDietCareComplaints = () => api.get('/dietcare/complaints/mine');

export const getDietCareFoods = (q = '', params = {}) =>
  api.get('/dietcare/foods', {
    params: { ...(q ? { q } : {}), ...params }
  });

export const getDietCareAdminFoods = (params = {}) =>
  api.get('/dietcare/admin/foods', { params, ...dietCareAdminConfig() });

export const verifyDietCareFood = (id, data) =>
  api.put(`/dietcare/admin/foods/${id}/verification`, data, dietCareAdminConfig());

export const createDietCareAdminFood = (data) =>
  api.post('/dietcare/admin/foods', data, dietCareAdminConfig());

export const updateDietCareAdminFood = (id, data) =>
  api.put(`/dietcare/admin/foods/${id}`, data, dietCareAdminConfig());

export const deactivateDietCareAdminFood = (id) =>
  api.delete(`/dietcare/admin/foods/${id}`, dietCareAdminConfig());

export const updateDietCareAdminPromotion = (id, data) =>
  api.put(`/dietcare/admin/promotions/${id}`, data, dietCareAdminConfig());

export const getDietCareHomeFoodCatalog = () =>
  api.get('/dietcare/home-food-catalog');

export const getDietCareNutritionTargets = () =>
  api.get('/dietcare/nutrition-targets');

export const runDietCareSafetyCheck = (data) =>
  api.post('/dietcare/safety-check', data);

export const getDietCarePromotions = (params = {}) =>
  api.get('/dietcare/promotions', { params });

export const createDietCareAdminPromotion = (data) =>
  api.post('/dietcare/admin/promotions', data, dietCareAdminConfig());

export const getDietCareAdminPromotions = () =>
  api.get('/dietcare/admin/promotions', dietCareAdminConfig());

export const getDietCareAdminReviewers = () =>
  api.get('/dietcare/admin/reviewers', dietCareAdminConfig());

export const createDietCareAdminReviewer = (data) =>
  api.post('/dietcare/admin/reviewers', data, dietCareAdminConfig());

export const updateDietCareAdminReviewer = (id, data) =>
  api.put(`/dietcare/admin/reviewers/${id}`, data, dietCareAdminConfig());

export const getDietCareAdminReport = () =>
  api.get('/dietcare/admin/reports', dietCareAdminConfig());

export const getDietCareAdminFeedback = () =>
  api.get('/dietcare/admin/feedback', dietCareAdminConfig());

export const updateDietCareAdminFeedback = (id, data) =>
  api.put(`/dietcare/admin/feedback/${id}`, data, dietCareAdminConfig());

export const getDietCareAdminComplaints = () =>
  api.get('/dietcare/admin/complaints', dietCareAdminConfig());

export const updateDietCareAdminComplaint = (id, data) =>
  api.put(`/dietcare/admin/complaints/${id}`, data, dietCareAdminConfig());

export const getDietCareAdminMemberships = () =>
  api.get('/dietcare/admin/memberships', dietCareAdminConfig());

export const getDietCareCommissions = (params = {}) =>
  api.get('/dietcare/settlements/admin/all', { params: { ...params, providerType: 'nutritionist' }, ...dietCareAdminConfig() });

export const getDietCareSettlements = (params = {}) =>
  api.get('/dietcare/settlements/admin/all', { params, ...dietCareAdminConfig() });

export const getDietCarePendingSettlements = () =>
  api.get('/dietcare/settlements/admin/pending', dietCareAdminConfig());

export const runDietCarePayouts = () =>
  api.post('/dietcare/settlements/admin/run-payouts', {}, dietCareAdminConfig());

export const approveDietCarePayout = (payoutId, data) =>
  api.put(`/dietcare/settlements/admin/approve/${payoutId}`, data, dietCareAdminConfig());

export const rejectDietCarePayout = (payoutId, data) =>
  api.put(`/dietcare/settlements/admin/reject/${payoutId}`, data, dietCareAdminConfig());

export const refundDietCareAdminMembership = (id, data = {}) =>
  api.post(`/dietcare/admin/memberships/${id}/refund`, data, dietCareAdminConfig());

// ============================================
// DIETCARE - NUTRITIONIST CONSULTATIONS
// ============================================

export const getDietCareAdminNutritionists = () =>
  api.get('/dietcare/consultations/admin/providers');

export const createDietCareAdminNutritionist = (data) =>
  api.post('/dietcare/consultations/admin/providers', data);

export const updateDietCareAdminNutritionist = (id, data) =>
  api.put(`/dietcare/consultations/admin/providers/${id}`, data);

export const getDietCareAdminConsultationBookings = () =>
  api.get('/dietcare/consultations/admin/bookings');

export const getDietCareNutritionistProfile = () =>
  api.get('/dietcare/consultations/provider/profile');

export const saveDietCareNutritionistProfile = (data) =>
  api.post('/dietcare/consultations/provider/profile', data);

export const updateDietCareNutritionistAvailability = (data) =>
  api.put('/dietcare/consultations/provider/availability', data);

export const getDietCareNutritionistBookings = () =>
  api.get('/dietcare/consultations/provider/bookings');

export const completeDietCareNutritionistBooking = (id) =>
  api.post(`/dietcare/consultations/provider/complete/${id}`);

export const searchDietCareNutritionists = (params = {}) =>
  api.get('/dietcare/consultations/search', { params });

export const getDietCareNutritionistSlots = (id) =>
  api.get(`/dietcare/consultations/${id}/slots`);

export const bookDietCareConsultation = (data) =>
  api.post('/dietcare/consultations/book', data);

export const verifyDietCareConsultation = (data) =>
  api.post('/dietcare/consultations/verify', data);

export const getMyDietCareConsultations = () =>
  api.get('/dietcare/consultations/mine/bookings');

export const cancelDietCareConsultation = (id) =>
  api.post(`/dietcare/consultations/${id}/cancel`);

export const rateDietCareConsultation = (id, data) =>
  api.post(`/dietcare/consultations/${id}/rating`, data);

export const incidentsApi = {
  report: (data) => api.post('/incidents', data),
  my: () => api.get('/incidents/my'),
  detail: (id) => api.get(`/incidents/${id}`),
  adminQueue: (params) => api.get('/incidents/admin/queue', { params }),
  adminStats: () => api.get('/incidents/admin/stats'),
  repeatOffenders: () => api.get('/incidents/admin/repeat-offenders'),
  investigate: (id, note) => api.put(`/incidents/${id}/investigate`, { note }),
  resolve: (id, data) => api.put(`/incidents/${id}/resolve`, data),
  dismiss: (id, notes) => api.put(`/incidents/${id}/dismiss`, { notes }),
  escalate: (id, note) => api.put(`/incidents/${id}/escalate`, { note }),
};

export const sosApi = {
  trigger: (data) => api.post('/sos', data),
  my: () => api.get('/sos/my'),
  detail: (id) => api.get(`/sos/${id}`),
  adminFeed: (params) => api.get('/sos/admin/feed', { params }),
  adminStats: () => api.get('/sos/admin/stats'),
  acknowledge: (id) => api.put(`/sos/${id}/acknowledge`),
  resolve: (id, data) => api.put(`/sos/${id}/resolve`, data),
};

export default api;
