"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { startSound, type SoundHandle } from "@/lib/audio";
import type { SoundId } from "@/lib/program";

export function useSound(initialVolume = 0.5) {
  const handle = useRef<SoundHandle | null>(null);
  const [current, setCurrent] = useState<SoundId>("none");
  const [volume, setVolumeState] = useState(initialVolume);
  const volRef = useRef(initialVolume);

  const stop = useCallback(() => {
    handle.current?.stop();
    handle.current = null;
    setCurrent("none");
  }, []);

  const play = useCallback(
    (id: SoundId) => {
      handle.current?.stop();
      handle.current = null;
      if (id === "none") {
        setCurrent("none");
        return;
      }
      handle.current = startSound(id, volRef.current);
      setCurrent(id);
    },
    [],
  );

  const setVolume = useCallback((v: number) => {
    volRef.current = v;
    setVolumeState(v);
    handle.current?.setVolume(v);
  }, []);

  useEffect(
    () => () => {
      handle.current?.stop();
    },
    [],
  );

  return { current, volume, play, stop, setVolume };
}
