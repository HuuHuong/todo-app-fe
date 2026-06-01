import { useCallback, useLayoutEffect, useRef } from "react";

const useEventCallback = <Fn extends (...args: any[]) => ReturnType<Fn>>(
  func: Fn,
) => {
  const callbackRef = useRef<((...args: Parameters<Fn>) => ReturnType<Fn>) | undefined>(undefined);

  const callbackMemoized = useCallback((...args: Parameters<Fn>) => {
    return callbackRef.current?.(...args);
  }, []);

  useLayoutEffect(() => {
    callbackRef.current = func;
  });

  return callbackMemoized;
};

export { useEventCallback };
