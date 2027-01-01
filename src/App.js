import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GlobalSearch from './components/GlobalSearch';
import AIControlCenter from './ai-control-center/App';
import ComingSoon from './pages/ComingSoon';
import SearchResultsPage from './pages/SearchResultsPage';
import HospitalsList from './pages/HospitalsList';
import HospitalSimpleDetails from './pages/HospitalSimpleDetails';
import CompareHospitals from './pages/CompareHospitals';
import EmergencySearch from './pages/EmergencySearch';
import BookOPD from './pages/BookOPD';
import BookAdmission from './pages/BookAdmission';
import Payment from './pages/payment';
import MyBookings from './pages/MyBookings';
import Ambulance from './pages/Ambulance';
import PatientProfile from './pages/PatientProfile';
import Caregivers from './pages/Caregivers';
import CaregiverProfile from './pages/CaregiverProfile';
import BookCaregiver from './pages/BookCaregiver';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import PatientResetPassword from './pages/ResetPassword';
import AdminUpload from './pages/AdminUpload';
import TestAPI from './pages/TestAPI';
import DiagnosticsList from './pages/DiagnosticsList';
import DiagnosticsCompareProviders from './pages/DiagnosticsCompareProviders';
import DiagnosticsCustomPackage from './pages/DiagnosticsCustomPackage';
import Diagnostics from './pages/Diagnostics';
import HealthPackages from './pages/HealthPackages';
import HealthPackagesPage from './pages/HealthPackagesPage';
import PackageDetail from './pages/PackageDetail';
import SimpleCompareTest from './pages/SimpleCompareTest';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminPanel from './pages/AdminPanel';
import Financing from './pages/Financing';
import Disclaimer from './pages/Disclaimer';
import Grievance from './pages/Grievance';
import CancellationPolicy from './pages/CancellationPolicy';
import ProviderTerms from './pages/ProviderTerms';
import DataRetention from './pages/DataRetention';
import PaymentTerms from './pages/PaymentTerms';
import PatientDashboard from './pages/PatientDashboard';
import NotificationsPage from './pages/NotificationsPage';
import ProviderForgotPassword from './pages/ProviderForgotPassword';


// ============================================
// AYURVEDA MODULE IMPORTS
// ============================================
import AyurvedaHub from './pages/ayurveda/AyurvedaHub';
import AyurvedaDoctors from './pages/ayurveda/AyurvedaDoctors';
import AyurvedaDoctorProfile from './pages/ayurveda/AyurvedaDoctorProfile';
import AyurvedaAdvancedSearch from './pages/ayurveda/AyurvedaAdvancedSearch';
import PanchakarmaCenters from './pages/ayurveda/PanchakarmaCenters';
import PanchakarmaCenterDetail from './pages/ayurveda/PanchakarmaCenterDetail';
import BookPanchakarmaPackage from './pages/ayurveda/BookPanchakarmaPackage';
import PrakritiQuiz from './pages/ayurveda/PrakritiQuiz';
import BookAyurvedaConsult from './pages/ayurveda/BookAyurvedaConsult';
import AyurvedaPayment from './pages/ayurveda/AyurvedaPayment';
import AyurvedaBookingConfirmation from './pages/ayurveda/AyurvedaBookingConfirmation';
import WellnessCenterRegistration from './pages/ayurveda/WellnessCenterRegistration';
import WellnessCenterLogin from './pages/ayurveda/WellnessCenterLogin';
import WellnessCenterDashboard from './pages/ayurveda/WellnessCenterDashboard';
import PatientReview from './pages/ayurveda/PatientReview';
import DoctorRegistration from './pages/ayurveda/DoctorRegistration';
import DoctorLogin from './pages/ayurveda/DoctorLogin';
import DoctorDashboard from './pages/ayurveda/DoctorDashboard';
import WritePrescription from './pages/ayurveda/WritePrescription';
import ViewPrescription from './pages/ayurveda/ViewPrescription';
import PrakritiCommerce from './pages/ayurveda/PrakritiCommerce';
import PanchakarmaTracker from './pages/ayurveda/PanchakarmaTracker';
import SeasonalWellness from './pages/ayurveda/SeasonalWellness';
import WellnessPrograms from './pages/ayurveda/WellnessPrograms';
import MyAyurvedaJourney from './pages/ayurveda/MyAyurvedaJourney';
import CompareCenters from './pages/ayurveda/CompareCenters';
import AyurvedaAIAdvisor from './pages/ayurveda/AyurvedaAIAdvisor';

// ============================================
// HOMEOPATHY & NATUROPATHY MODULE IMPORTS
// ============================================
import HomeopathyHub from './pages/homeopathy/HomeopathyHub';
import HomeopathyDoctors from './pages/homeopathy/HomeopathyDoctors';
import HomeopathyPharmacy from './pages/homeopathy/HomeopathyPharmacy';
import BookHomeopathyConsult from './pages/homeopathy/BookHomeopathyConsult';
import HomeoDoctorRegistration from './pages/homeopathy/DoctorRegistration';
import HomeoDoctorLogin from './pages/homeopathy/DoctorLogin';
import HomeoDoctorDashboard from './pages/homeopathy/DoctorDashboard';
import HomeoCenterRegistration from './pages/homeopathy/CenterRegistration';
import HomeoPharmacyRegistration from './pages/homeopathy/PharmacyRegistration';
import NaturopathyCenters from './pages/homeopathy/NaturopathyCenters';
import RemedyMatcher from './pages/homeopathy/RemedyMatcher';
import HomeopathyDoctorDetail from './pages/homeopathy/HomeopathyDoctorDetail';
import HomeopathyPayment from './pages/homeopathy/HomeopathyPayment';
import HomeopathyMyBookings from './pages/homeopathy/HomeopathyMyBookings';
import HomeopathyBookingDetail from './pages/homeopathy/HomeopathyBookingDetail';
import HomeopathyCenterDetail from './pages/homeopathy/HomeopathyCenterDetail';
import BookNaturopathyPackage from './pages/homeopathy/BookNaturopathyPackage';
import HomeopathyCheckout from './pages/homeopathy/HomeopathyCheckout';
import HomeopathyCenterDashboard from './pages/homeopathy/HomeopathyCenterDashboard';
import HomeopathyPharmacyDashboard from './pages/homeopathy/HomeopathyPharmacyDashboard';
import CenterLogin from './pages/homeopathy/CenterLogin';
import PharmacyLogin from './pages/homeopathy/PharmacyLogin';

// ============================================
// LEGAL PAGES
// ============================================
import TermsAndConditions from './pages/TermsAndConditions';
import StaticLegalPage from './pages/StaticLegalPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';

// ============================================
// LENDER PORTAL IMPORTS
// ============================================
import LenderLogin from './pages/lender/LenderLogin';
import LenderDashboard from './pages/lender/LenderDashboard';
import LenderApplications from './pages/lender/LenderApplications';
import LenderApplicationDetail from './pages/lender/LenderApplicationDetail';
import LenderRegister from './pages/lender/LenderRegister';
import LenderLoanHub from './pages/lender/LenderLoanHub';
import LoanHub from './pages/loan/LoanHub';
import LoanCalculator from './pages/LoanCalculator';
import CreditScoreSimulator from './pages/CreditScoreSimulator';

// ============================================
// DIETCARE MODULE IMPORTS
// ============================================
// ============================================
// DIETCARE MODULE IMPORTS
// ============================================
import DietCare from './pages/dietcare/DietCare';
import DietCareLanding from './pages/dietcare/DietCareLanding';
import DietCareConsultations from './pages/dietcare/DietCareConsultations';
import DietCareNutritionistDashboard from './pages/dietcare/DietCareNutritionistDashboard';
import DietCareReviewerDashboard from './pages/dietcare/DietCareReviewerDashboard';
import AdminDietCare from './pages/admin/AdminDietCare';
// ============================================
// ADMIN PANEL IMPORTS
// ============================================
import AdminLogin from './pages/admin/AdminLogin';
import AdminPasswordReset from './pages/admin/AdminPasswordReset';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminVerifyLenders from './pages/admin/AdminVerifyLenders';
import AdminCommission from './pages/admin/AdminCommission';
import AdminDiscounts from './pages/admin/AdminDiscounts';
import AyurvedaAdminPanel from './pages/admin/AyurvedaAdminPanel';
import AdminFinancialDashboard from './pages/admin/AdminFinancialDashboard';
import HomeopathyAdminPanel from './pages/admin/HomeopathyAdminPanel';
import AdminMentalHealth from './pages/admin/AdminMentalHealth';
import AdminCorporate from './pages/admin/AdminCorporate';
import TaxesAndFees from './pages/admin/TaxesAndFees';

// ============================================
// NEW ADMIN PANEL IMPORTS
// ============================================
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminAmbulance from './pages/admin/AdminAmbulance';
import AdminCaregivers from './pages/admin/AdminCaregivers';
import AdminDiagnostics from './pages/admin/AdminDiagnostics';
import AdminFinancing from './pages/admin/AdminFinancing';
import AdminUsers from './pages/admin/AdminUsers';
import AdminIncidentQueue from './pages/admin/AdminIncidentQueue';
import AdminSOSFeed from './pages/admin/AdminSOSFeed';
import AdminOperations from './pages/admin/AdminOperations';
import AdminVerificationQueue from './pages/admin/AdminVerificationQueue';
import AdminAuditLog from './pages/admin/AdminAuditLog';
import AdminPendingRefunds from './pages/admin/AdminPendingRefunds';
import AdminBulkSettlementPay from './pages/admin/AdminBulkSettlementPay';
import AdminReports from './pages/admin/AdminReports';
import AdminInsuranceClaims from './pages/admin/AdminInsuranceClaims';
import InsuranceAdminPanel from './pages/admin/InsuranceAdminPanel';
import AdminOnlineDoctor from './pages/admin/AdminOnlineDoctor';
import AdminLoanHub from './pages/admin/AdminLoanHub';
import CommandCenter from './pages/admin/CommandCenter';

// ============================================
// INSURANCE MODULE IMPORTS
// ============================================
import InsuranceHub from './pages/insurance/InsuranceHub';
import InsuranceList from './pages/insurance/InsuranceList';
import InsuranceCompare from './pages/insurance/InsuranceCompare';
import InsuranceDetail from './pages/insurance/InsuranceDetail';
import InsuranceApplication from './pages/insurance/InsuranceApplication';
import InsuranceConfirmation from './pages/insurance/InsuranceConfirmation';
import InsurancePolicyDetail from './pages/insurance/InsurancePolicyDetail';
import InsuranceMyPolicies from './pages/insurance/InsuranceMyPolicies';
import InsuranceClaims from './pages/insurance/InsuranceClaims';
import InsuranceClaimDetail from './pages/insurance/InsuranceClaimDetail';
import InsuranceCompanyRegister from './pages/insurance/InsuranceCompanyRegister';
import InsuranceCompanyLogin from './pages/insurance/InsuranceCompanyLogin';
import InsuranceCompanyDashboard from './pages/insurance/InsuranceCompanyDashboard';
// P2.1 — New marketplace UI (Option C grouped)
import { Hub as InsuranceMarketplaceHub, Search as InsuranceMarketplaceSearch, Compare as InsuranceMarketplaceCompare } from './pages/insurance/InsuranceMarketplace';
import { PlanDetail as InsurancePlanDetail, Quote as InsuranceQuote } from './pages/insurance/InsurancePlan';
import { ApplyWizard as InsuranceApplyWizard, ApplySuccess as InsuranceApplySuccess } from './pages/insurance/InsuranceApply';
import InsurancePreAuth from './pages/insurance/InsurancePreAuth';

// ============================================
// CORPORATE MODULE IMPORTS
// ============================================
import CorporateHub from './pages/corporate/CorporateHub';
import CorporatePlans from './pages/corporate/CorporatePlans';
import CorporatePlanDetail from './pages/corporate/CorporatePlanDetail';
import CorporateEnrollment from './pages/corporate/CorporateEnrollment';
import CorporateHRLogin from './pages/corporate/CorporateHRLogin';
import CorporateHRDashboard from './pages/corporate/CorporateHRDashboard';
import CorporateCheckups from './pages/corporate/CorporateCheckups';
import CorporateWellness from './pages/corporate/CorporateWellness';
import EmployeeLogin from './pages/corporate/EmployeeLogin';
import EmployeePortal from './pages/corporate/EmployeePortal';
import CompanyRegister from './pages/corporate/CompanyRegister';

// ============================================
// PROVIDER REGISTRATION IMPORTS
// ============================================
import HospitalRegister from './pages/hospitals/HospitalRegister';
import HospitalLogin from './pages/hospitals/HospitalLogin';
import HospitalDashboard from './pages/hospitals/HospitalDashboard';
import AmbulanceRegister from './pages/ambulance/AmbulanceRegister';
import AmbulanceLogin from './pages/ambulance/AmbulanceLogin';
import AmbulanceDashboard from './pages/ambulance/AmbulanceDashboard';
import CaregiverRegister from './pages/caregivers/CaregiverRegister';
import CaregiverLogin from './pages/caregivers/CaregiverLogin';
import CaregiverDashboard from './pages/caregivers/CaregiverDashboard';
import DiagnosticsRegister from './pages/diagnostics/DiagnosticsRegister';
import DiagnosticsLogin from './pages/diagnostics/DiagnosticsLogin';
import DiagnosticsDashboard from './pages/diagnostics/DiagnosticsDashboard';

// ============================================
// MENTAL HEALTH & COUNSELING IMPORTS
// ============================================
import MentalHealthHub from './pages/mentalhealth/MentalHealthHub';
import MentalHealthTherapists from './pages/mentalhealth/MentalHealthTherapists';
import MentalHealthTherapistDetail from './pages/mentalhealth/MentalHealthTherapistDetail';
import MentalHealthBooking from './pages/mentalhealth/MentalHealthBooking';
import MentalHealthPayment from './pages/mentalhealth/MentalHealthPayment';
import MentalHealthConfirmation from './pages/mentalhealth/MentalHealthConfirmation';
import MentalHealthScreening from './pages/mentalhealth/MentalHealthScreening';
import MentalHealthChat from './pages/mentalhealth/MentalHealthChat';
import MentalHealthJournal from './pages/mentalhealth/MentalHealthJournal';
import MentalHealthResources from './pages/mentalhealth/MentalHealthResources';
import MentalHealthCrisis from './pages/mentalhealth/MentalHealthCrisis';
import MentalHealthCorporate from './pages/mentalhealth/MentalHealthCorporate';
import TherapistRegister from './pages/mentalhealth/TherapistRegister';
import TherapistLogin from './pages/mentalhealth/TherapistLogin';
import TherapistDashboard from './pages/mentalhealth/TherapistDashboard';
import TherapistEarnings from './pages/mentalhealth/TherapistEarnings';

// ============================================
// ONLINE DOCTOR MODULE IMPORTS
// ============================================
import OnlineDoctorHub from './pages/online-doctor/OnlineDoctorHub';
import DoctorSearch from './pages/online-doctor/DoctorSearch';
import DoctorProfile from './pages/online-doctor/DoctorProfile';
import BookOnlineConsult from './pages/online-doctor/BookOnlineConsult';
import VideoConsult from './pages/online-doctor/VideoConsult';
import OnlineDoctorRegister from './pages/online-doctor/DoctorRegister';
import OnlineDoctorLogin from './pages/online-doctor/DoctorLogin';
import OnlineDoctorDashboard from './pages/online-doctor/DoctorDashboard';
import ConsultHistory from './pages/online-doctor/ConsultHistory';
import OnlineDoctorResetPassword from './pages/online-doctor/ResetPassword';
import SymptomTriage from './pages/online-doctor/SymptomTriage';

// ============================================
// 🚑 AMBULANCE BLITZ RESPONSE IMPORTS (NEW)
// ============================================
import EmergencyRequest from './pages/ambulance/EmergencyRequest';
import LiveTracking from './pages/ambulance/LiveTracking';
import ScheduleTransport from './pages/ambulance/ScheduleTransport';
import DriverApp from './pages/ambulance/DriverApp';
import DriverLogin from './pages/ambulance/DriverLogin';
import EmergencyContacts from './pages/ambulance/EmergencyContacts';
import DigitalTripSheet from './pages/ambulance/DigitalTripSheet';

// ============================================
// CONTEXT PROVIDERS
// ============================================
import { LenderProvider } from './contexts/LenderContext';

function App() {
  return (
    <BrowserRouter>
      <LenderProvider>
        <Routes>
          {/* MAIN PAGE */}
          <Route path="/" element={<HomePage />} />
	  <Route path="/search" element={<SearchResultsPage />} />
	  <Route path="/disclaimer" element={<Disclaimer />} />
	  <Route path="/grievance" element={<Grievance />} />
	  <Route path="/cancellation" element={<CancellationPolicy />} />
	  <Route path="/provider-terms" element={<ProviderTerms />} />
	  <Route path="/data-retention" element={<DataRetention />} />
	  <Route path="/payment-terms" element={<PaymentTerms />} />
	  <Route path="/healthcare-emi-calculator" element={<LoanCalculator />} />
	  <Route path="/credit-score-simulator" element={<CreditScoreSimulator />} />
	  <Route path="/dashboard" element={<PatientDashboard />} />
	  <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/forgot-password" element={<ProviderForgotPassword />} />

          {/* HOSPITALS TAG */}
          <Route path="/hospitals" element={<HospitalsList />} />
          <Route path="/hospital-info/:id" element={<HospitalSimpleDetails />} />
	  <Route path="/compare-hospitals" element={<CompareHospitals />} />
          <Route path="/emergency-search" element={<EmergencySearch />} />
          <Route path="/book-opd/:id" element={<BookOPD />} />
          <Route path="/book-admission/:id" element={<BookAdmission />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/my-bookings" element={<MyBookings />} />

          {/* 🚑 AMBULANCE TAG (ENHANCED) */}
          <Route path="/ambulance" element={<Ambulance />} />
          <Route path="/profile" element={<PatientProfile />} />
          <Route path="/ambulance/emergency" element={<EmergencyRequest />} />
          <Route path="/ambulance/tracking/:bookingId" element={<LiveTracking />} />
          <Route path="/ambulance/schedule" element={<ScheduleTransport />} />
          <Route path="/ambulance/driver/app" element={<DriverApp />} />
	  <Route path="/ambulance/driver/login" element={<DriverLogin />} />
          <Route path="/ambulance/emergency-contacts" element={<EmergencyContacts />} />
          <Route path="/ambulance/trip-sheet/:bookingId" element={<DigitalTripSheet />} />
          <Route path="/ambulance/register" element={<AmbulanceRegister />} />
          <Route path="/ambulance/login" element={<AmbulanceLogin />} />
          <Route path="/ambulance/dashboard" element={<AmbulanceDashboard />} />

          {/* AYURVEDA TAG */}
          <Route path="/ayurveda" element={<AyurvedaHub />} />
          {/* Legacy URL redirects */}
          <Route path="/ayurveda/doctor-login" element={<Navigate to="/ayurveda/doctor/login" replace />} />
          <Route path="/ayurveda/center-login" element={<Navigate to="/ayurveda/center/login" replace />} />
          <Route path="/doctor-login" element={<Navigate to="/ayurveda/doctor/login" replace />} />
          <Route path="/ayurveda/search" element={<AyurvedaAdvancedSearch />} />
          <Route path="/ayurveda/doctors" element={<AyurvedaDoctors />} />
          <Route path="/ayurveda/doctor/:id" element={<AyurvedaDoctorProfile />} />
          <Route path="/ayurveda/panchakarma-centers" element={<PanchakarmaCenters />} />
	  <Route path="/ayurveda/centers" element={<PanchakarmaCenters />} />
          <Route path="/ayurveda/center/:id" element={<PanchakarmaCenterDetail />} />
          <Route path="/ayurveda/center/:centerId/book/:packageId" element={<BookPanchakarmaPackage />} />
          <Route path="/ayurveda/prakriti" element={<PrakritiQuiz />} />
          <Route path="/ayurveda/book/:doctorId" element={<BookAyurvedaConsult />} />
          <Route path="/ayurveda/payment/:bookingType/:bookingId" element={<AyurvedaPayment />} />
	  <Route path="/ayurveda/payment" element={<AyurvedaPayment />} />
          <Route path="/ayurveda/confirmation/:bookingId" element={<AyurvedaBookingConfirmation />} />
          <Route path="/ayurveda/center/register" element={<WellnessCenterRegistration />} />
          <Route path="/ayurveda/center/login" element={<WellnessCenterLogin />} />
          <Route path="/ayurveda/wellness-center-login" element={<WellnessCenterLogin />} />
          <Route path="/ayurveda/center/dashboard" element={<WellnessCenterDashboard />} />
          <Route path="/ayurveda/review/:bookingId" element={<PatientReview />} />
          <Route path="/ayurveda/doctor/register" element={<DoctorRegistration />} />
          <Route path="/ayurveda/doctor/login" element={<DoctorLogin />} />
          <Route path="/ayurveda/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/ayurveda/prescription/write/:bookingId" element={<WritePrescription />} />
          <Route path="/ayurveda/prescription/:prescriptionId" element={<ViewPrescription />} />
	  <Route path="/ayurveda/commerce" element={<PrakritiCommerce />} />
	  <Route path="/ayurveda/panchakarma-tracker" element={<PanchakarmaTracker />} />
	  <Route path="/ayurveda/panchakarma-tracker/:bookingId" element={<PanchakarmaTracker />} />
	  <Route path="/ayurveda/seasonal-wellness" element={<SeasonalWellness />} />
	  <Route path="/ayurveda/wellness-programs" element={<WellnessPrograms />} />
	  <Route path="/ayurveda/my-journey" element={<MyAyurvedaJourney />} />
          <Route path="/ayurveda/compare-centers" element={<CompareCenters />} />
	  <Route path="/ayurveda/ai-advisor" element={<AyurvedaAIAdvisor />} />


          {/* HOMEOPATHY TAG */}
          <Route path="/homeopathy" element={<HomeopathyHub />} />
          <Route path="/homeopathy/doctors" element={<HomeopathyDoctors />} />
          <Route path="/homeopathy/pharmacy" element={<HomeopathyPharmacy />} />
          <Route path="/homeopathy/book/:doctorId" element={<BookHomeopathyConsult />} />
          <Route path="/homeopathy/doctor/register" element={<HomeoDoctorRegistration />} />
          <Route path="/homeopathy/doctor/login" element={<HomeoDoctorLogin />} />
          <Route path="/homeopathy/doctor/dashboard" element={<HomeoDoctorDashboard />} />
          <Route path="/homeopathy/center/register" element={<HomeoCenterRegistration />} />
          <Route path="/homeopathy/pharmacy/register" element={<HomeoPharmacyRegistration />} />
          <Route path="/homeopathy/centers" element={<NaturopathyCenters />} />
          <Route path="/homeopathy/remedy-matcher" element={<RemedyMatcher />} />
          {/* 🆕 Bundle 2 additions */}
          <Route path="/homeopathy/doctor/:id" element={<HomeopathyDoctorDetail />} />
          <Route path="/homeopathy/payment" element={<HomeopathyPayment />} />
          <Route path="/homeopathy/my-bookings" element={<HomeopathyMyBookings />} />
          <Route path="/homeopathy/booking/:bookingId" element={<HomeopathyBookingDetail />} />
	  <Route path="/homeopathy/center/:id" element={<HomeopathyCenterDetail />} />
	  <Route path="/homeopathy/center/:centerId/book/:packageId" element={<BookNaturopathyPackage />} />
	  <Route path="/homeopathy/checkout" element={<HomeopathyCheckout />} />
          <Route path="/homeopathy/center/dashboard" element={<HomeopathyCenterDashboard />} />
	  <Route path="/homeopathy/pharmacy/dashboard" element={<HomeopathyPharmacyDashboard />} />
	  <Route path="/homeopathy/center/login" element={<CenterLogin />} />
          <Route path="/homeopathy/pharmacy/login" element={<PharmacyLogin />} />

          {/* LEGAL PAGES */}
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/about" element={<StaticLegalPage page="about" />} />
          <Route path="/contact" element={<StaticLegalPage page="contact" />} />
          <Route path="/privacy-policy" element={<StaticLegalPage page="privacy" />} />
          <Route path="/nutrition-disclaimer" element={<StaticLegalPage page="nutrition-disclaimer" />} />
          <Route path="/refund-policy" element={<StaticLegalPage page="refund-policy" />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/refund" element={<RefundPolicy />} />

          {/* CAREGIVER TAG */}
          <Route path="/caregivers" element={<Caregivers />} />
          <Route path="/caregiver-profile/:id" element={<CaregiverProfile />} />
          <Route path="/book-caregiver/:id" element={<BookCaregiver />} />
          <Route path="/login" element={<Login />} />
	  {/* Multi-role password reset */}
<Route path="/forgot-password" element={<ForgotPassword userType="patient" loginPath="/login" />} />
<Route path="/reset-password" element={<ResetPassword userType="patient" loginPath="/login" />} />

<Route path="/ayurveda/doctor/forgot-password" element={<ForgotPassword userType="doctor" loginPath="/ayurveda/doctor/login" />} />
<Route path="/ayurveda/doctor/reset-password" element={<ResetPassword userType="doctor" loginPath="/ayurveda/doctor/login" />} />

<Route path="/ayurveda/center/forgot-password" element={<ForgotPassword userType="center" loginPath="/ayurveda/center/login" />} />
<Route path="/ayurveda/center/reset-password" element={<ResetPassword userType="center" loginPath="/ayurveda/center/login" />} />

<Route path="/hospital/forgot-password" element={<ForgotPassword userType="hospital" loginPath="/hospital/login" />} />
<Route path="/hospital/reset-password" element={<ResetPassword userType="hospital" loginPath="/hospital/login" />} />

<Route path="/online-doctor/forgot-password" element={<ForgotPassword userType="online_doctor" loginPath="/online-doctor/login" />} />
<Route path="/online-doctor/reset-password" element={<ResetPassword userType="online_doctor" loginPath="/online-doctor/login" />} />

<Route path="/mentalhealth/therapist/forgot-password" element={<ForgotPassword userType="therapist" loginPath="/mentalhealth/therapist/login" />} />
<Route path="/mentalhealth/therapist/reset-password" element={<ResetPassword userType="therapist" loginPath="/mentalhealth/therapist/login" />} />

<Route path="/caregiver/forgot-password" element={<ForgotPassword userType="caregiver" loginPath="/caregiver/login" />} />
<Route path="/caregiver/reset-password" element={<ResetPassword userType="caregiver" loginPath="/caregiver/login" />} />

<Route path="/diagnostics/forgot-password" element={<ForgotPassword userType="diagnostics" loginPath="/diagnostics/login" />} />
<Route path="/diagnostics/reset-password" element={<ResetPassword userType="diagnostics" loginPath="/diagnostics/login" />} />

<Route path="/lender/forgot-password" element={<ForgotPassword userType="lender" loginPath="/lender/login" />} />
<Route path="/lender/reset-password" element={<ResetPassword userType="lender" loginPath="/lender/login" />} />

<Route path="/insurance/company/forgot-password" element={<ForgotPassword userType="insurance" loginPath="/insurance/company/login" />} />
<Route path="/insurance/company/reset-password" element={<ResetPassword userType="insurance" loginPath="/insurance/company/login" />} />

          {/* DIAGNOSTICS TAG */}
          <Route path="/diagnostics-list" element={<DiagnosticsList />} />
          <Route path="/diagnostics-compare-providers" element={<DiagnosticsCompareProviders />} />
          <Route path="/diagnostics-custom-package" element={<DiagnosticsCustomPackage />} />
          <Route path="/diagnostics" element={<Diagnostics />} />
          <Route path="/health-packages" element={<HealthPackages />} />
          <Route path="/package-detail/:id" element={<PackageDetail />} />
          <Route path="/test-compare" element={<SimpleCompareTest />} />
          <Route path="/provider-dashboard" element={<ProviderDashboard />} />
          <Route path="/admin-panel" element={<AdminPanel />} />

          {/* HEALTH EMI / LOAN TAG */}
          <Route path="/financing" element={<Financing />} />

          {/* LENDER PORTAL */}
          <Route path="/lender/login" element={<LenderLogin />} />
          <Route path="/lender/dashboard" element={<Navigate to="/lender/loan-hub" replace />} />
          <Route path="/lender/applications" element={<LenderApplications />} />
          <Route path="/lender/applications/:id" element={<Navigate to="/lender/loan-hub" replace />} />
          <Route path="/lender/register" element={<LenderRegister />} />
          <Route path="/lender/loan-hub" element={<LenderLoanHub />} />
          <Route path="/lender/loan" element={<LenderLoanHub />} />
	  {/* PATIENT LOAN HUB (Task 18) */}
          <Route path="/loan" element={<LoanHub />} />
          <Route path="/loan/hub" element={<LoanHub />} />

	  {/* DIETCARE MODULE */}
	  <Route path="/dietcare" element={<DietCareLanding />} />
	  <Route path="/dietcare/dashboard" element={<DietCare />} />
	  <Route path="/dietcare/landing" element={<Navigate to="/dietcare" replace />} />
	  <Route path="/dietcare/consultations" element={<DietCareConsultations />} />
	  <Route path="/dietcare/nutritionist" element={<DietCareNutritionistDashboard />} />
	  <Route path="/dietcare/reviewer" element={<DietCareReviewerDashboard />} />
	  <Route path="/dietcare/advanced" element={<Navigate to="/dietcare/dashboard" replace />} />

          {/* ADMIN PANEL */}
          <Route path="/admin/login" element={<AdminLogin />} />
	  <Route path="/admin" element={<Navigate to="/admin/command-center" replace />} />
	  <Route path="/admin/reset-password" element={<AdminPasswordReset />} />
          <Route path="/admin/dashboard" element={<Navigate to="/admin/command-center" replace />} />
	  <Route path="/admin/command-center" element={<CommandCenter />} />
          <Route path="/admin/verify-lenders" element={<AdminVerifyLenders />} />
          <Route path="/admin/commission" element={<AdminCommission />} />
          <Route path="/admin/discounts" element={<AdminDiscounts />} />
          <Route path="/admin/ayurveda" element={<AyurvedaAdminPanel />} />
	  <Route path="/admin/taxes" element={<TaxesAndFees />} />
          <Route path="/admin/finance" element={<AdminFinancialDashboard />} />
          <Route path="/admin/homeopathy" element={<HomeopathyAdminPanel />} />
          <Route path="/admin/hospitals" element={<AdminHospitals />} />
          <Route path="/admin/ambulance" element={<AdminAmbulance />} />
          <Route path="/admin/caregivers" element={<AdminCaregivers />} />
          <Route path="/admin/diagnostics" element={<AdminDiagnostics />} />
          <Route path="/admin/financing" element={<AdminFinancing />} />
	  <Route path="/admin/dietcare" element={<AdminDietCare />} />
          <Route path="/admin/users" element={<AdminUsers />} />
	  <Route path="/admin/incidents" element={<AdminIncidentQueue />} />
	  <Route path="/admin/sos" element={<AdminSOSFeed />} />
	  <Route path="/admin/operations" element={<AdminOperations />} />
	  <Route path="/admin/verification-queue" element={<AdminVerificationQueue />} />
	  <Route path="/admin/audit-log" element={<AdminAuditLog />} />
	  <Route path="/admin/refunds/pending" element={<AdminPendingRefunds />} />
	  <Route path="/admin/settlements" element={<AdminBulkSettlementPay />} />
   	  <Route path="/admin/settlements/bulk-pay" element={<AdminBulkSettlementPay />} />
	  <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/reports/tag-wise" element={<AdminReports />} />
          <Route path="/admin/reports/state-wise" element={<AdminReports />} />
          <Route path="/admin/reports/city-wise" element={<AdminReports />} />
          <Route path="/admin/reports/provider-wise" element={<AdminReports />} />
          <Route path="/admin/insurance-claims" element={<AdminInsuranceClaims />} />
	  <Route path="/admin/insurance" element={<InsuranceAdminPanel />} />
          <Route path="/admin/mentalhealth" element={<AdminMentalHealth />} />
          <Route path="/admin/corporate" element={<AdminCorporate />} />
          <Route path="/admin/online-doctor" element={<AdminOnlineDoctor />} />
          <Route path="/admin/loan-hub" element={<AdminLoanHub />} />
          <Route path="/admin/loan" element={<AdminLoanHub />} />
	  	
          {/* INSURANCE TAG — P2.1 Marketplace UI */}
	  <Route path="/insurance" element={<InsuranceMarketplaceHub />} />
	  <Route path="/insurance/search" element={<InsuranceMarketplaceSearch />} />
	  <Route path="/insurance/compare" element={<InsuranceMarketplaceCompare />} />
	  <Route path="/insurance/plan/:id" element={<InsurancePlanDetail />} />
	  <Route path="/insurance/quote/:planId" element={<InsuranceQuote />} />

	  {/* success MUST come before :planId — otherwise "success" is treated as a planId */}
	  <Route path="/insurance/apply/success" element={<InsuranceApplySuccess />} />
	  <Route path="/insurance/apply/:planId" element={<InsuranceApplyWizard />} />
	  <Route path="/insurance/preauth/:policyId" element={<InsurancePreAuth />} />

	  {/* Insurance — old pages still reachable */}
	  <Route path="/insurance/list" element={<InsuranceList />} />
	  <Route path="/insurance/confirmation" element={<InsuranceConfirmation />} />
	  <Route path="/insurance/my-policies" element={<InsuranceMyPolicies />} />
	  <Route path="/insurance/my-policies/:id" element={<InsurancePolicyDetail />} />
	  <Route path="/insurance/claims" element={<InsuranceClaims />} />
	  <Route path="/insurance/claims/:policyId/:claimId" element={<InsuranceClaimDetail />} />
	  <Route path="/insurance/company/register" element={<InsuranceCompanyRegister />} />
	  <Route path="/insurance/company/login" element={<InsuranceCompanyLogin />} />
	  <Route path="/insurance/company/dashboard" element={<InsuranceCompanyDashboard />} />

          {/* CORPORATE TAG */}
          <Route path="/corporate" element={<CorporateHub />} />
          <Route path="/corporate/plans" element={<CorporatePlans />} />
          <Route path="/corporate/plan/:id" element={<CorporatePlanDetail />} />
          <Route path="/corporate/enroll" element={<CorporateEnrollment />} />
          <Route path="/corporate/hr/login" element={<CorporateHRLogin />} />
          <Route path="/corporate/hr/dashboard" element={<CorporateHRDashboard />} />
          <Route path="/corporate/checkups" element={<CorporateCheckups />} />
          <Route path="/corporate/wellness" element={<CorporateWellness />} />
          <Route path="/corporate/employee/login" element={<EmployeeLogin />} />
          <Route path="/corporate/employee/dashboard" element={<EmployeePortal />} />
	  <Route path="/employee/login" element={<EmployeeLogin />} />
	  <Route path="/employee/dashboard" element={<EmployeePortal />} />
	  <Route path="/corporate/register" element={<CompanyRegister />} />
	  <Route path="/employee/login" element={<EmployeeLogin />} />
	  <Route path="/employee/dashboard" element={<EmployeePortal />} />

          {/* PROVIDER REGISTRATION */}
          <Route path="/hospital/register" element={<HospitalRegister />} />
          <Route path="/hospital/login" element={<HospitalLogin />} />
          <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
          <Route path="/caregiver/register" element={<CaregiverRegister />} />
          <Route path="/caregiver/login" element={<CaregiverLogin />} />
          <Route path="/caregiver/dashboard" element={<CaregiverDashboard />} />
          <Route path="/diagnostics/register" element={<DiagnosticsRegister />} />
          <Route path="/diagnostics/login" element={<DiagnosticsLogin />} />
          <Route path="/diagnostics/dashboard" element={<DiagnosticsDashboard />} />

          {/* MENTAL HEALTH TAG */}
          <Route path="/mentalhealth" element={<MentalHealthHub />} />
          <Route path="/mentalhealth/therapists" element={<MentalHealthTherapists />} />
          <Route path="/mentalhealth/therapist/:id" element={<MentalHealthTherapistDetail />} />
          <Route path="/mentalhealth/book/:id" element={<MentalHealthBooking />} />
          <Route path="/mentalhealth/payment" element={<MentalHealthPayment />} />
          <Route path="/mentalhealth/confirmation" element={<MentalHealthConfirmation />} />
          <Route path="/mentalhealth/screening/:type" element={<MentalHealthScreening />} />
          <Route path="/mentalhealth/chat" element={<MentalHealthChat />} />
          <Route path="/mentalhealth/journal" element={<MentalHealthJournal />} />
          <Route path="/mentalhealth/resources" element={<MentalHealthResources />} />
          <Route path="/mentalhealth/crisis" element={<MentalHealthCrisis />} />
          <Route path="/mentalhealth/corporate" element={<MentalHealthCorporate />} />
          <Route path="/mentalhealth/therapist/register" element={<TherapistRegister />} />
          <Route path="/mentalhealth/therapist/login" element={<TherapistLogin />} />
          <Route path="/mentalhealth/therapist/dashboard" element={<TherapistDashboard />} />
          <Route path="/mentalhealth/therapist/earnings" element={<TherapistEarnings />} />

          {/* ONLINE DOCTOR TAG */}
          <Route path="/online-doctor" element={<OnlineDoctorHub />} />
          <Route path="/online-doctor/search" element={<DoctorSearch />} />
          <Route path="/online-doctor/doctor/:id" element={<DoctorProfile />} />
          <Route path="/online-doctor/book/:doctorId" element={<BookOnlineConsult />} />
          <Route path="/online-doctor/consult/:bookingId" element={<VideoConsult />} />
          <Route path="/online-doctor/register" element={<OnlineDoctorRegister />} />
          <Route path="/online-doctor/login" element={<OnlineDoctorLogin />} />
          <Route path="/online-doctor/dashboard" element={<OnlineDoctorDashboard />} />
          <Route path="/online-doctor/history" element={<ConsultHistory />} />
          <Route path="/online-doctor/reset-password/:token" element={<OnlineDoctorResetPassword />} />
	  <Route path="/online-doctor/triage" element={<SymptomTriage />} />

          {/* OLD ROUTES - Redirected */}
          <Route path="/teleconsult" element={<OnlineDoctorHub />} />

	  {/* AI CONTROL CENTER */}
	  <Route path="/ai-control-center" element={<AIControlCenter />} />

          {/* OTHER */}
          <Route path="/lab-tests" element={<ComingSoon title="Lab Tests" />} />
          <Route path="/admin/upload" element={<AdminUpload />} />
        </Routes>
      </LenderProvider>
    </BrowserRouter>
  );
}

export default App;// force redeploy v3  

 
// force kiaeto deploy 
// force new build v10 
// force clean build v99 
// force v2  
// force deploy v99 
// trigger  
// force clean rebuild v101 — fixes stale insurance login
