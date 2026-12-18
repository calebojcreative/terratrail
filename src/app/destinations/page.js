"use client";

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useState } from "react";
import useDestinations from "@/hooks/useDestinations";

export default function DestinationsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const { destinations, setDestinations, isLoaded } = useDestinations();

  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    country: "",
    category: "Vacation",
    visitDate: "",
    duration: "",
    notes: "",
    rating: 0,
    photoUrl: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedEditPhoto, setSelectedEditPhoto] = useState(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9F6]">
        <p className="font-semibold text-[#147D91]">
          Loading your destinations...
        </p>
      </div>
    );
  }

  const handleDelete = async (id) => {
    // Find the destination before deleting its database record.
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

    // Remove the associated photo from Supabase Storage.
    if (destination?.photoUrl) {
      console.log("Destination being deleted:", destination);
      console.log("Stored photo URL:", destination.photoUrl);
      try {
        const photoPath = destination.photoUrl
          .split("/storage/v1/object/public/destination-photos/")[1]
          ?.split("?")[0];

        const decodedPath = photoPath ? decodeURIComponent(photoPath) : "";
        console.log("Extracted photo path:", decodedPath);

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

  const filteredDestinations = destinations
    .filter((destination) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        destination.name.toLowerCase().includes(search) ||
        destination.country.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "All" || destination.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.visitDate || 0) - new Date(a.visitDate || 0);
      }

      if (sortOrder === "oldest") {
        return new Date(a.visitDate || 0) - new Date(b.visitDate || 0);
      }

      if (sortOrder === "alphabetical") {
        return a.name.localeCompare(b.name);
      }

      return 0;
    });

  const handleEditClick = (destination) => {
    setEditingId(destination.id);

    setEditForm({
      name: destination.name || "",
      country: destination.country || "",
      category: destination.category || "Vacation",
      visitDate: destination.visitDate || "",
      duration: destination.duration || "",
      notes: destination.notes || "",
      rating: destination.rating || 0,
      photoUrl: destination.photoUrl || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSaveEdit = async (id) => {
    if (!editForm.name.trim() || !editForm.country.trim()) {
      alert("Please enter both a destination name and country.");
      return;
    }

    const existingDestination = destinations.find(
      (destination) => destination.id === id,
    );

    const oldPhotoUrl =
      existingDestination?.photoUrl || existingDestination?.photo_url;

    let uploadedPhotoUrl = editForm.photoUrl || "";

    if (selectedEditPhoto) {
      const fileExtension =
        selectedEditPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("destination-photos")
        .upload(filePath, selectedEditPhoto, {
          cacheControl: "3600",
          upsert: false,
          contentType: selectedEditPhoto.type,
        });

      if (uploadError) {
        console.error("Photo upload failed:", uploadError.message);
        alert(`Photo upload failed: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("destination-photos")
        .getPublicUrl(uploadData.path);

      uploadedPhotoUrl = publicUrlData.publicUrl;
    }

    const updatedDestination = {
      name: editForm.name.trim(),
      country: editForm.country.trim(),
      category: editForm.category,
      visit_date: editForm.visitDate || null,
      duration: editForm.duration || null,
      notes: editForm.notes.trim() || null,
      rating: editForm.rating ? Number(editForm.rating) : null,
      photo_url: uploadedPhotoUrl.trim() || null,
    };

    const { data, error } = await supabase
      .from("destinations")
      .update(updatedDestination)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Could not update destination:", error.message);
      alert(`Could not update destination: ${error.message}`);
      return;
    }

    // Remove the old Supabase photo after the new one is saved.
    if (selectedEditPhoto && oldPhotoUrl) {
      try {
        const marker = "/storage/v1/object/public/destination-photos/";

        const photoPath = oldPhotoUrl.split(marker)[1]?.split("?")[0];

        const decodedPath = photoPath ? decodeURIComponent(photoPath) : "";

        if (decodedPath.startsWith(`${user.id}/`)) {
          const { error: photoError } = await supabase.storage
            .from("destination-photos")
            .remove([decodedPath]);

          if (photoError) {
            console.error("Could not delete old photo:", photoError.message);
          }
        }
      } catch (photoError) {
        console.error("Old photo cleanup failed:", photoError);
      }
    }

    setDestinations((current) =>
      current.map((destination) =>
        destination.id === id
          ? {
              ...data,
              coordinates: [data.latitude, data.longitude],
              visitDate: data.visit_date,
              photoUrl: data.photo_url,
            }
          : destination,
      ),
    );

    setEditingId(null);
    setSelectedEditPhoto(null);
    setEditPhotoPreview("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  return (
    <main className="min-h-screen bg-[#F7F9F6]">
      {/* Header */}
      <header className="border-b border-[#E7EFEB] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-extrabold text-[#147D91]">
            TerraTrail<span className="text-[#FF8066]">.</span>
          </Link>

          <a
            href="/dashboard"
            className="rounded-full bg-[#E4F5F8] px-5 py-3 text-sm font-bold text-[#147D91] transition hover:bg-[#D5EFF2]"
          >
            ← Dashboard
          </a>
        </div>
      </header>

      {/* Page Introduction */}
      <section className="mx-auto max-w-7xl px-6 pb-8 pt-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#35B6A4]">
          YOUR TRAVEL COLLECTION
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-[#193B46] md:text-5xl">
          Your destinations.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-7 text-[#71878A] md:text-base">
          Every place you've visited, every memory you've collected, all in one
          beautiful space.
        </p>
      </section>

      {/* Destination Collection */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          {/* Search and Filter Controls */}
          <div className="mb-8 grid gap-4 rounded-3xl border border-[#E7EFEB] bg-white p-5 md:grid-cols-3">
            <input
              type="text"
              placeholder="Search destinations or countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            >
              <option value="All">All categories</option>
              <option value="Vacation">Vacation</option>
              <option value="Adventure">Adventure</option>
              <option value="Business">Business</option>
              <option value="Family">Family</option>
              <option value="City Exploration">City Exploration</option>
              <option value="Home">Home</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#193B46]">
              Saved destinations
            </h2>

            <p className="mt-1 text-sm text-[#849497]">
              {isLoaded ? filteredDestinations.length : "..."} places found
            </p>
          </div>

          <a
            href="/dashboard#destinations"
            className="rounded-full bg-[#147D91] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#106779]"
          >
            + Add destination
          </a>
        </div>

        {!isLoaded ? (
          <div className="rounded-3xl bg-white p-12 text-center">
            <p className="text-sm text-[#849497]">
              Loading your destinations...
            </p>
          </div>
        ) : filteredDestinations.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((destination) => (
              <article
                key={destination.id}
                className="overflow-hidden rounded-3xl border border-[#E7EFEB] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="h-44 overflow-hidden bg-gradient-to-br from-[#E4F5F8] to-[#DDF3E9]">
                  {destination.photoUrl ? (
                    <img
                      src={destination.photoUrl}
                      alt={destination.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-5xl">
                      🌍
                    </div>
                  )}
                </div>

                <div className="p-6">
                  {editingId === destination.id ? (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Destination name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={editForm.name}
                          onChange={handleEditChange}
                          className="w-full rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Country
                        </label>
                        <input
                          type="text"
                          name="country"
                          value={editForm.country}
                          onChange={handleEditChange}
                          className="w-full rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Category
                        </label>
                        <select
                          name="category"
                          value={editForm.category}
                          onChange={handleEditChange}
                          className="w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        >
                          {[
                            "Vacation",
                            "Adventure",
                            "Business",
                            "Family",
                            "City Exploration",
                            "Home",
                          ].map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Visit date
                        </label>
                        <input
                          type="date"
                          name="visitDate"
                          value={editForm.visitDate}
                          onChange={handleEditChange}
                          className="w-full rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Duration
                        </label>
                        <input
                          type="text"
                          name="duration"
                          value={editForm.duration}
                          onChange={handleEditChange}
                          placeholder="e.g. 5 days"
                          className="w-full rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-bold text-[#526D72]">
                          Notes
                        </label>
                        <textarea
                          name="notes"
                          value={editForm.notes}
                          onChange={handleEditChange}
                          rows={3}
                          placeholder="Write about your experience..."
                          className="w-full rounded-xl border border-[#DCE8E2] px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#526D72]">
                          Your experience
                        </label>

                        <select
                          name="rating"
                          value={editForm.rating}
                          onChange={(e) =>
                            setEditForm((current) => ({
                              ...current,
                              rating: Number(e.target.value),
                            }))
                          }
                          className="w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        >
                          <option value={0}>Not rated</option>
                          <option value={1}>⭐ 1 - Poor</option>
                          <option value={2}>⭐⭐ 2 - Fair</option>
                          <option value={3}>⭐⭐⭐ 3 - Good</option>
                          <option value={4}>⭐⭐⭐⭐ 4 - Very good</option>
                          <option value={5}>⭐⭐⭐⭐⭐ 5 - Excellent</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#526D72]">
                          Upload Travel Photo
                        </label>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) => {
                            const file = event.target.files?.[0];

                            if (!file) return;

                            if (!file.type.startsWith("image/")) {
                              alert("Please select a valid image.");
                              return;
                            }

                            if (file.size > 5 * 1024 * 1024) {
                              alert("Image size must not exceed 5MB.");
                              event.target.value = "";
                              return;
                            }

                            setSelectedEditPhoto(file);

                            const reader = new FileReader();

                            reader.onload = () => {
                              setEditPhotoPreview(reader.result);
                            };

                            reader.readAsDataURL(file);
                          }}
                          className="w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#35B6A4]"
                        />

                        <p className="mt-2 text-xs text-[#849497]">
                          Select an image from your device. Maximum size: 5MB.
                        </p>
                      </div>

                      {(editPhotoPreview || editForm.photoUrl) && (
                        <div className="mt-4">
                          <p className="mb-2 text-sm font-bold text-[#526D72]">
                            Photo Preview
                          </p>

                          <img
                            src={editPhotoPreview || editForm.photoUrl}
                            alt="Destination preview"
                            className="h-48 w-full rounded-2xl object-cover"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSaveEdit(destination.id)}
                        className="w-full rounded-xl bg-[#147D91] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#106779]"
                      >
                        Save changes
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="w-full rounded-xl bg-[#F1F5F2] px-4 py-3 text-sm font-bold text-[#526D72] transition hover:bg-[#E7EFEB]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#193B46]">
                            {destination.name}
                          </h3>

                          <p className="mt-1 text-sm text-[#849497]">
                            📍 {destination.country}
                          </p>
                        </div>

                        <span className="rounded-full bg-[#EAF7F0] px-3 py-1 text-xs font-bold text-[#258C77]">
                          {destination.category}
                        </span>
                      </div>

                      {destination.rating > 0 && (
                        <p className="mt-4 text-sm text-[#D69A35]">
                          {"⭐".repeat(destination.rating)}
                          <span className="ml-2 text-[#849497]">
                            {destination.rating}/5
                          </span>
                        </p>
                      )}

                      {destination.visitDate && (
                        <p className="mt-5 text-sm text-[#526D72]">
                          <strong>Visited:</strong> {destination.visitDate}
                        </p>
                      )}

                      {destination.duration && (
                        <p className="mt-2 text-sm text-[#526D72]">
                          <strong>Duration:</strong> {destination.duration}
                        </p>
                      )}

                      {destination.notes && (
                        <p className="mt-4 border-t border-[#E7EFEB] pt-4 text-sm leading-6 text-[#71878A]">
                          {destination.notes}
                        </p>
                      )}
                    </>
                  )}

                  {editingId !== destination.id && (
                    <>
                      {/* Your existing Edit destination button */}
                      <button
                        type="button"
                        onClick={() => handleEditClick(destination)}
                        className="mt-6 w-full rounded-xl bg-[#E4F5F8] px-4 py-3 text-sm font-bold text-[#147D91] transition hover:bg-[#D5EFF2]"
                      >
                        Edit destination
                      </button>

                      {/* Your existing Delete destination button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(destination.id)}
                        className="mt-6 w-full rounded-xl bg-[#FFF0ED] px-4 py-3 text-sm font-bold text-[#E56B59] transition hover:bg-[#FFE2DC]"
                      >
                        Delete destination
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#C9DED6] bg-white px-6 py-16 text-center">
            <div className="text-5xl">🧭</div>

            <h3 className="mt-5 text-xl font-extrabold text-[#193B46]">
              Your journey starts here.
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#849497]">
              You haven't added any destinations yet. Start marking places on
              your world map and build your travel collection.
            </p>

            <a
              href="/dashboard#destinations"
              className="mt-6 inline-block rounded-full bg-[#147D91] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#106779]"
            >
              Explore the world
            </a>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7EFEB] bg-white px-6 py-7 text-center">
        <p className="text-sm font-semibold text-[#147D91]">TerraTrail</p>

        <p className="mt-2 text-xs text-[#849497]">
          Your world. Your journeys. Your story.
        </p>
      </footer>
    </main>
  );
}
