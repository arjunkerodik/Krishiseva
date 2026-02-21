import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, Loader2, MapPin, CheckCircle2, AlertCircle, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { WeatherReport, Language } from '../types';
import { getWeatherReport, generateSpeech } from '../services/geminiService';

interface WeatherViewProps {
  language: Language;
}

export const WeatherView: React.FC<WeatherViewProps> = ({ language }) => {
  const [report, setReport] = useState<WeatherReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const fetchWeather = async (loc?: string) => {
    setLoading(true);
    try {
      let targetLoc = loc || location;
      if (!targetLoc) {
        const pos = await new Promise<GeolocationPosition>((res, rej) => 
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        );
        targetLoc = `${pos.coords.latitude}, ${pos.coords.longitude}`;
      }
      const data = await getWeatherReport(targetLoc, language);
      setReport(data);
    } catch (err) {
      console.error(err);
      if (!location) alert(language === 'kn' ? 'ಸ್ಥಳವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Could not fetch location automatically');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      audio?.pause();
      setIsSpeaking(false);
      return;
    }

    if (!report) return;

    const textToSpeak = `
      ${language === 'kn' ? 'ಹವಾಮಾನ ವರದಿ' : 'Weather Report'}. 
      ${language === 'kn' ? 'ತಾಪಮಾನ' : 'Temperature'}: ${report.temperature}. 
      ${language === 'kn' ? 'ಸ್ಥಿತಿ' : 'Condition'}: ${report.condition}.
      ${language === 'kn' ? 'ರೈತರಿಗೆ ಸಲಹೆ' : 'Advice'}: ${report.agriAdvice}.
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

  useEffect(() => {
    fetchWeather();
  }, []);

  const labels = {
    en: {
      title: 'Agri Weather',
      subtitle: 'Weather insights for your farm',
      humidity: 'Humidity',
      wind: 'Wind Speed',
      soil: 'Soil Moisture',
      spray: 'Spray Suitability',
      advice: 'Farmer Advice',
      forecast: '3-Day Forecast'
    },
    kn: {
      title: 'ಕೃಷಿ ಹವಾಮಾನ',
      subtitle: 'ನಿಮ್ಮ ಜಮೀನಿನ ಹವಾಮಾನ ಒಳನೋಟಗಳು',
      humidity: 'ಆರ್ದ್ರತೆ',
      wind: 'ಗಾಳಿಯ ವೇಗ',
      soil: 'ಮಣ್ಣಿನ ತೇವಾಂಶ',
      spray: 'ಸಿಂಪರಣೆ ಸೂಕ್ತತೆ',
      advice: 'ರೈತರಿಗೆ ಸಲಹೆ',
      forecast: '3-ದಿನದ ಮುನ್ಸೂಚನೆ'
    }
  }[language];

  const getWeatherIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes('rain')) return <CloudRain className="w-12 h-12 text-blue-500" />;
    if (c.includes('cloud')) return <Cloud className="w-12 h-12 text-gray-400" />;
    return <Sun className="w-12 h-12 text-amber-500" />;
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5 relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-farm-green/5 rounded-full -mr-16 -mt-16 blur-3xl" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h2 className="serif text-4xl font-bold text-farm-green mb-2">{labels.title}</h2>
            <p className="text-gray-500">{labels.subtitle}</p>
          </div>
          <div className="flex gap-2">
             <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={language === 'kn' ? 'ಸ್ಥಳ' : 'Location'}
              className="px-4 py-2 bg-farm-earth rounded-xl text-sm focus:outline-none border border-black/5"
            />
            <button 
              onClick={() => fetchWeather()}
              className="p-3 bg-farm-green text-white rounded-xl hover:shadow-lg transition-all"
            >
              <MapPin className="w-5 h-5" />
            </button>
            {report && (
              <button
                onClick={handleSpeak}
                className={`p-3 rounded-xl transition-all ${isSpeaking ? 'bg-farm-green text-white' : 'bg-farm-earth text-farm-green hover:bg-farm-green/10'}`}
              >
                {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-farm-green animate-spin mb-4" />
            <p className="text-farm-green font-medium animate-pulse">Fetching local weather...</p>
          </div>
        ) : report && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* Main Weather Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 flex items-center gap-8 p-8 bg-farm-earth/50 rounded-[32px] border border-black/5">
                {getWeatherIcon(report.condition)}
                <div>
                  <div className="text-6xl font-black text-farm-green mb-1">{report.temperature}</div>
                  <div className="text-xl font-medium text-farm-green/60 capitalize">{report.condition}</div>
                </div>
              </div>
              
              <div className="flex flex-col justify-center p-8 bg-farm-green text-white rounded-[32px] shadow-xl shadow-farm-green/20">
                <div className="flex items-center gap-2 mb-2 opacity-80">
                  {report.spraySuitability.toLowerCase().includes('good') ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  <span className="text-xs font-bold uppercase tracking-widest">{labels.spray}</span>
                </div>
                <p className="text-xl font-bold leading-tight">{report.spraySuitability}</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-6 bg-white border border-black/5 rounded-3xl flex flex-col items-center text-center">
                <Droplets className="w-6 h-6 text-blue-500 mb-3" />
                <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">{labels.humidity}</span>
                <span className="text-lg font-bold text-gray-900">{report.humidity}</span>
              </div>
              <div className="p-6 bg-white border border-black/5 rounded-3xl flex flex-col items-center text-center">
                <Wind className="w-6 h-6 text-teal-500 mb-3" />
                <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">{labels.wind}</span>
                <span className="text-lg font-bold text-gray-900">{report.windSpeed}</span>
              </div>
              <div className="p-6 bg-white border border-black/5 rounded-3xl flex flex-col items-center text-center">
                <Thermometer className="w-6 h-6 text-orange-500 mb-3" />
                <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">{labels.soil}</span>
                <span className="text-lg font-bold text-gray-900">{report.soilMoistureEstimate}</span>
              </div>
              <div className="p-6 bg-farm-green/5 border border-farm-green/10 rounded-3xl flex flex-col items-center text-center">
                <div className="w-6 h-6 bg-farm-green rounded-full mb-3 flex items-center justify-center text-[10px] text-white font-bold">AI</div>
                <span className="text-[10px] uppercase font-bold text-farm-green/60 mb-1">Agri Index</span>
                <span className="text-lg font-bold text-farm-green">Optimal</span>
              </div>
            </div>

            {/* AI Advice */}
            <div className="p-8 bg-white border-2 border-farm-green/10 rounded-[32px] relative">
              <div className="absolute top-0 left-8 -translate-y-1/2 px-4 py-1 bg-farm-green text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                {labels.advice}
              </div>
              <p className="text-gray-700 leading-relaxed italic">"{report.agriAdvice}"</p>
            </div>

            {/* Forecast */}
            <div>
              <h3 className="serif text-2xl font-bold text-farm-green mb-4">{labels.forecast}</h3>
              <div className="grid grid-cols-3 gap-4">
                {report.forecast.map((f, i) => (
                  <div key={i} className="p-6 bg-white border border-black/5 rounded-3xl text-center">
                    <div className="text-xs font-bold text-gray-400 uppercase mb-3">{f.day}</div>
                    <div className="flex justify-center mb-3">
                      {getWeatherIcon(f.condition)}
                    </div>
                    <div className="text-xl font-black text-farm-green">{f.temp}</div>
                    <div className="text-[10px] font-medium text-gray-500 capitalize">{f.condition}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
