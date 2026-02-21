import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, Send, MapPin, Bell, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PestAlert, Language } from '../types';

interface CommunityViewProps {
  language: Language;
}

export const CommunityView: React.FC<CommunityViewProps> = ({ language }) => {
  const [alerts, setAlerts] = useState<PestAlert[]>([]);
  const [crop, setCrop] = useState('');
  const [pest, setPest] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Initial fetch
    fetch('/api/alerts').then(res => res.json()).then(setAlerts);

    // WebSocket setup
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'NEW_ALERT') {
        setAlerts(prev => [data.alert, ...prev]);
        // Simple browser notification if supported
        if ("Notification" in window && Notification.permission === "granted") {
          const title = language === 'kn' ? 'ಹೊಸ ಕೀಟ ಎಚ್ಚರಿಕೆ!' : 'New Pest Alert!';
          const body = language === 'kn' 
            ? `${data.alert.location} ನಲ್ಲಿ ${data.alert.crop} ಮೇಲೆ ${data.alert.pest} ಕಂಡುಬಂದಿದೆ`
            : `${data.alert.pest} seen on ${data.alert.crop} in ${data.alert.location}`;
          new Notification(title, { body });
        }
      }
    };

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => socket.close();
  }, []);

  const reportPest = async () => {
    if (!crop || !pest || !location) return;
    setLoading(true);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crop, pest, location, lat: 0, lng: 0 })
      });
      if (res.ok) {
        setCrop(''); setPest(''); setLocation('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const labels = {
    en: {
      title: 'Community Alerts',
      subtitle: 'Report and track pest attacks near you',
      report: 'Report Pest Attack',
      crop: 'Crop Name',
      pest: 'Pest/Disease Name',
      loc: 'Location',
      send: 'Post Alert',
      recent: 'Recent Alerts'
    },
    kn: {
      title: 'ಸಮುದಾಯ ಎಚ್ಚರಿಕೆಗಳು',
      subtitle: 'ನಿಮ್ಮ ಹತ್ತಿರದ ಕೀಟ ದಾಳಿಗಳನ್ನು ವರದಿ ಮಾಡಿ ಮತ್ತು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      report: 'ಕೀಟ ದಾಳಿಯನ್ನು ವರದಿ ಮಾಡಿ',
      crop: 'ಬೆಳೆ ಹೆಸರು',
      pest: 'ಕೀಟ/ರೋಗದ ಹೆಸರು',
      loc: 'ಸ್ಥಳ',
      send: 'ಎಚ್ಚರಿಕೆ ಪೋಸ್ಟ್ ಮಾಡಿ',
      recent: 'ಇತ್ತೀಚಿನ ಎಚ್ಚರಿಕೆಗಳು'
    }
  }[language];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-black/5 sticky top-24">
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle className="text-red-500 w-6 h-6" />
            <h3 className="serif text-xl font-bold text-farm-green">{labels.report}</h3>
          </div>
          <div className="space-y-4">
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder={labels.crop}
              className="w-full px-4 py-3 bg-farm-earth rounded-xl focus:outline-none"
            />
            <input
              type="text"
              value={pest}
              onChange={(e) => setPest(e.target.value)}
              placeholder={labels.pest}
              className="w-full px-4 py-3 bg-farm-earth rounded-xl focus:outline-none"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={labels.loc}
              className="w-full px-4 py-3 bg-farm-earth rounded-xl focus:outline-none"
            />
            <button
              onClick={reportPest}
              disabled={loading || !crop || !pest || !location}
              className="w-full py-4 bg-red-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-600 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <><Send className="w-4 h-4" /> {labels.send}</>}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="serif text-2xl font-bold text-farm-green">{labels.recent}</h3>
          <Bell className="text-farm-green/40 w-5 h-5" />
        </div>
        <AnimatePresence initial={false}>
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-3xl shadow-sm border-l-4 border-red-500 flex items-start gap-4"
            >
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                <AlertCircle className="text-red-500 w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-lg text-gray-900">{alert.pest}</h4>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-gray-600 text-sm mb-3">
                  {language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}: <span className="font-bold text-farm-green">{alert.crop}</span> • 
                  {language === 'kn' ? ' ಸ್ಥಳ' : ' Location'}: <span className="font-bold text-farm-green">{alert.location}</span>
                </p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase tracking-widest">
                  <MapPin className="w-3 h-3" /> {language === 'kn' ? 'ಹತ್ತಿರದ ಎಚ್ಚರಿಕೆ' : 'Nearby Alert'}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
