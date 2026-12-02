import { useEffect, useState } from "react";
import type { WxtStorageItem } from "#imports";

/** Reads a storage item and keeps it in sync while the popup is open. */
export function useStored<T>(item: WxtStorageItem<T, Record<string, unknown>>) {
  const [value, setValue] = useState<T>();
  useEffect(() => {
    item.getValue().then(setValue);
    return item.watch((next) => setValue(next));
  }, [item]);
  return value;
}
