import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, Language, MandiPrice, CropAdvice, WeatherReport } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const analyzeCropImage = async (base64Image: string, language: Language): Promise<AnalysisResult> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const languageName = language === 'kn' ? 'Kannada' : 'English';

  const prompt = `Analyze this crop leaf image. 
  Identify the crop and check for any diseases.
  Provide the response in ${languageName}.
  If it's a disease, provide treatment, prevention steps, and specific pesticide recommendations available in India.
  Return the result in JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(',')[1],
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, description: "Either 'healthy', 'diseased', or 'unknown'" },
          cropName: { type: Type.STRING },
          diseaseName: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          description: { type: Type.STRING },
          treatment: { type: Type.ARRAY, items: { type: Type.STRING } },
          prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
          pesticides: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["status", "cropName", "confidence", "description", "treatment", "prevention"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as AnalysisResult;
};

export const getMandiPrices = async (crop: string, location: string, language: Language): Promise<MandiPrice[]> => {
  const ai = getAI();
  const languageName = language === 'kn' ? 'Kannada' : 'English';
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Get today's real-time mandi prices for ${crop} in and around ${location}. 
    Provide a list of markets with their current prices.
    Response language: ${languageName}.
    Return as JSON array of objects with keys: market, crop, price, unit, trend ('up'|'down'|'stable').`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            market: { type: Type.STRING },
            crop: { type: Type.STRING },
            price: { type: Type.STRING },
            unit: { type: Type.STRING },
            trend: { type: Type.STRING },
          },
          required: ["market", "crop", "price", "unit", "trend"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const getCropAdvice = async (location: string, language: Language): Promise<CropAdvice> => {
  const ai = getAI();
  const languageName = language === 'kn' ? 'Kannada' : 'English';

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the current season and location (${location}), suggest the best crop to grow. 
    Include rain prediction for the next 7 days and expected yield per acre.
    Response language: ${languageName}.
    Return as JSON with keys: bestCrop, expectedYield, reasoning, rainPrediction.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bestCrop: { type: Type.STRING },
          expectedYield: { type: Type.STRING },
          reasoning: { type: Type.STRING },
          rainPrediction: { type: Type.STRING },
        },
        required: ["bestCrop", "expectedYield", "reasoning", "rainPrediction"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const getWeatherReport = async (location: string, language: Language): Promise<WeatherReport> => {
  const ai = getAI();
  const languageName = language === 'kn' ? 'Kannada' : 'English';

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Get a detailed agricultural weather report for ${location}. 
    Include current temperature, condition, humidity, wind speed.
    Assess "spraySuitability" (is it good for spraying pesticides based on wind/rain?).
    Estimate soil moisture based on recent weather.
    Provide "agriAdvice" for farmers today.
    Include a 3-day forecast.
    Response language: ${languageName}.
    Return as JSON with keys: temperature, condition, humidity, windSpeed, spraySuitability, soilMoistureEstimate, agriAdvice, forecast (array of {day, temp, condition}).`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          temperature: { type: Type.STRING },
          condition: { type: Type.STRING },
          humidity: { type: Type.STRING },
          windSpeed: { type: Type.STRING },
          spraySuitability: { type: Type.STRING },
          soilMoistureEstimate: { type: Type.STRING },
          agriAdvice: { type: Type.STRING },
          forecast: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                temp: { type: Type.STRING },
                condition: { type: Type.STRING },
              },
              required: ["day", "temp", "condition"]
            }
          }
        },
        required: ["temperature", "condition", "humidity", "windSpeed", "spraySuitability", "soilMoistureEstimate", "agriAdvice", "forecast"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = getAI();
  const model = "gemini-2.5-flash-preview-tts";

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const sampleRate = 24000;
      const numChannels = 1;
      const bitsPerSample = 16;
      
      const pcmData = atob(base64Audio);
      const dataSize = pcmData.length;
      const buffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buffer);
      
      // RIFF header
      const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };
      
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, (sampleRate * numChannels * bitsPerSample) / 8, true);
      view.setUint16(32, (numChannels * bitsPerSample) / 8, true);
      view.setUint16(34, bitsPerSample, true);
      writeString(36, 'data');
      view.setUint32(40, dataSize, true);
      
      for (let i = 0; i < dataSize; i++) {
        view.setUint8(44 + i, pcmData.charCodeAt(i));
      }
      
      const blob = new Blob([buffer], { type: 'audio/wav' });
      return URL.createObjectURL(blob);
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
  return null;
};
