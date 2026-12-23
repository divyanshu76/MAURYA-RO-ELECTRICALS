import { useEffect, useMemo } from "react";

interface Disposable {
  dispose(): void;
}

/** Creates GPU resources once and frees them when the component leaves. */
export function useDisposable<T extends Record<string, Disposable | Disposable[]>>(create: () => T): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo -- built once per mount by design
  const resources = useMemo(create, []);
  useEffect(
    () => () => {
      Object.values(resources).flat().forEach((resource) => resource.dispose());
    },
    [resources],
  );
  return resources;
}
