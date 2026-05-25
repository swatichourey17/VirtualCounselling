import { useState, useEffect, useRef } from 'react';
export function useTimer() {
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef(Date.now());
  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - ref.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return elapsed;
}
