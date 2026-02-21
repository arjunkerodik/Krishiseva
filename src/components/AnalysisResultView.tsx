import React, { useState } from 'react';
import { Volume2, VolumeX, ShieldCheck, AlertTriangle, Leaf } from 'lucide-react';
import { motion } from 'motion/react';
import { AnalysisResult, Language } from '../types';
import { generateSpeech } from '../services/geminiService';

interface AnalysisResultViewProps {
  result: AnalysisResult;
  language: Language;
}

export const AnalysisResultView: React.FC<AnalysisResultViewProps> = ({ result, language }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const handleSpeak = async () => {
    if (isSpeaking) {
      audio?.pause();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `
      ${language === 'kn' ? 'ಬೆಳೆ' : 'Crop'}: ${result.cropName}. 
      ${language === 'kn' ? 'ಸ್ಥಿತಿ' : 'Status'}: ${result.status === 'healthy' ? (language === 'kn' ? 'ಆರೋಗ್ಯಕರವಾಗಿದೆ' : 'Healthy') : (language === 'kn' ? 'ರೋಗಪೀಡಿತವಾಗಿದೆ' : 'Diseased')}.
      ${result.diseaseName ? `${language === 'kn' ? 'ರೋಗದ ಹೆಸರು' : 'Disease'}: ${result.diseaseName}.` : ''}
      ${result.description}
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

  const labels = {
    en: {
      crop: 'Crop',
      status: 'Status',
      disease: 'Disease',
      treatment: 'Treatment',
      prevention: 'Prevention',
      healthy: 'Healthy',
      diseased: 'Diseased',
      unknown: 'Unknown'
    },
    kn: {
      crop: 'ಬೆಳೆ',
      status: 'ಸ್ಥಿತಿ',
      disease: 'ರೋಗ',
      treatment: 'ಚಿಕಿತ್ಸೆ',
      prevention: 'ತಡೆಗಟ್ಟುವಿಕೆ',
      healthy: 'ಆರೋಗ್ಯಕರ',
      diseased: 'ರೋಗಪೀಡಿತ',
      unknown: 'ತಿಳಿದಿಲ್ಲ'
    }
  }[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto mt-8 bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden"
    >
      <div className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="serif text-3xl font-semibold text-farm-green mb-1">{result.cropName}</h2>
            <div className="flex items-center gap-2">
              {result.status === 'healthy' ? (
                <span className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
                  <ShieldCheck className="w-4 h-4" /> {labels.healthy}
                </span>
              ) : result.status === 'diseased' ? (
                <span className="flex items-center gap-1 text-amber-600 font-medium text-sm">
                  <AlertTriangle className="w-4 h-4" /> {labels.diseased}
                </span>
              ) : (
                <span className="text-gray-500 text-sm">{labels.unknown}</span>
              )}
            </div>
          </div>
          <button
            onClick={handleSpeak}
            className={`p-4 rounded-full transition-all ${isSpeaking ? 'bg-farm-green text-white scale-110' : 'bg-farm-earth text-farm-green hover:bg-farm-green/10'}`}
          >
            {isSpeaking ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
        </div>

        {result.diseaseName && (
          <div className="mb-6 p-4 bg-amber-50 rounded-2xl border border-amber-100">
            <h3 className="text-xs uppercase tracking-wider font-bold text-amber-800 mb-1">{labels.disease}</h3>
            <p className="text-lg font-medium text-amber-900">{result.diseaseName}</p>
          </div>
        )}

        <div className="space-y-6">
          <section>
            <p className="text-gray-600 leading-relaxed">{result.description}</p>
          </section>

          {result.treatment.length > 0 && (
            <section>
              <h3 className="serif text-xl font-semibold text-farm-green mb-3">{labels.treatment}</h3>
              <ul className="space-y-2">
                {result.treatment.map((step, i) => (
                  <li key={i} className="flex gap-3 text-gray-700">
                    <span className="flex-shrink-0 w-6 h-6 bg-farm-earth rounded-full flex items-center justify-center text-xs font-bold text-farm-green">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.prevention.length > 0 && (
            <section>
              <h3 className="serif text-xl font-semibold text-farm-green mb-3">{labels.prevention}</h3>
              <ul className="space-y-2">
                {result.prevention.map((step, i) => (
                  <li key={i} className="flex gap-3 text-gray-700">
                    <Leaf className="w-5 h-5 text-farm-green/40 flex-shrink-0 mt-0.5" />
                    {step}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.pesticides && result.pesticides.length > 0 && (
            <section className="p-4 bg-farm-green/5 rounded-2xl border border-farm-green/10">
              <h3 className="serif text-xl font-semibold text-farm-green mb-3">
                {language === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಕೀಟನಾಶಕಗಳು' : 'Recommended Pesticides'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.pesticides.map((p, i) => (
                  <span key={i} className="px-3 py-1 bg-white border border-farm-green/20 rounded-full text-sm text-farm-green font-medium">
                    {p}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </motion.div>
  );
};
