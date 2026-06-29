"use client";

import { useCallback, useEffect, useState } from "react";

export type ShortlistItem = {
  id: string; // clave única (type + nombre normalizado)
  label: string; // nombre mostrado
  type: "jugador" | "equipo" | "otro";
};

const KEY = "futbolia:shortlist";
const EVENT = "futbolia:shortlist-change";

function read(): ShortlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ShortlistItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: ShortlistItem[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* almacenamiento no disponible */
  }
}

export function makeId(label: string, type: ShortlistItem["type"]): string {
  return `${type}:${label.trim().toLowerCase()}`;
}

/** Hook de favoritos persistidos en localStorage, sincronizados entre componentes. */
export function useShortlist() {
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback((item: ShortlistItem) => {
    const current = read();
    if (current.some((i) => i.id === item.id)) return;
    write([item, ...current]);
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((i) => i.id !== id));
  }, []);

  const toggle = useCallback((item: ShortlistItem) => {
    const current = read();
    if (current.some((i) => i.id === item.id)) {
      write(current.filter((i) => i.id !== item.id));
    } else {
      write([item, ...current]);
    }
  }, []);

  const has = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  return { items, ready, add, remove, toggle, has };
}
