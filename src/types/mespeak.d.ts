declare module "mespeak" {
  interface MeSpeakOptions {
    rawdata?: "array" | "arraybuffer" | "base64" | "data-url";
    speed?: number;
    pitch?: number;
    wordgap?: number;
    amplitude?: number;
    variant?: string;
  }

  interface MeSpeak {
    loadConfig: (config: unknown) => void;
    loadVoice: (voice: unknown) => void;
    speak: (
      text: string,
      options?: MeSpeakOptions
    ) => number[] | ArrayBuffer | string | null;
  }

  const meSpeak: MeSpeak;
  export default meSpeak;
}
