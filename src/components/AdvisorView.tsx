import React, { useState, useEffect } from 'react';
import { CloudRain, Sprout, BarChart3, MapPin, Loader2, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { CropAdvice, Language } from '../types';
import { getCropAdvice, generateSpeech } from '../services/geminiService';

interface AdvisorViewProps {
  language: Language;
}

export const AdvisorView: React.FC<AdvisorViewProps> = ({ language }) => {
  const [location, setLocation] = useState('');
  const [advice, setAdvice] = useState<CropAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const autoFetch = async () => {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
        const loc = `${pos.coords.latitude}, ${pos.coords.longitude}`;
        setLocation(loc);
        // Automatically fetch advice once location is found
        setLoading(true);
        const data = await getCropAdvice(loc, language);
        setAdvice(data);
      } catch (e) {
        console.log("Auto-location skipped");
      } finally {
        setLoading(false);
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

    if (!advice) return;

    const textToSpeak = `
      ${language === 'kn' ? 'ಬೆಳೆ ಸಲಹೆಗಾರ' : 'Crop Advice'}. 
      ${language === 'kn' ? 'ಬೆಳೆಯಲು ಉತ್ತಮ ಬೆಳೆ' : 'Best crop to grow'}: ${advice.bestCrop}. 
      ${language === 'kn' ? 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ' : 'Expected yield'}: ${advice.expectedYield}.
      ${language === 'kn' ? 'ಮಳೆ ಮುನ್ಸೂಚನೆ' : 'Rain prediction'}: ${advice.rainPrediction}.
      ${advice.reasoning}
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

  const fetchAdvice = async () => {
    setLoading(true);
    try {
      // Try to get actual location if possible
      let loc = location;
      if (!loc) {
        const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
        loc = `${pos.coords.latitude}, ${pos.coords.longitude}`;
      }
      const data = await getCropAdvice(loc, language);
      setAdvice(data);
    } catch (err) {
      console.error(err);
      // Fallback to manual location if geo fails
      if (!location) alert(language === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ' : 'Please enter a location');
    } finally {
      setLoading(false);
    }
  };

  const labels = {
    en: {
      title: 'Crop Advisor',
      subtitle: 'Personalized farming insights',
      locPlaceholder: 'Enter your village/city',
      getAdvice: 'Get Expert Advice',
      bestCrop: 'Best Crop to Grow',
      yield: 'Expected Yield',
      rain: 'Rain Prediction',
      why: 'Why this crop?'
    },
    kn: {
      title: 'ಬೆಳೆ ಸಲಹೆಗಾರ',
      subtitle: 'ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಕೃಷಿ ಒಳನೋಟಗಳು',
      locPlaceholder: 'ನಿಮ್ಮ ಗ್ರಾಮ/ನಗರವನ್ನು ನಮೂದಿಸಿ',
      getAdvice: 'ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ',
      bestCrop: 'ಬೆಳೆಯಲು ಉತ್ತಮ ಬೆಳೆ',
      yield: 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ',
      rain: 'ಮಳೆ ಮುನ್ಸೂಚನೆ',
      why: 'ಈ ಬೆಳೆ ಏಕೆ?'
    }
  }[language];

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-white p-8 rounded-[32px] shadow-sm border border-black/5">
        <div className="flex gap-4 mb-8">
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
            onClick={fetchAdvice}
            disabled={loading}
            className="px-8 py-4 bg-farm-green text-white rounded-2xl font-bold disabled:opacity-50 hover:shadow-lg transition-all"
          >
            {loading ? <Loader2 className="animate-spin" /> : labels.getAdvice}
          </button>
          {advice && (
            <button
              onClick={handleSpeak}
              className={`p-4 rounded-2xl transition-all ${isSpeaking ? 'bg-farm-green text-white' : 'bg-farm-earth text-farm-green hover:bg-farm-green/10'}`}
            >
              {isSpeaking ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          )}
        </div>

        {advice && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-farm-green/5 rounded-3xl border border-farm-green/10">
              <div className="flex items-center gap-3 mb-4">
                <Sprout className="text-farm-green w-6 h-6" />
                <h4 className="font-bold text-farm-green uppercase tracking-wider text-xs">{labels.bestCrop}</h4>
              </div>
              <p className="serif text-3xl font-bold text-farm-green">{advice.bestCrop}</p>
            </div>

            <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
              <div className="flex items-center gap-3 mb-4">
                <CloudRain className="text-blue-600 w-6 h-6" />
                <h4 className="font-bold text-blue-800 uppercase tracking-wider text-xs">{labels.rain}</h4>
              </div>
              <p className="text-lg font-medium text-blue-900">{advice.rainPrediction}</p>
            </div>

            <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="text-amber-600 w-6 h-6" />
                <h4 className="font-bold text-amber-800 uppercase tracking-wider text-xs">{labels.yield}</h4>
              </div>
              <p className="text-2xl font-black text-amber-900">{advice.expectedYield}</p>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-black/5 md:col-span-2">
              <h4 className="font-bold text-gray-400 uppercase tracking-wider text-xs mb-3">{labels.why}</h4>
              <p className="text-gray-700 leading-relaxed">{advice.reasoning}</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
