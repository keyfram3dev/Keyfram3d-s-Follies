import { GoogleGenAI, Modality } from "@google/genai";

// Singleton AudioContext to prevent resource depletion
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!sharedAudioCtx) {
    sharedAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

// Standard base64 decode for raw PCM
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Synthesizes a whistle sound using Web Audio API for immediate feedback.
 * @param pattern The signal pattern (e.g., "•", "• •", "• • •", "———")
 */
export const playWhistleSynthesis = (pattern: string) => {
  const audioCtx = getAudioContext();
  
  const playBlast = (startTime: number, duration: number) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2500, startTime); // High pitch whistle
    osc.frequency.exponentialRampToValueAtTime(2600, startTime + duration);
    
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
  };

  let currentTime = audioCtx.currentTime + 0.1;
  
  if (pattern.includes('•')) {
    const count = pattern.split('•').length - 1;
    for (let i = 0; i < count; i++) {
      playBlast(currentTime, 0.2); // Short blast
      currentTime += 0.4;
    }
  } else if (pattern.includes('———')) {
    playBlast(currentTime, 1.2); // Long blast
  }
};

/**
 * Uses Gemini TTS to announce the whistle signal name.
 */
export const announceWhistleSignal = async (title: string, patternDesc: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Say clearly: ${title}. Signal pattern: ${patternDesc}.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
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
      // Reuse the singleton context
      const ctx = getAudioContext();
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        ctx,
        24000,
        1,
      );
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    }
  } catch (error) {
    console.error("TTS announcement failed:", error);
  }
};