import React, { useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';

interface ImageUploadProps {
  onImageSelected: (base64: string) => void;
  language: Language;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, language }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const labels = {
    en: {
      takePhoto: 'Take Photo',
      uploadImage: 'Upload Image'
    },
    kn: {
      takePhoto: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
      uploadImage: 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'
    }
  }[language];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        onImageSelected(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvas.toDataURL('image/jpeg');
      setPreview(base64);
      onImageSelected(base64);
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setIsCameraActive(false);
  };

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <AnimatePresence mode="wait">
        {!preview && !isCameraActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-2 gap-4"
          >
            <button
              onClick={startCamera}
              className="flex flex-col items-center justify-center p-8 bg-white border-2 border-dashed border-farm-green/30 rounded-3xl hover:bg-farm-green/5 transition-colors group"
            >
              <Camera className="w-10 h-10 text-farm-green mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium text-farm-green">{labels.takePhoto}</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-8 bg-white border-2 border-dashed border-farm-green/30 rounded-3xl hover:bg-farm-green/5 transition-colors group"
            >
              <Upload className="w-10 h-10 text-farm-green mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium text-farm-green">{labels.uploadImage}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </motion.div>
        )}

        {isCameraActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative rounded-3xl overflow-hidden bg-black aspect-[3/4]"
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
              <button
                onClick={captureImage}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-farm-green/20"
              >
                <div className="w-12 h-12 bg-farm-green rounded-full" />
              </button>
              <button
                onClick={stopCamera}
                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        )}

        {preview && !isCameraActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-3xl overflow-hidden shadow-xl"
          >
            <img src={preview} alt="Preview" className="w-full aspect-[3/4] object-cover" />
            <button
              onClick={() => { setPreview(null); onImageSelected(''); }}
              className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
