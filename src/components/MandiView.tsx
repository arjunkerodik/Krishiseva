import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown, MapPin, Loader2, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { MandiPrice, Language } from '../types';
import { getMandiPrices, generateSpeech } from '../services/geminiService';

interface MandiViewProps {
  language: Language;
}

export const MandiView: React.FC<MandiViewProps> = ({ language }) => {
  const [crop, setCrop] = useState('');
  const [location, setLocation] = useState('');
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const autoFetch = async () => {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
        const loc = `${pos.coords.latitude}, ${pos.coords.longitude}`;
        setLocation(loc);
      } catch (e) {
        console.log("Auto-location skipped");
      }
    };
    autoFetch();
  }, []);

  const handleSpeak = async () => {
    if (isSpeaking) {
      audio?.pause();
      setIsSpeaking(false);
      return;
    }

    if (prices.length === 0) return;

    const bestMarket = prices.reduce((prev, current) => {
      const prevPrice = parseFloat(prev.price.replace(/[^0-9.]/g, ''));
      const currPrice = parseFloat(current.price.replace(/[^0-9.]/g, ''));
      return currPrice > prevPrice ? current : prev;
    }, prices[0]);

    const textToSpeak = `
      ${language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು' : 'Mandi Prices'}. 
      ${language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}: ${crop}. 
      ${language === 'kn' ? 'ಅತ್ಯುತ್ತಮ ಮಾರುಕಟ್ಟೆ' : 'Best Market'}: ${bestMarket.market}.
      ${language === 'kn' ? 'ಬೆಲೆ' : 'Price'}: ${bestMarket.price} ${language === 'kn' ? 'ಪ್ರತಿ' : 'per'} ${bestMarket.unit}.
    `;

    const audioUrl = await generateSpeech(textToSpeak);
    if (audioUrl) {
      const newAudio = new Audio(audioUrl);
      setAudio(newAudio);
      newAudio.play();
      setIsSpeaking(true);
      newAudio.onended = () => setIsSpeaking(false);
    }
  };

  const fetchPrices = async () => {
    if (!crop) return;
    setLoading(true);
    try {
      const data = await getMandiPrices(crop, location || 'Karnataka', language);
      setPrices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const labels = {
    en: {
      title: 'Mandi Prices',
      subtitle: 'Real-time market rates for your crops',
      cropPlaceholder: 'Enter crop name (e.g. Tomato)',
      locPlaceholder: 'Location (optional)',
      search: 'Check Prices',
      bestMarket: 'Best Market Suggestion',
      market: 'Market',
      price: 'Price',
      trend: 'Trend'
    },
    kn: {
      title: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
      subtitle: 'ನಿಮ್ಮ ಬೆಳೆಗಳಿಗೆ ನೈಜ-ಸಮಯದ ಮಾರುಕಟ್ಟೆ ದರಗಳು',
      cropPlaceholder: 'ಬೆಳೆ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಉದಾ: ಟೊಮೆಟೊ)',
      locPlaceholder: 'ಸ್ಥಳ (ಐಚ್ಛಿಕ)',
      search: 'ಬೆಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
      bestMarket: 'ಅತ್ಯುತ್ತಮ ಮಾರುಕಟ್ಟೆ ಸಲಹೆ',
      market: 'ಮಾರುಕಟ್ಟೆ',
      price: 'ಬೆಲೆ',
      trend: 'ಪ್ರವೃತ್ತಿ'
    }
  }[language];

  const bestMarket = prices.reduce((prev, current) => {
    const prevPrice = parseFloat(prev.price.replace(/[^0-9.]/g, ''));
    const currPrice = parseFloat(current.price.replace(/[^0-9.]/g, ''));
    return currPrice > prevPrice ? current : prev;
  }, prices[0]);

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-white p-6 rounded-[32px] shadow-sm border border-black/5">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder={labels.cropPlaceholder}
              className="w-full pl-12 pr-4 py-4 bg-farm-earth rounded-2xl focus:outline-none focus:ring-2 focus:ring-farm-green/20"
            />
          </div>
          <div className="flex-1 relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={labels.locPlaceholder}
              className="w-full pl-12 pr-4 py-4 bg-farm-earth rounded-2xl focus:outline-none focus:ring-2 focus:ring-farm-green/20"
            />
          </div>
          <button
            onClick={fetchPrices}
            disabled={loading || !crop}
            className="px-8 py-4 bg-farm-green text-white rounded-2xl font-bold disabled:opacity-50 hover:shadow-lg transition-all"
          >
            {loading ? <Loader2 className="animate-spin" /> : labels.search}
          </button>
          {prices.length > 0 && (
            <button
              onClick={handleSpeak}
              className={`p-4 rounded-2xl transition-all ${isSpeaking ? 'bg-farm-green text-white' : 'bg-farm-earth text-farm-green hover:bg-farm-green/10'}`}
            >
              {isSpeaking ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          )}
        </div>

        {prices.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">{labels.bestMarket}</h4>
                <p className="text-xl font-bold text-emerald-900">{bestMarket.market}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-emerald-600">{bestMarket.price} <span className="text-sm font-normal">/{bestMarket.unit}</span></p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-black/5">
              <table className="w-full text-left">
                <thead className="bg-farm-earth text-farm-green text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">{labels.market}</th>
                    <th className="px-6 py-4">{labels.price}</th>
                    <th className="px-6 py-4">{labels.trend}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {prices.map((p, i) => (
                    <tr key={i} className="hover:bg-farm-earth/50 transition-colors">
                      <td className="px-6 py-4 font-medium">{p.market}</td>
                      <td className="px-6 py-4 font-bold text-farm-green">{p.price} <span className="text-[10px] font-normal opacity-60">/{p.unit}</span></td>
                      <td className="px-6 py-4">
                        {p.trend === 'up' ? <TrendingUp className="text-emerald-500 w-5 h-5" /> : 
                         p.trend === 'down' ? <TrendingDown className="text-red-500 w-5 h-5" /> : 
                         <span className="text-gray-400">●</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
