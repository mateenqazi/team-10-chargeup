import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Listing } from "@/lib/listings";

type Ctx = {
  userListings: Listing[];
  addListing: (l: Listing) => void;
  getUserListing: (id: string) => Listing | undefined;
};

const C = createContext<Ctx | null>(null);
const KEY = "greenflow_user_listings";

export function UserListingsProvider({ children }: { children: ReactNode }) {
  const [userListings, setUserListings] = useState<Listing[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUserListings(JSON.parse(raw));
    } catch {}
  }, []);

  const addListing = (l: Listing) => {
    setUserListings((prev) => {
      const next = [l, ...prev];
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const getUserListing = (id: string) => userListings.find((l) => l.id === id);

  return (
    <C.Provider value={{ userListings, addListing, getUserListing }}>
      {children}
    </C.Provider>
  );
}

export function useUserListings() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useUserListings must be used within UserListingsProvider");
  return ctx;
}
