"use client";

import imageCompression from "browser-image-compression";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useState, useEffect, useRef } from "react";
import useDestinations from "@/hooks/useDestinations";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import countriesData from "world-countries";

const sortedCountries = [...countriesData].sort((a, b) =>
  a.name.common.localeCompare(b.name.common),
);

const getCountryInfo = (countryName) => {
  return countriesData.find(
    (country) =>
      country.name.common.toLowerCase() === countryName.trim().toLowerCase(),
  );
};

const getDestinationIcon = (category) => {
  const markerColors = {
    Vacation: "#FF8066",
    Business: "#147D91",
    Adventure: "#80B878",
    Family: "#F5BE55",
    "City Exploration": "#35B6A4",
    Home: "#193B46",
  };

  const color = markerColors[category] || "#FF8066";

  return L.divIcon({
    className: "destination-marker",
    html: `
      <div
        class="terra-marker"
        style="
          width: 22px;
          height: 22px;
          background: ${color};
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 3px 12px rgba(0,0,0,0.35);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
        "
      ></div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
};

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng);
    },
  });

  return null;
}

function FitMapToDestinations({ destinations }) {
  const map = useMap();

  useEffect(() => {
    if (!destinations || destinations.length === 0) {
      map.setView([20, 0], 2);
      return;
    }

    const bounds = L.latLngBounds(
      destinations.map((destination) => destination.coordinates),
    );

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 5,
      });
    }
  }, [destinations, map]);

  return null;
}

function ResetMapControl({ destinations }) {
  const map = useMap();

  useEffect(() => {
    const control = L.control({ position: "topright" });

    control.onAdd = () => {
      const button = L.DomUtil.create("button", "");

      button.type = "button";
      button.innerHTML = "⌖ Reset map view";
      button.title = "Show all saved destinations";

      button.style.background = "#ffffff";
      button.style.color = "#147D91";
      button.style.border = "1px solid #DCEAE5";
      button.style.borderRadius = "12px";
      button.style.padding = "10px 14px";
      button.style.fontWeight = "700";
      button.style.fontSize = "12px";
      button.style.cursor = "pointer";
      button.style.boxShadow = "0 2px 10px rgba(0,0,0,0.12)";

      L.DomEvent.disableClickPropagation(button);

      L.DomEvent.on(button, "click", () => {
        if (!destinations || destinations.length === 0) {
          map.setView([20, 0], 2);
          return;
        }

        const bounds = L.latLngBounds(
          destinations.map((destination) => destination.coordinates),
        );

        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [40, 40],
            maxZoom: 5,
          });
        }
      });

      return button;
    };

    control.addTo(map);

    return () => {
      control.remove();
    };
  }, [destinations, map]);

  return null;
}

export default function WorldMap() {
  const { user } = useAuth();
  const { destinations, setDestinations } = useDestinations();
  const [isLoaded, setIsLoaded] = useState(false);

  const [selectedCoordinates, setSelectedCoordinates] = useState(null);

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("Vacation");
  const [visitDate, setVisitDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isSubmitting = useRef(false);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);

  const uniqueCountries = [
    ...new Set(destinations.map((destination) => destination.country.trim())),
  ];

  const continents = [
    ...new Set(
      uniqueCountries
        .map((countryName) => {
          const country = getCountryInfo(countryName);
          return country?.region;
        })
        .filter(Boolean),
    ),
  ];

  const totalCountriesInWorld = countriesData.length;

  const countriesPercentage = (
    (uniqueCountries.length / totalCountriesInWorld) *
    100
  ).toFixed(1);

  const travelCategories = [
    "Vacation",
    "Adventure",
    "Business",
    "Family",
    "City Exploration",
    "Home",
  ];

  const categoryStats = travelCategories.map((category) => ({
    name: category,
    count: destinations.filter(
      (destination) => destination.category === category,
    ).length,
  }));

  const maxCategoryCount = Math.max(
    ...categoryStats.map((item) => item.count),
    1,
  );

  const recentDestinations = [...destinations]
    .sort((a, b) => {
      const dateA = a.visitDate ? new Date(a.visitDate).getTime() : 0;

      const dateB = b.visitDate ? new Date(b.visitDate).getTime() : 0;

      if (dateA !== dateB) {
        return dateB - dateA;
      }

      return Number(b.id) - Number(a.id);
    })
    .slice(0, 5);

  // Average destination rating
  const ratedDestinations = destinations.filter(
    (destination) => Number(destination.rating) > 0,
  );

  const averageRating =
    ratedDestinations.length > 0
      ? (
          ratedDestinations.reduce(
            (total, destination) => total + Number(destination.rating),
            0,
          ) / ratedDestinations.length
        ).toFixed(1)
      : "0.0";

  // Total destinations rated
  const totalRatedDestinations = ratedDestinations.length;

  // Total travel days
  const totalTravelDays = destinations.reduce((total, destination) => {
    const days = parseInt(destination.duration, 10);

    return total + (Number.isNaN(days) ? 0 : days);
  }, 0);

  // Most frequently visited country
  const countryVisits = destinations.reduce((acc, destination) => {
    const countryName = destination.country.trim();

    if (countryName) {
      acc[countryName] = (acc[countryName] || 0) + 1;
    }

    return acc;
  }, {});

  const mostVisitedCountry =
    Object.entries(countryVisits).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "Not yet available";

  const handleMapClick = (coordinates) => {
    setSelectedCoordinates([coordinates.lat, coordinates.lng]);
  };

  const handleAddDestination = async (event) => {
    event.preventDefault();

    if (!name.trim() || !country.trim() || !selectedCoordinates) {
      return;
    }

    if (!user) {
      alert("Please sign in before adding a destination.");
      return;
    }

    // Prevent multiple submissions immediately
    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setIsSaving(true);

    try {
      let uploadedPhotoUrl = "";

      if (selectedPhoto) {
        const fileExtension =
          selectedPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("destination-photos")
          .upload(filePath, selectedPhoto, {
            cacheControl: "3600",
            upsert: false,
            contentType: selectedPhoto.type,
          });

        if (uploadError) {
          throw new Error(`Photo upload failed: ${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from("destination-photos")
          .getPublicUrl(uploadData.path);

        uploadedPhotoUrl = publicUrlData.publicUrl;
      }

      const newDestination = {
        user_id: user.id,
        name: name.trim(),
        country: country.trim(),
        latitude: selectedCoordinates[0],
        longitude: selectedCoordinates[1],
        category,
        visit_date: visitDate || null,
        duration: duration || null,
        notes: notes.trim() || null,
        rating: rating ? Number(rating) : null,
        photo_url: uploadedPhotoUrl || photoUrl.trim() || null,
      };

      const { data, error } = await supabase
        .from("destinations")
        .insert([newDestination])
        .select()
        .single();

      if (error) {
        throw new Error(`Could not save destination: ${error.message}`);
      }

      setDestinations((current) => [
        ...current,
        {
          ...data,
          coordinates: [data.latitude, data.longitude],
          visitDate: data.visit_date,
          photoUrl: data.photo_url,
        },
      ]);

      setName("");
      setCountry("");
      setCategory("Vacation");
      setVisitDate("");
      setDuration("");
      setNotes("");
      setSelectedCoordinates(null);
      setRating("");
      setPhotoUrl("");
      setSelectedPhoto(null);
      setPhotoPreview("");
    } catch (error) {
      console.error("Destination submission failed:", error);
      alert(error.message || "Something went wrong. Please try again.");
    } finally {
      // Always unlock the form, whether saving succeeds or fails
      isSubmitting.current = false;
      setIsSaving(false);
    }
  };

  const handleDeleteDestination = async (id) => {
    const destination = destinations.find((item) => item.id === id);

    const { error } = await supabase
      .from("destinations")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Could not delete destination:", error.message);
      alert(`Could not delete destination: ${error.message}`);
      return;
    }

    // Delete the photo if it belongs to Supabase Storage.
    const photoUrl = destination?.photoUrl || destination?.photo_url;

    if (photoUrl) {
      try {
        const marker = "/storage/v1/object/public/destination-photos/";
        const photoPath = photoUrl.split(marker)[1]?.split("?")[0];

        const decodedPath = photoPath ? decodeURIComponent(photoPath) : "";

        if (decodedPath.startsWith(`${user.id}/`)) {
          const { error: photoError } = await supabase.storage
            .from("destination-photos")
            .remove([decodedPath]);

          if (photoError) {
            console.error(
              "Could not delete destination photo:",
              photoError.message,
            );
          }
        }
      } catch (photoError) {
        console.error("Photo cleanup failed:", photoError);
      }
    }

    setDestinations((current) =>
      current.filter((destination) => destination.id !== id),
    );
  };

  return (
    <div className="w-full">
      {/* Travel Statistics */}
      <div
        id="overview"
        className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4 scroll-mt-24"
      >
        <div className="rounded-2xl bg-[#E4F5F8] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#147D91]">
            Destinations
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {destinations.length}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Places you've marked</p>
        </div>

        <div className="rounded-2xl bg-[#FFF0E9] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#E56B59]">
            Countries
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {uniqueCountries.length}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Unique countries</p>
        </div>

        <div className="rounded-2xl bg-[#EAF7F0] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#258C77]">
            Continents
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {continents.length}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Regions explored</p>
        </div>

        <div className="rounded-2xl bg-[#FFF6DF] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#B78324]">
            World explored
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {countriesPercentage}%
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Of recognized countries</p>
        </div>
        {/* Average Travel Rating */}
        <div className="rounded-2xl bg-[#F1EAFE] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#8056B5]">
            Average rating
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {averageRating} ⭐
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Your travel experiences</p>
        </div>

        {/* Total Travel Days */}
        <div className="rounded-2xl bg-[#EAF1FF] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#5277B8]">
            Travel days
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {totalTravelDays}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Days spent exploring</p>
        </div>

        {/* Most Visited Country */}
        <div className="rounded-2xl bg-[#FCEAF1] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#C15D83]">
            Most visited
          </p>

          <p className="mt-2 text-xl font-extrabold text-[#193B46]">
            {mostVisitedCountry}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">
            Your top destination country
          </p>
        </div>

        {/* Rated Destinations */}
        <div className="rounded-2xl bg-[#E9F5F1] p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#258C77]">
            Rated destinations
          </p>

          <p className="mt-2 text-3xl font-extrabold text-[#193B46]">
            {totalRatedDestinations}
          </p>

          <p className="mt-1 text-xs text-[#71878A]">Places you've reviewed</p>
        </div>
      </div>

      {/* Travel Activity Breakdown */}
      <div
        id="activity"
        className="mb-8 rounded-3xl border border-[#E7EFEB] bg-white p-6 md:p-8 scroll-mt-24"
      >
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#35B6A4]">
            Your travel habits
          </p>

          <h3 className="mt-2 text-xl font-extrabold text-[#193B46]">
            Travel activity
          </h3>

          <p className="mt-1 text-sm text-[#849497]">
            See how your destinations are distributed across different trip
            categories.
          </p>
        </div>

        <div className="space-y-5">
          {categoryStats.map((item) => (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#526D72]">
                  {item.name}
                </span>

                <span className="text-sm font-bold text-[#193B46]">
                  {item.count}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#EDF2EF]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#35B6A4] to-[#147D91] transition-all duration-500"
                  style={{
                    width: `${(item.count / maxCategoryCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Travel History */}
      <div
        id="history"
        className="mb-8 rounded-3xl border border-[#E7EFEB] bg-white p-6 md:p-8"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF8066]">
              Your adventures
            </p>

            <h3 className="mt-2 text-xl font-extrabold text-[#193B46]">
              Recent travel history
            </h3>

            <p className="mt-1 text-sm text-[#849497]">
              Your latest five destinations.
            </p>
          </div>

          <span className="rounded-full bg-[#FFF0E9] px-4 py-2 text-xs font-bold text-[#E56B59]">
            {destinations.length} TOTAL
          </span>
        </div>

        {recentDestinations.length > 0 ? (
          <div className="space-y-3">
            {recentDestinations.map((destination) => (
              <div
                key={destination.id}
                className="flex items-center gap-4 rounded-2xl bg-[#F7F9F6] p-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4F5F8] text-xl">
                  🌍
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#193B46]">
                    {destination.name}
                  </p>

                  <p className="mt-1 text-xs text-[#849497]">
                    {destination.country}
                  </p>

                  <p className="mt-1 text-xs font-medium text-[#35B6A4]">
                    {destination.category}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-[#526D72]">
                    {destination.visitDate
                      ? new Date(
                          `${destination.visitDate}T00:00:00`,
                        ).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Date not set"}
                  </p>

                  {destination.duration && (
                    <p className="mt-1 text-xs text-[#849497]">
                      {destination.duration}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#F7F9F6] p-6 text-center text-sm text-[#849497]">
            Your travel history will appear here when you add destinations.
          </p>
        )}
      </div>

      {/* Map Instructions */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#526D72]">
          📍 Click the map to select a destination.
        </p>

        <span className="rounded-full bg-[#E9F7F2] px-4 py-2 text-xs font-bold text-[#258C77]">
          {destinations.length} DESTINATIONS
        </span>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-[#E5EEEA] bg-white px-4 py-3 shadow-sm">
        {[
          { label: "Vacation", color: "#FF8066" },
          { label: "Business", color: "#147D91" },
          { label: "Adventure", color: "#80B878" },
          { label: "Family", color: "#F5BE55" },
          { label: "City Exploration", color: "#35B6A4" },
          { label: "Home", color: "#193B46" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full border-2 border-white shadow-sm"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs font-semibold text-[#526D72]">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Interactive Map */}
      <div
        id="destinations"
        className="h-[400px] w-full overflow-hidden rounded-3xl scroll-mt-24"
      >
        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={2}
          maxZoom={6}
          scrollWheelZoom={true}
          worldCopyJump={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitMapToDestinations destinations={destinations} />

          <ResetMapControl destinations={destinations} />

          <MapClickHandler onMapClick={handleMapClick} />

          {destinations.map((destination) => (
            <Marker
              key={destination.id}
              position={destination.coordinates}
              icon={getDestinationIcon(destination.category)}
            >
              <Popup>
                <div className="w-56">
                  {(destination.photoUrl || destination.photo_url) && (
                    <img
                      src={destination.photoUrl || destination.photo_url}
                      alt={destination.name}
                      className="mb-3 h-32 w-full rounded-xl object-cover"
                    />
                  )}

                  <h3 className="text-base font-bold text-[#193B46]">
                    {destination.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#71878A]">
                    {destination.country}
                  </p>

                  <div className="mt-3 rounded-lg bg-[#E9F7F2] px-3 py-2">
                    <p className="text-xs font-bold text-[#258C77]">
                      {destination.category}
                    </p>
                  </div>

                  {(destination.visitDate || destination.visit_date) && (
                    <p className="mt-2 text-xs text-[#526D72]">
                      <strong>Visited:</strong>{" "}
                      {destination.visitDate || destination.visit_date}
                    </p>
                  )}

                  {destination.rating && (
                    <p className="mt-2 text-sm text-[#F5BE55]">
                      {"★".repeat(destination.rating)}
                      {"☆".repeat(5 - destination.rating)}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Add Destination Form */}
      <div className="mt-8 rounded-3xl bg-[#EAF7F5] p-6 md:p-8">
        <h3 className="text-xl font-extrabold">Add a destination</h3>

        <p className="mt-2 text-sm text-[#71878A]">
          Select a point on the map, then tell us about the place.
        </p>

        {selectedCoordinates ? (
          <p className="mt-4 rounded-xl bg-white p-3 text-xs font-semibold text-[#147D91]">
            Selected coordinates: {selectedCoordinates[0].toFixed(4)},{" "}
            {selectedCoordinates[1].toFixed(4)}
          </p>
        ) : (
          <p className="mt-4 rounded-xl bg-white p-3 text-xs text-[#849497]">
            No location selected yet. Click anywhere on the map.
          </p>
        )}

        <form
          onSubmit={handleAddDestination}
          className="mt-5 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Destination name
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Eiffel Tower"
              className="w-full rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Country</label>

            <select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="w-full rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
              required
            >
              <option value="">Select a country</option>

              {sortedCountries.map((item) => (
                <option key={item.cca3} value={item.name.common}>
                  {item.name.common}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold">
              Travel category
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            >
              <option value="Vacation">Vacation</option>
              <option value="Adventure">Adventure</option>
              <option value="Business">Business</option>
              <option value="Family">Family</option>
              <option value="City Exploration">City Exploration</option>
              <option value="Home">Home</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Date visited
            </label>

            <input
              type="date"
              value={visitDate}
              onChange={(event) => setVisitDate(event.target.value)}
              className="w-full rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Trip duration
            </label>

            <input
              type="text"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              placeholder="e.g. 5 days"
              className="w-full rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold">
              Personal travel notes
            </label>

            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="What was your experience like?"
              rows={4}
              className="w-full resize-y rounded-xl border border-[#D7E4DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#193B46]">
              Your Rating (1–5)
            </label>

            <select
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#147D91]"
            >
              <option value="">No rating yet</option>
              <option value="1">⭐ 1 - Poor</option>
              <option value="2">⭐⭐ 2 - Fair</option>
              <option value="3">⭐⭐⭐ 3 - Good</option>
              <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
              <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#193B46]">
              Upload Destination Photo
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={async (event) => {
                const file = event.target.files?.[0];

                if (!file) return;

                if (!file.type.startsWith("image/")) {
                  alert("Please select a valid image.");
                  event.target.value = "";
                  return;
                }

                if (file.size > 5 * 1024 * 1024) {
                  alert("Image size must not exceed 5MB.");
                  event.target.value = "";
                  return;
                }

                setIsCompressingPhoto(true);
                setSelectedPhoto(null);
                setPhotoPreview("");

                try {
                  const options = {
                    maxSizeMB: 1,
                    maxWidthOrHeight: 1600,
                    useWebWorker: true,
                  };

                  const compressedFile = await imageCompression(file, options);

                  setSelectedPhoto(compressedFile);

                  const reader = new FileReader();

                  reader.onload = () => {
                    setPhotoPreview(reader.result);
                  };

                  reader.readAsDataURL(compressedFile);

                  console.log(
                    `Original: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
                    `Compressed: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`,
                  );
                } catch (error) {
                  console.error("Image compression failed:", error);
                  alert(
                    "Could not optimize this image. Please try another image.",
                  );
                  event.target.value = "";
                } finally {
                  setIsCompressingPhoto(false);
                }
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#147D91]"
            />

            <p className="mt-2 text-xs text-gray-500">
              Select an image from your device. Maximum size: 5MB.
            </p>
          </div>

          {photoPreview && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-[#193B46]">
                Photo Preview
              </p>

              <img
                src={photoPreview}
                alt="Destination preview"
                className="h-48 w-full rounded-2xl object-cover"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedCoordinates || isSaving || isCompressingPhoto}
            className="rounded-xl bg-[#147D91] px-6 py-3 font-bold text-white transition hover:bg-[#106779] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {isCompressingPhoto
              ? "Optimizing photo..."
              : isSaving
                ? "Saving destination..."
                : "+ Add Destination"}
          </button>
        </form>
      </div>

      {/* Destination List */}
      <div className="mt-8">
        <h3 className="text-lg font-extrabold">Your destinations</h3>

        <p className="mt-1 text-sm text-[#849497]">
          {destinations.length} places currently marked on your map.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {destinations.map((destination) => (
            <div
              key={destination.id}
              className="rounded-2xl border border-[#E7EFEB] bg-[#F7F9F6] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4F5F8] text-lg">
                    📍
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {destination.name}
                    </p>

                    <p className="text-xs text-[#849497]">
                      {destination.country}
                    </p>

                    <p className="mt-1 text-xs font-medium text-[#35B6A4]">
                      {destination.category}
                    </p>
                    {destination.visitDate && (
                      <p className="mt-2 text-xs text-[#526D72]">
                        Visited: {destination.visitDate}
                      </p>
                    )}

                    {destination.duration && (
                      <p className="mt-1 text-xs text-[#526D72]">
                        Duration: {destination.duration}
                      </p>
                    )}

                    {destination.notes && (
                      <p className="mt-2 text-xs leading-5 text-[#71878A]">
                        {destination.notes}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteDestination(destination.id)}
                  className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold text-[#E56B59] transition hover:bg-[#FFF0ED]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
