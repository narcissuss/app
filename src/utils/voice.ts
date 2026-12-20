import type { EmployeeId } from "../types";
import { synthesizeVoice } from "./api";

let activeAudio: HTMLAudioElement | null = null;
let activeKey: string | null = null;
const audioCache = new Map<string, string>();
const listeners = new Set<(playingKey: string | null, loadingKey: string | null) => void>();
let loadingKey: string | null = null;

function notify() {
  listeners.forEach((cb) => cb(activeKey, loadingKey));
}

export function subscribeVoice(cb: (playingKey: string | null, loadingKey: string | null) => void) {
  listeners.add(cb);
  cb(activeKey, loadingKey);
  return () => {
    listeners.delete(cb);
  };
}

export function stopVoice() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  activeKey = null;
  loadingKey = null;
  notify();
}

export async function playEmployeeVoice(key: string, employeeId: EmployeeId, text: string): Promise<void> {
  if (activeKey === key) {
    stopVoice();
    return;
  }

  stopVoice();
  loadingKey = key;
  notify();

  const cacheId = `${employeeId}::${text.slice(0, 180)}`;
  let dataUrl = audioCache.get(cacheId);

  if (!dataUrl) {
    const res = await synthesizeVoice({ employeeId, text });
    dataUrl = `data:${res.mimeType};base64,${res.audioBase64}`;
    if (audioCache.size > 30) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheId, dataUrl);
  }

  const audio = new Audio(dataUrl);
  activeAudio = audio;
  activeKey = key;
  loadingKey = null;
  notify();

  audio.onended = () => {
    if (activeAudio === audio) {
      activeAudio = null;
      activeKey = null;
      notify();
    }
  };
  audio.onerror = () => {
    if (activeAudio === audio) {
      activeAudio = null;
      activeKey = null;
      notify();
    }
  };

  await audio.play();
}

export async function playEmployeeVoiceAndWait(
  key: string,
  employeeId: EmployeeId,
  text: string
): Promise<void> {
  if (activeKey === key) {
    stopVoice();
    return;
  }

  stopVoice();
  loadingKey = key;
  notify();

  const cacheId = `${employeeId}::${text.slice(0, 180)}`;
  let dataUrl = audioCache.get(cacheId);

  if (!dataUrl) {
    const res = await synthesizeVoice({ employeeId, text });
    dataUrl = `data:${res.mimeType};base64,${res.audioBase64}`;
    if (audioCache.size > 30) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheId, dataUrl);
  }

  await new Promise<void>((resolve) => {
    const audio = new Audio(dataUrl);
    activeAudio = audio;
    activeKey = key;
    loadingKey = null;
    notify();

    const finish = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeKey = null;
        notify();
      }
      resolve();
    };

    audio.onended = finish;
    audio.onerror = finish;
    audio.play().catch(finish);
  });
}
