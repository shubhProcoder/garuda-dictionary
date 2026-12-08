import { useEffect, useState } from 'react';

type Listener = (active: boolean) => void;

let rootOverlayActive = false;
const listeners = new Set<Listener>();

export function setRootOverlayActive(active: boolean): void {
  if (rootOverlayActive === active) return;
  rootOverlayActive = active;
  listeners.forEach((listener) => listener(active));
}

export function useRootOverlayActive(): boolean {
  const [active, setActive] = useState(rootOverlayActive);

  useEffect(() => {
    setActive(rootOverlayActive);
    const listener: Listener = (next) => setActive(next);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return active;
}
