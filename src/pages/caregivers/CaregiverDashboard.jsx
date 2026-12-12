import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ProviderDashboardLayout from '../../components/ProviderDashboardLayout';
import ProviderStatsCards from '../../components/ProviderStatsCards';
import CorporatePlansTab from '../../components/CorporatePlansTab';
import { getCaregiverDashboard, toggleCaregiverAvailability, getCaregiverAdminNotes, getCaregiverUnreadCount, markCaregiverNotesRead, replyToAdminNote, uploadCaregiverFile, getCaregiverEarnings, getCaregiverSettlements, requestCaregiverSettlement, checkinCaregiver, checkoutCaregiver } from '../../services/api';

const CaregiverDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [profile, setProfile] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [recentBookings, setRecentBookings] = useState([]);
  const [adminNotes, setAdminNotes] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [notesLoading, setNotesLoading] = useState(false);
  const [unreadNotes, setUnreadNotes] = useState(0);
  const [earnings, setEarnings] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [toast, setToast] = useState(null);

  const token = localStorage.getItem('caregiverToken');
  const providerId = localStorage.getItem('providerId') || localStorage.getItem('caregiverId');

    const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'notifications', label: unreadNotes > 0 ? `Notifications (${unreadNotes})` : 'Notifications', icon: '🔔' },
    { id: 'bookings', label: 'Bookings', icon: '📅' },
    { id: 'earnings', label: 'Earnings', icon: '💰' },
    { id: 'profile', label: 'My Profile', icon: '👤' },
    { id: 'availability', label: 'Availability', icon: '🕒' },
    { id: 'reviews', label: 'Reviews', icon: '⭐' },
    { id: 'corporate', label: 'Corporate Plans', icon: '🏢' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

      useEffect(() => {
    loadDashboardData();
  }, []);

  const prevUnreadRef = useRef(0);

useEffect(() => {
  const poll = async () => {
    try {
      const res = await getCaregiverUnreadCount();
      const newCount = res.data?.count || 0;
      if (newCount > prevUnreadRef.current) {
        setToast(`🔔 ${newCount} new message${newCount > 1 ? 's' : ''} from admin`);
        setTimeout(() => setToast(null), 6000);
      }
      prevUnreadRef.current = newCount;
      setUnreadNotes(newCount);
    } catch (e) { console.error(e); }
  };
  poll();
  const interval = setInterval(poll, 30000);
  return () => clearInterval(interval);
}, []);

  useEffect(() => {
    if (activeTab === 'notifications') {
      loadNotes();
      markNotesRead();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'earnings') loadEarnings();
  }, [activeTab]);

  const loadUnreadCount = async () => {
    try {
      const res = await getCaregiverUnreadCount();
      setUnreadNotes(res.data?.count || 0);
    } catch (e) { console.error(e); }
  };

  const markNotesRead = async () => {
    try {
      await markCaregiverNotesRead();
      setUnreadNotes(0);
    } catch (e) { console.error(e); }
  };

    const loadEarnings = async () => {
    setEarningsLoading(true);
    try {
      const [earnRes, settRes] = await Promise.all([
        getCaregiverEarnings(),
        getCaregiverSettlements(),
      ]);
      setEarnings(earnRes.data?.data);
      setSettlements(settRes.data?.data || []);
    } catch (e) {
      console.error('Failed to load earnings:', e);
    } finally {
      setEarningsLoading(false);
    }
  };

  const handleRequestSettlement = async () => {
    if (!earnings?.availableForSettlement || requesting) return;
    if (!window.confirm(`Request settlement for ₹${earnings.availableForSettlement.toLocaleString()}?`)) return;
    setRequesting(true);
    try {
      await requestCaregiverSettlement({ period: 'manual' });
      alert('Settlement requested! Admin will process within 3-5 business days.');
      loadEarnings();
    } catch (e) {
      alert('Failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setRequesting(false);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('caregiverToken');
      if (!token) {
        navigate('/caregiver/login');
        return;
      }

      const response = await getCaregiverDashboard();
      if (response.data.success) {
        const { profile: caregiverProfile, stats: dashboardStats, recentBookings: bookings } = response.data.data;
        
        setProfile(caregiverProfile);
        setIsAvailable(caregiverProfile.isActive);
        setRecentBookings(bookings || []);
        
        setStats({
          totalBookings: dashboardStats?.totalBookings || 0,
          pendingBookings: dashboardStats?.pendingRequests || 0,
          completedBookings: dashboardStats?.completedBookings || 0,
          totalRevenue: dashboardStats?.totalEarnings || 0,
          rating: dashboardStats?.averageRating || 0,
          totalPatients: dashboardStats?.totalReviews || 0
        });
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('caregiverToken');
        navigate('/caregiver/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async () => {
    setNotesLoading(true);
    try {
      const res = await getCaregiverAdminNotes();
      setAdminNotes(res.data?.data?.notes || []);
      setVerificationStatus(res.data?.data?.verificationStatus || 'pending');
    } catch (e) {
      console.error('Failed to load admin notes:', e);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    try {
      const response = await toggleCaregiverAvailability({ isActive: !isAvailable });
      if (response.data.success) {
        setIsAvailable(!isAvailable);
      }
    } catch (error) {
      console.error('Toggle availability error:', error);
    }
  };

  const handleCheckIn = async (bookingId) => {
    try {
      const pos = await new Promise((resolve) => {
        if (!navigator.geolocation) return resolve({ lat: 0, lng: 0 });
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => resolve({ lat: 0, lng: 0 })
        );
      });
      await checkinCaregiver(bookingId, { lat: pos.lat, lng: pos.lng });
      alert('Checked in successfully!');
      loadDashboardData();
    } catch (e) {
      alert('Check-in failed: ' + (e.response?.data?.message || e.message));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('caregiverToken');
    localStorage.removeItem('caregiverData');
    navigate('/caregiver/login');
  };

  const renderContent = () => {
    switch (activeTab) {
            case 'notifications':
        return (
          <div>
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', margin: 0 }}>🔔 Notifications from Admin</h3>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  backgroundColor: verificationStatus === 'cleared' ? '#d1fae5' : verificationStatus === 'needs_more_info' ? '#fef3c7' : verificationStatus === 'failed' ? '#fecaca' : '#f1f5f9',
                  color: verificationStatus === 'cleared' ? '#065f46' : verificationStatus === 'needs_more_info' ? '#92400e' : verificationStatus === 'failed' ? '#991b1b' : '#64748b'
                }}>
                  {verificationStatus.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              {notesLoading ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>Loading...</p>
              ) : adminNotes.length > 0 ? (
                <div>
                                  {adminNotes.map((n, i) => {
                  const icon = n.action === 'request_docs' ? '📄' : n.action === 'reject' ? '❌' : n.action === 'approve' ? '✅' : n.action === 'caregiver_reply' ? '↩️' : '💬';
                  const color = n.action === 'request_docs' ? '#f59e0b' : n.action === 'reject' ? '#ef4444' : n.action === 'approve' ? '#10b981' : n.action === 'caregiver_reply' ? '#8b5cf6' : '#3b82f6';
                  const canReply = (n.action === 'request_docs' || n.action === 'message') && n._id;
                  return (
                    <div key={i} style={{ padding: '1rem', backgroundColor: n.action === 'caregiver_reply' ? '#f5f3ff' : '#f8fafc', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: `4px solid ${color}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '600', color, fontSize: '0.85rem' }}>
                          {icon} {n.action === 'request_docs' ? 'Documents Requested' : n.action === 'reject' ? 'Rejected' : n.action === 'approve' ? 'Approved' : n.action === 'caregiver_reply' ? 'Your Reply' : 'Message from Admin'}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                          {new Date(n.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p style={{ color: '#1e293b', margin: 0, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{n.note}</p>
                      {n.documentUrl && (
                        <a href={n.documentUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '0.5rem', color: '#3b82f6', fontSize: '0.85rem' }}>
                          📎 View submitted document
                        </a>
                      )}
                      {canReply && <ReplyBox noteId={n._id} onSuccess={() => { loadNotes(); loadUnreadCount(); }} />}
                    </div>
                  );
                })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔔</div>
                  <p>No notifications from admin yet</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div>
            {/* Availability Toggle */}
            <div style={{
              backgroundColor: isAvailable ? '#f0fdf4' : '#fef2f2',
              borderRadius: '0.75rem',
              padding: '1rem 1.5rem',
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              border: `2px solid ${isAvailable ? '#bbf7d0' : '#fecaca'}`
            }}>
              <div>
                <p style={{ fontWeight: '600', color: isAvailable ? '#065f46' : '#991b1b', margin: 0 }}>
                  {isAvailable ? '🟢 You are Online' : '🔴 You are Offline'}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                  {isAvailable 
                    ? 'Patients can find and book you' 
                    : 'You are hidden from search results'}
                </p>
              </div>
              <button
                onClick={handleToggleAvailability}
                style={{
                  padding: '0.6rem 1.5rem',
                  backgroundColor: isAvailable ? '#ef4444' : '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {isAvailable ? 'Go Offline' : 'Go Online'}
              </button>
            </div>

            {/* Stats Cards */}
            <ProviderStatsCards stats={stats} />

            {/* Recent Bookings */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', margin: 0 }}>
                  📅 Recent Bookings
                </h3>
                <button
                  onClick={() => setActiveTab('bookings')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#3b82f6',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}
                >
                  View All →
                </button>
              </div>

              {recentBookings.length > 0 ? (
                <div>
                  {recentBookings.slice(0, 5).map((booking, index) => (
                    <div
                      key={booking._id || index}
                      style={{
                        padding: '0.75rem 0',
                        borderBottom: index < recentBookings.length - 1 ? '1px solid #f1f5f9' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: '500', color: '#1e293b', margin: 0, fontSize: '0.9rem' }}>
                          Booking #{booking.bookingId || booking._id?.slice(-8)}
                        </p>
                        <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0.25rem 0 0' }}>
                          {booking.serviceType} • {new Date(booking.startDate || booking.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <span style={{
                        padding: '0.2rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        backgroundColor: 
                          booking.status === 'completed' ? '#d1fae5' :
                          booking.status === 'in-progress' ? '#dbeafe' :
                          booking.status === 'pending' ? '#fef3c7' : '#f1f5f9',
                        color:
                          booking.status === 'completed' ? '#065f46' :
                          booking.status === 'in-progress' ? '#1e40af' :
                          booking.status === 'pending' ? '#92400e' : '#64748b'
                      }}>
                        {booking.status?.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
                  <p>No bookings yet</p>
                </div>
              )}
            </div>
          </div>
        );

            case 'bookings':
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', margin: 0 }}>📅 My Bookings</h3>
              <button onClick={loadDashboardData} style={{ padding: '0.4rem 1rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>🔄 Refresh</button>
            </div>

            {recentBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', backgroundColor: 'white', borderRadius: '0.75rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📋</div>
                <p>No bookings yet</p>
              </div>
            ) : (
              recentBookings.map((booking) => {
                const milestone = booking.milestones?.[0];
                const hasMilestone = !!milestone;
                const isLegacy = !hasMilestone;

                return (
                  <div key={booking._id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <h4 style={{ fontWeight: 'bold', margin: 0, fontSize: '1rem' }}>
                          Booking #{booking._id?.slice(-8)}
                        </h4>
                        <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                          {booking.serviceType} • {new Date(booking.date || booking.createdAt).toLocaleDateString('en-IN')} • {booking.startTime}–{booking.endTime}
                        </p>
                        <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                          Patient: {booking.patientName || 'N/A'} • 📞 {booking.patientPhone || 'N/A'}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '1.2rem', margin: 0, color: '#059669' }}>₹{booking.totalAmount || 0}</p>
                        <p style={{ color: '#64748b', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>Earnings: ₹{booking.caregiverEarnings || 0}</p>
                      </div>
                    </div>

                    {isLegacy ? (
                      <div style={{ padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '0.5rem', border: '1px solid #fcd34d' }}>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400e' }}>
                          ⚠️ Legacy booking — no milestone tracking. Status: <strong>{booking.status?.toUpperCase()}</strong>
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Milestone Timeline */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                          <MilestoneStep label="Pending" active={milestone.status === 'pending'} done={['checked_in','completed'].includes(milestone.status) || milestone.paymentStatus !== 'captured'} />
                          <span style={{ color: '#cbd5e1' }}>→</span>
                          <MilestoneStep label="Checked In" active={milestone.status === 'checked_in'} done={milestone.status === 'completed' || milestone.familyConfirmed} />
                          <span style={{ color: '#cbd5e1' }}>→</span>
                          <MilestoneStep label="Completed" active={milestone.status === 'completed' && !milestone.familyConfirmed} done={milestone.familyConfirmed} />
                          <span style={{ color: '#cbd5e1' }}>→</span>
                          <MilestoneStep label="Confirmed" active={milestone.familyConfirmed && milestone.paymentStatus !== 'released'} done={milestone.paymentStatus === 'released'} />
                          <span style={{ color: '#cbd5e1' }}>→</span>
                          <MilestoneStep label="Released" active={milestone.paymentStatus === 'released'} done={booking.totalReleased > 0} />
                        </div>

                        {/* Milestone Details */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                          <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '600', margin: 0, textTransform: 'uppercase' }}>Milestone Amount</p>
                            <p style={{ fontWeight: '600', margin: '0.25rem 0 0' }}>₹{milestone.amount || 0}</p>
                          </div>
                          <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '600', margin: 0, textTransform: 'uppercase' }}>Payment Status</p>
                            <p style={{ fontWeight: '600', margin: '0.25rem 0 0', color: milestone.paymentStatus === 'released' ? '#059669' : milestone.paymentStatus === 'releasable' ? '#f59e0b' : '#64748b' }}>
                              {milestone.paymentStatus?.toUpperCase() || 'N/A'}
                            </p>
                          </div>
                          <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '600', margin: 0, textTransform: 'uppercase' }}>Family Confirmed</p>
                            <p style={{ fontWeight: '600', margin: '0.25rem 0 0', color: milestone.familyConfirmed ? '#059669' : '#94a3b8' }}>
                              {milestone.familyConfirmed ? '✅ Yes' : '⏳ Pending'}
                            </p>
                          </div>
                          {milestone.familyRating && (
                            <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem' }}>
                              <p style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '600', margin: 0, textTransform: 'uppercase' }}>Patient Rating</p>
                              <p style={{ fontWeight: '600', margin: '0.25rem 0 0', color: '#f59e0b' }}>⭐ {milestone.familyRating}/5</p>
                            </div>
                          )}
                        </div>

                        {/* Check-in / Check-out Actions */}
                        {milestone.status === 'pending' && (
                          <button
                            onClick={() => handleCheckIn(booking._id)}
                            style={{ padding: '0.75rem 2rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '0.95rem' }}
                          >
                            📍 Check In
                          </button>
                        )}

                        {milestone.status === 'checked_in' && (
                          <CheckoutForm bookingId={booking._id} onSuccess={loadDashboardData} />
                        )}

                        {milestone.status === 'completed' && !milestone.familyConfirmed && (
                          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#eff6ff', borderRadius: '0.5rem', border: '1px solid #bfdbfe' }}>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#1e40af' }}>
                              ✅ You've checked out. Waiting for patient confirmation (auto-confirms after 24 hours).
                            </p>
                          </div>
                        )}

                        {milestone.dispute?.status === 'open' && (
                          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fef2f2', borderRadius: '0.5rem', border: '1px solid #fecaca' }}>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#991b1b' }}>
                              ⚠️ Patient disputed this milestone: "{milestone.dispute.reason}". Admin is reviewing.
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        );

      case 'profile':
        return (
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1.5rem' }}>👤 My Profile</h3>
              
              {profile ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                  <ProfileField label="Full Name" value={profile.fullName} />
                  <ProfileField label="Email" value={profile.email} />
                  <ProfileField label="Phone" value={profile.phone} />
                  <ProfileField label="Gender" value={profile.gender} />
                  <ProfileField label="Experience" value={`${profile.experienceYears || 0} years`} />
                  <ProfileField label="Service Type" value={profile.serviceType} />
                  <ProfileField label="City" value={profile.location?.city} />
                  <ProfileField label="State" value={profile.location?.state} />
                  <ProfileField label="Verification" value={profile.isVerified ? '✅ Verified' : '⏳ Pending'} />
                  <ProfileField label="Background Check" value={profile.backgroundCheckStatus} />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  <p>Loading profile...</p>
                </div>
              )}
            </div>
          </div>
        );

                  case 'earnings':
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', margin: 0 }}>💰 Earnings & Settlements</h3>
              <button onClick={loadEarnings} style={{ padding: '0.4rem 1rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>🔄 Refresh</button>
            </div>

            {earningsLoading ? (
              <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</p>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #059669' }}>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Total Earned</p>
                    <p style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#059669', margin: '0.25rem 0 0' }}>₹{(earnings?.totalEarned || 0).toLocaleString()}</p>
                  </div>
                  <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #2563eb' }}>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Available for Settlement</p>
                    <p style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#2563eb', margin: '0.25rem 0 0' }}>₹{(earnings?.availableForSettlement || 0).toLocaleString()}</p>
                  </div>
                  <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #f59e0b' }}>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Pending Settlement</p>
                    <p style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#f59e0b', margin: '0.25rem 0 0' }}>₹{(earnings?.pendingSettlement || 0).toLocaleString()}</p>
                  </div>
                  <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #64748b' }}>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Settled</p>
                    <p style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#64748b', margin: '0.25rem 0 0' }}>₹{(earnings?.settledAmount || 0).toLocaleString()}</p>
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <button onClick={handleRequestSettlement} disabled={!earnings?.availableForSettlement || requesting} style={{ padding: '0.75rem 2rem', backgroundColor: earnings?.availableForSettlement ? '#059669' : '#94a3b8', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', fontSize: '0.95rem', cursor: earnings?.availableForSettlement && !requesting ? 'pointer' : 'not-allowed' }}>
                    {requesting ? '⏳ Requesting...' : `Request Settlement (₹${(earnings?.availableForSettlement || 0).toLocaleString()})`}
                  </button>
                  <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.5rem' }}>Settlement requests are processed within 3-5 business days.</p>
                </div>

                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <h4 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>📋 Settlement History</h4>
                  {settlements.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '0.75rem', color: '#64748b' }}>Settlement ID</th>
                            <th style={{ padding: '0.75rem', color: '#64748b' }}>Amount</th>
                            <th style={{ padding: '0.75rem', color: '#64748b' }}>Status</th>
                            <th style={{ padding: '0.75rem', color: '#64748b' }}>Requested</th>
                            <th style={{ padding: '0.75rem', color: '#64748b' }}>Settled</th>
                          </tr>
                        </thead>
                        <tbody>
                          {settlements.map(s => (
                            <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>{s.settlementId}</td>
                              <td style={{ padding: '0.75rem', fontWeight: '600' }}>₹{s.amount.toLocaleString()}</td>
                              <td style={{ padding: '0.75rem' }}>
                                <span style={{ padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600', backgroundColor: s.status === 'settled' ? '#d1fae5' : s.status === 'processing' ? '#fef3c7' : s.status === 'failed' ? '#fecaca' : '#f1f5f9', color: s.status === 'settled' ? '#065f46' : s.status === 'processing' ? '#92400e' : s.status === 'failed' ? '#991b1b' : '#64748b' }}>
                                  {s.status.toUpperCase()}
                                </span>
                              </td>
                              <td style={{ padding: '0.75rem', color: '#64748b' }}>{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
                              <td style={{ padding: '0.75rem', color: '#64748b' }}>{s.settledAt ? new Date(s.settledAt).toLocaleDateString('en-IN') : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No settlements yet. Click "Request Settlement" above to request a payout.</p>
                  )}
                </div>
              </>
            )}
          </div>
        );

      case 'reviews':
        return (
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>⭐ Reviews & Ratings</h3>
              <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {stats.rating?.toFixed(1) || '0.0'}
              </div>
              <div style={{ color: '#f59e0b', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                {'★'.repeat(Math.floor(stats.rating || 0))}{'☆'.repeat(5 - Math.floor(stats.rating || 0))}
              </div>
              <p style={{ color: '#64748b' }}>
                Based on {stats.totalPatients || 0} reviews
              </p>
            </div>
          </div>
        );

      case 'availability':
        return (
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>🕒 Availability Settings</h3>
              <div style={{
                backgroundColor: isAvailable ? '#f0fdf4' : '#fef2f2',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                textAlign: 'center',
                border: `2px solid ${isAvailable ? '#bbf7d0' : '#fecaca'}`
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                  {isAvailable ? '🟢' : '🔴'}
                </div>
                <p style={{ fontWeight: '600', fontSize: '1.1rem', color: isAvailable ? '#065f46' : '#991b1b' }}>
                  {isAvailable ? 'You are currently Online' : 'You are currently Offline'}
                </p>
                <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                  {isAvailable ? 'Patients can find and book your services' : 'You are hidden from patient search results'}
                </p>
                <button
                  onClick={handleToggleAvailability}
                  style={{
                    padding: '0.75rem 2rem',
                    backgroundColor: isAvailable ? '#ef4444' : '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  {isAvailable ? 'Go Offline' : 'Go Online'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'corporate':
        return (
          <div>
            <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 8 }}>🏢 Corporate Plans</h2>
            <p style={{ color: '#64748b', marginBottom: 16 }}>Offer corporate elder care and home care packages to companies.</p>
            <CorporatePlansTab providerType="caregivers" providerId={providerId} token={token} />
          </div>
        );

      case 'settings':
        return (
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>⚙️ Settings</h3>
              <p style={{ color: '#64748b' }}>Settings coming soon.</p>
            </div>
          </div>
        );

      default:
        return (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '3rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚧</div>
            <h3 style={{ color: '#1e293b' }}>Coming Soon</h3>
            <p style={{ color: '#64748b' }}>This section is under development.</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f3f4f6'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem', animation: 'spin 1s linear infinite' }}>⏳</div>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Loading dashboard...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

    return (
    <>
      {toast && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 9999,
          backgroundColor: '#1e293b',
          color: 'white',
          padding: '0.75rem 1.25rem',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          fontWeight: '600',
          fontSize: '0.9rem',
        }}>
          {toast}
        </div>
      )}
      <ProviderDashboardLayout
        title="Caregiver Portal"
        icon="🏠"
        sidebarItems={sidebarItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userName={profile?.fullName || 'Caregiver'}
        userRole={`${profile?.serviceType || 'Home Care'} Provider`}
        logout={handleLogout}
      >
        {renderContent()}
      </ProviderDashboardLayout>
    </>
  );
};

// Helper component
const ProfileField = ({ label, value }) => (
  <div style={{
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
    borderRadius: '0.5rem',
    border: '1px solid #e2e8f0'
  }}>
    <p style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', margin: '0 0 0.25rem' }}>
      {label}
    </p>
    <p style={{ color: '#1e293b', fontWeight: '500', margin: 0, fontSize: '0.9rem' }}>
      {value || 'N/A'}
    </p>
  </div>
);

const MilestoneStep = ({ label, active, done }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
    <div style={{
      width: '24px', height: '24px', borderRadius: '50%',
      backgroundColor: done ? '#059669' : active ? '#3b82f6' : '#e2e8f0',
      color: 'white',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.7rem', fontWeight: 'bold',
    }}>
      {done ? '✓' : active ? '•' : ''}
    </div>
    <span style={{ fontSize: '0.8rem', color: done || active ? '#1e293b' : '#94a3b8', fontWeight: done || active ? '600' : '400' }}>
      {label}
    </span>
  </div>
);

const CheckoutForm = ({ bookingId, onSuccess }) => {
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const availableTasks = ['bathing', 'meals', 'medication', 'mobility', 'companionship', 'housekeeping'];

  const toggleTask = (t) => {
    setTasks((prev) => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  const submit = async () => {
    if (!window.confirm('Check out and mark this service as completed?')) return;
    setSubmitting(true);
    try {
      const pos = await new Promise((resolve) => {
        if (!navigator.geolocation) return resolve({ lat: 0, lng: 0 });
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => resolve({ lat: 0, lng: 0 })
        );
      });
      await checkoutCaregiver(bookingId, { lat: pos.lat, lng: pos.lng, tasksCompleted: tasks, notes });
      alert('Checked out! Patient will be notified to confirm.');
      onSuccess();
    } catch (e) {
      alert('Check-out failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
      <h4 style={{ fontWeight: 'bold', margin: '0 0 0.75rem', fontSize: '0.95rem' }}>✅ Complete Check-Out</h4>
      <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 0.75rem' }}>Select tasks completed today:</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
        {availableTasks.map((t) => (
          <button
            key={t}
            onClick={() => toggleTask(t)}
            style={{
              padding: '0.4rem 0.8rem',
              backgroundColor: tasks.includes(t) ? '#059669' : 'white',
              color: tasks.includes(t) ? 'white' : '#475569',
              border: `1px solid ${tasks.includes(t) ? '#059669' : '#e2e8f0'}`,
              borderRadius: '9999px',
              fontSize: '0.8rem',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            {tasks.includes(t) ? '✓ ' : ''}{t}
          </button>
        ))}
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        placeholder="Notes about today's care (optional)..."
        style={{ width: '100%', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.9rem', marginBottom: '0.75rem' }}
      />
      <button
        onClick={submit}
        disabled={submitting}
        style={{ padding: '0.6rem 1.5rem', backgroundColor: submitting ? '#94a3b8' : '#059669', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: submitting ? 'not-allowed' : 'pointer' }}
      >
        {submitting ? '⏳ Checking out...' : '✅ Check Out & Complete'}
      </button>
    </div>
  );
};

const ReplyBox = ({ noteId, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await uploadCaregiverFile(fd);
      setDocumentUrl(res.data?.url || '');
      alert('File uploaded successfully');
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const submit = async () => {
    if (!message.trim()) return alert('Please enter a message');
    setSubmitting(true);
    try {
      await replyToAdminNote({ noteId, message: message.trim(), documentUrl: documentUrl.trim() || undefined });
      alert('Reply submitted! Admin will review.');
      setMessage('');
      setDocumentUrl('');
      onSuccess?.();
    } catch (e) {
      alert('Failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed #cbd5e1' }}>
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="Your reply to admin..." style={{ width: '100%', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.9rem' }} />
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFileUpload} style={{ display: 'none' }} />
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} style={{ padding: '0.5rem 1rem', backgroundColor: uploading ? '#94a3b8' : '#f59e0b', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: uploading ? 'not-allowed' : 'pointer', fontSize: '0.85rem' }}>
          {uploading ? '⏳ Uploading...' : '📎 Upload Document'}
        </button>
        <input type="url" value={documentUrl} onChange={(e) => setDocumentUrl(e.target.value)} placeholder="Or paste a URL (Google Drive, etc.)" style={{ flex: 1, minWidth: '200px', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} />
      </div>
      {documentUrl && (
        <a href={documentUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.8rem', color: '#3b82f6' }}>
          ✅ Document attached — click to preview
        </a>
      )}
      <button onClick={submit} disabled={submitting} style={{ marginTop: '0.5rem', padding: '0.5rem 1rem', backgroundColor: submitting ? '#94a3b8' : '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: submitting ? 'not-allowed' : 'pointer' }}>
        {submitting ? 'Sending...' : '↩️ Reply to Admin'}
      </button>
    </div>
  );
};

export default CaregiverDashboard;

