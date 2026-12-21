// Səsli bələdçi (brauzerin daxili TTS-i). Azərbaycan səsi yoxdursa, türk səsindən istifadə olunur.

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("az")) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("tr")) ||
    undefined
  );
}

export function speak(text: string, rate = 0.85) {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  u.lang = v?.lang ?? "tr-TR";
  if (v) u.voice = v;
  u.rate = rate;
  u.pitch = 0.95;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
