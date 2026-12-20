import React, { useState, useEffect } from 'react';
import api from '../services/api';

const SOSButton = ({ bookingId, bookingType, className = '' }) => {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    const checkActive = async () => {
      try {
        const res = await api.get('/sos/my');
        const active = (res.data?.data || []).find(a => ['active', 'acknowledged'].includes(a.status));
        if (active) setActiveAlert(active);
      } catch (e) { /* ignore */ }
    };
    checkActive();
  }, []);

  const triggerSOS = async () => {
    setLoading(true);
    try {
      let coords = null;
      if (navigator.geolocation) {
        coords = await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            () => resolve(null),
            { timeout: 5000 }
          );
        });
      }
      if (!coords) {
        alert('Location is required for SOS. Please enable GPS.');
        setLoading(false);
        return;
      }
      const res = await api.post('/sos', {
        lat: coords.lat,
        lng: coords.lng,
        bookingId,
        bookingType,
        message: 'Emergency SOS triggered by user',
      });
      setActiveAlert(res.data?.data);
      alert('SOS alert sent. Admin and emergency contacts have been notified.');
      setShowConfirm(false);
    } catch (err) {
      alert('Failed to send SOS: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (activeAlert) {
    return (
      <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999, background: '#dc2626', color: 'white', padding: '12px 20px', borderRadius: '8px', fontWeight: 'bold' }}>
        🆘 SOS Active — Admin Notified
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className={`bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg ${className}`}
        style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999 }}
      >
        🆘 SOS
      </button>

      {showConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ color: '#dc2626', marginBottom: '12px' }}>🚨 Trigger Emergency SOS?</h2>
            <p style={{ marginBottom: '16px' }}>This will alert admin and your emergency contacts with your current location.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={triggerSOS} disabled={loading} style={{ background: '#dc2626', color: 'white', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                {loading ? 'Sending...' : 'YES, SEND SOS'}
              </button>
              <button onClick={() => setShowConfirm(false)} style={{ background: '#e5e7eb', color: '#111', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SOSButton;