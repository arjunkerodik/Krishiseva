import { useState, useEffect } from 'react';
import { Leaf, Languages, Loader2, RefreshCw, Stethoscope, ShoppingBag, Lightbulb, Users, CloudSun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageUpload } from './components/ImageUpload';
import { AnalysisResultView } from './components/AnalysisResultView';
import { MandiView } from './components/MandiView';
import { AdvisorView } from './components/AdvisorView';
import { CommunityView } from './components/CommunityView';
import { WeatherView } from './components/WeatherView';
import { Language, AnalysisResult, AppTab } from './types';
import { analyzeCropImage } from './services/geminiService';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<AppTab>('doctor');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  const handleImageSelected = async (base64: string) => {
    if (!base64) {
      setCurrentImage(null);
      setResult(null);
      return;
    }

    setCurrentImage(base64);
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await analyzeCropImage(base64, language);
      setResult(analysis);
    } catch (err) {
      console.error("Analysis error:", err);
      setError(language === 'kn' ? "ವಿಶ್ಲೇಷಿಸುವಲ್ಲಿ ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." : "Failed to analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'kn' : 'en');
  };

  const tabs = [
    { id: 'doctor', icon: Stethoscope, label: language === 'en' ? 'Doctor' : 'ಡಾಕ್ಟರ್' },
    { id: 'mandi', icon: ShoppingBag, label: language === 'en' ? 'Mandi' : 'ಮಾರುಕಟ್ಟೆ' },
    { id: 'weather', icon: CloudSun, label: language === 'en' ? 'Weather' : 'ಹವಾಮಾನ' },
    { id: 'advisor', icon: Lightbulb, label: language === 'en' ? 'Advisor' : 'ಸಲಹೆಗಾರ' },
    { id: 'community', icon: Users, label: language === 'en' ? 'Community' : 'ಸಮುದಾಯ' },
  ];

  return (
    <div className="min-h-screen bg-farm-earth pb-32 selection:bg-farm-green/10">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-black/5">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-farm-green rounded-xl flex items-center justify-center shadow-lg shadow-farm-green/20">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="serif text-2xl font-bold text-farm-green leading-none">KrishiSeva</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-farm-green/60 mt-1">AI Smart Farming</p>
            </div>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-4 py-2 bg-farm-earth rounded-full text-farm-green font-medium hover:bg-farm-green/10 transition-colors border border-black/5"
          >
            <Languages className="w-4 h-4" />
            <span>{language === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
          </motion.button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'doctor' && (
            <motion.div 
              key="doctor" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {!currentImage && (
                <div className="text-center mb-12">
                  <motion.h2 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="serif text-5xl md:text-6xl font-bold text-farm-green mb-4"
                  >
                    {language === 'en' ? 'AI Crop Doctor' : 'AI ಬೆಳೆ ಡಾಕ್ಟರ್'}
                  </motion.h2>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-600 text-lg max-w-xl mx-auto"
                  >
                    {language === 'en' 
                      ? 'Upload a photo of your crop leaf to instantly detect diseases and get expert treatment advice.' 
                      : 'ರೋಗಗಳನ್ನು ತಕ್ಷಣವೇ ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ತಜ್ಞರ ಚಿಕಿತ್ಸೆಯ ಸಲಹೆಯನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಬೆಳೆ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'}
                  </motion.p>
                </div>
              )}

              <ImageUpload onImageSelected={handleImageSelected} language={language} />

              {isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-farm-green animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Leaf className="w-4 h-4 text-farm-green/30" />
                    </div>
                  </div>
                  <p className="mt-4 font-medium text-farm-green animate-pulse">
                    {language === 'en' ? 'Analyzing your crop...' : 'ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...'}
                  </p>
                </motion.div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 p-6 bg-red-50 border border-red-100 rounded-[32px] text-red-600 text-center font-medium"
                >
                  {error}
                </motion.div>
              )}

              {result && (
                <div className="relative">
                  <AnalysisResultView result={result} language={language} />
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-center mt-8"
                  >
                    <button
                      onClick={() => { setCurrentImage(null); setResult(null); }}
                      className="flex items-center gap-2 px-8 py-4 bg-farm-green text-white rounded-full font-bold shadow-xl shadow-farm-green/20 hover:scale-105 transition-transform"
                    >
                      <RefreshCw className="w-5 h-5" />
                      {language === 'en' ? 'Analyze Another' : 'ಮತ್ತೊಂದು ವಿಶ್ಲೇಷಿಸಿ'}
                    </button>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'mandi' && (
            <motion.div 
              key="mandi" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="text-center mb-12">
                <h2 className="serif text-5xl font-bold text-farm-green mb-4">
                  {language === 'en' ? 'Mandi Prices' : 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು'}
                </h2>
              </div>
              <MandiView language={language} />
            </motion.div>
          )}

          {activeTab === 'weather' && (
            <motion.div 
              key="weather" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <WeatherView language={language} />
            </motion.div>
          )}

          {activeTab === 'advisor' && (
            <motion.div 
              key="advisor" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="text-center mb-12">
                <h2 className="serif text-5xl font-bold text-farm-green mb-4">
                  {language === 'en' ? 'Crop Advisor' : 'ಬೆಳೆ ಸಲಹೆಗಾರ'}
                </h2>
              </div>
              <AdvisorView language={language} />
            </motion.div>
          )}

          {activeTab === 'community' && (
            <motion.div 
              key="community" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="text-center mb-12">
                <h2 className="serif text-5xl font-bold text-farm-green mb-4">
                  {language === 'en' ? 'Community Alerts' : 'ಸಮುದಾಯ ಎಚ್ಚರಿಕೆಗಳು'}
                </h2>
              </div>
              <CommunityView language={language} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl border border-black/5 rounded-[32px] shadow-2xl px-4 py-3 flex items-center gap-2 z-50">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as AppTab); setCurrentImage(null); setResult(null); }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl transition-all duration-300 ${
                isActive ? 'bg-farm-green text-white shadow-lg shadow-farm-green/20 scale-105' : 'text-farm-green/60 hover:bg-farm-green/5'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
              {isActive && (
                <motion.span 
                  layoutId="nav-label"
                  className="font-bold text-sm whitespace-nowrap"
                >
                  {tab.label}
                </motion.span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
