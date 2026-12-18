"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export default function useDestinations() {
  const { user, loading: authLoading } = useAuth();

  const [destinations, setDestinations] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setDestinations([]);
      setIsLoaded(true);
      return;
    }

    const loadDestinations = async () => {
      setIsLoaded(false);
      setError(null);

      const { data, error } = await supabase
        .from("destinations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Could not load destinations:", error.message);
        setError(error.message);
        setDestinations([]);
      } else {
        setDestinations(
          data.map((destination) => ({
            ...destination,
            coordinates: [destination.latitude, destination.longitude],
            visitDate: destination.visit_date,
            photoUrl: destination.photo_url,
          })),
        );
      }

      setIsLoaded(true);
    };

    loadDestinations();
  }, [user, authLoading]);

  return {
    destinations,
    setDestinations,
    isLoaded,
    error,
  };
}
