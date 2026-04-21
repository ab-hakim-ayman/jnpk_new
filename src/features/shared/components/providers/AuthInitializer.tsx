"use client";

import { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store";
import { setUser } from "@/store/slices/authSlice";
import { getCurrentSession } from "@/lib/api/auth";

interface AuthInitializerProps {
  children: React.ReactNode;
}

export function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const dispatchRef = useRef(dispatch);
  
  const [isInitialized, setIsInitialized] = useState(false);
  const initDone = useRef(false);

  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;

    const initAuth = async () => {
      try {
        const session = await getCurrentSession();
        dispatchRef.current(setUser(session));
      } catch (error) {
        dispatchRef.current(setUser(null));
      } finally {
        setIsInitialized(true);
      }
    };

    initAuth();
  }, []);

  // Show nothing while checking auth to prevent flash
  if (!isInitialized) {
    return null;
  }

  return <>{children}</>;
}
