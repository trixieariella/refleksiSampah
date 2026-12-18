"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const ornamentPositions = [
  { left: "38%", top: "95px" },
  { left: "60%", top: "110px" },
  { left: "28%", top: "155px" },
  { left: "70%", top: "160px" },
  { left: "45%", top: "175px" },
  { left: "22%", top: "215px" },
  { left: "75%", top: "220px" },
  { left: "38%", top: "245px" },
  { left: "62%", top: "260px" },
  { left: "50%", top: "295px" },
];

export default function Home() {
  const [notification, setNotification] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(true);

  const fetchPhotos = useCallback(async () => {
    try {
      const response = await fetch("/api/photos", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load photos.");
      setPhotos(data.photos || []);
    } catch (error) {
      console.error("Fetch photos error:", error);
      showNotification(error.message, "error");
    } finally {
      setIsLoadingPhotos(false);
    }
  }, []);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  function showNotification(message, type = "success") {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!photo) {
      showNotification("Please choose a photo first.", "error");
      return;
    }

    setIsUploading(true);
    try {
      const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${crypto.randomUUID()}.${extension}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("appreciation-photos")
        .upload(filePath, photo, {
          contentType: photo.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("photo_submissions")
        .insert({ photo_path: uploadData.path });

      if (insertError) {
        // Avoid leaving an orphaned file if the database insert fails.
        await supabase.storage.from("appreciation-photos").remove([uploadData.path]);
        throw insertError;
      }

      setPhoto(null);
      e.target.reset();
      setShowForm(false);
      await fetchPhotos();
      showNotification("Your reflection photo has been shared. Thank you!");
    } catch (error) {
      console.error("Photo submission error:", error);
      showNotification(error.message || "Upload failed. Please try again.", "error");
    } finally {
      setIsUploading(false);
    }
  }

  function handlePhotoChange(e) {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) {
      setPhoto(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(selectedFile.type)) {
      showNotification("Please upload a JPG, PNG, or WebP image.", "error");
      e.target.value = "";
      setPhoto(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      showNotification("Photo size must be 5 MB or less.", "error");
      e.target.value = "";
      setPhoto(null);
      return;
    }

    setPhoto(selectedFile);
  }

  return (
    <main>
      {notification && (
        <div className={`notification ${notification.type}`}>
          <h4>{notification.type === "success" ? "Thank you!" : "Notice"}</h4>
          <p>{notification.message}</p>
        </div>
      )}

      <nav className="navbar">
        <h2>Christmas Memories</h2>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#tree">The Tree</a>
          <a href="#about">About</a>
        </div>
        <a href="#tree" className="nav-button">Share a Reflection</a>
      </nav>

      <section className="hero" id="home">
        <p className="subtitle">A SEASON OF REFLECTION AND GRATITUDE</p>
        <h1>
          A Moment to <span>Reflect</span>,
          <br />
          A Memory to Share.
        </h1>
        <p className="description">
          Share a photo that represents your reflection. Every photo becomes
          part of our Christmas tree, creating a collection of memories
          and moments to look back on together.
        </p>
        <a href="#tree" className="main-button">Explore the Christmas Tree</a>
      </section>

      <section className="tree-section" id="tree">
        <p className="subtitle">OUR SHARED MOMENTS</p>
        <h2>Our Christmas Memories Tree</h2>
        <p>Each ornament holds a photo reflection. Select one to view it.</p>

        {isLoadingPhotos && <p>Loading photos...</p>}
        {!isLoadingPhotos && photos.length === 0 && (
          <p>No photos yet. Be the first to share a reflection!</p>
        )}

        <div className="christmas-tree">
          <div className="tree-star">★</div>
          <div className="tree-layer layer-1"></div>
          <div className="tree-layer layer-2"></div>
          <div className="tree-layer layer-3"></div>

          <div className="ornament-container">
            {photos.map((item, index) => (
              <button
                key={item.id}
                className={`ornament ${index % 2 === 0 ? "red" : "gold"}`}
                style={ornamentPositions[index % ornamentPositions.length]}
                onClick={() => setSelectedPhoto(item)}
                aria-label={`View reflection photo ${index + 1}`}
                title="View reflection photo"
              />
            ))}
          </div>
          <div className="tree-trunk"></div>
        </div>

        <button className="main-button" onClick={() => setShowForm((value) => !value)}>
          {showForm ? "Close Form" : "+ Share a Reflection"}
        </button>

        {showForm && (
          <div className="submission-form">
            <h3>Share Your Reflection</h3>
            <p className="form-description">
              Choose one photo that captures your reflection or a meaningful moment.
            </p>
            <form onSubmit={handleSubmit}>
              <label htmlFor="reflection-photo">Upload Photo</label>
              <input
                id="reflection-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                required
              />
              <p className="upload-hint">JPG, PNG, or WebP · Maximum 5 MB</p>

              {photo && (
                <div className="photo-preview">
                  <p>Photo preview:</p>
                  <img
                    src={URL.createObjectURL(photo)}
                    alt="Selected reflection preview"
                    style={{ width: "100%", maxHeight: "260px", objectFit: "contain", borderRadius: "8px" }}
                  />
                </div>
              )}

              <button className="main-button" type="submit" disabled={isUploading}>
                {isUploading ? "Uploading..." : "Submit Photo"}
              </button>
            </form>
          </div>
        )}
      </section>

      {selectedPhoto && (
        <div className="wish-popup" onClick={() => setSelectedPhoto(null)}>
          <div className="wish-card photo-only-card" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={() => setSelectedPhoto(null)} aria-label="Close">
              ×
            </button>
            <p className="subtitle">A MOMENT TO REMEMBER</p>
            <img
              src={selectedPhoto.image_url}
              alt="Shared reflection"
              style={{ width: "100%", maxHeight: "65vh", objectFit: "contain", borderRadius: "10px" }}
            />
          </div>
        </div>
      )}

      <section className="about-section" id="about">
        <p className="subtitle">ABOUT THIS PROJECT</p>
        <h2>A Tree Made of Reflections</h2>
        <p>
          This Christmas tree brings our shared reflections together.
          Each ornament represents a photo and a moment worth remembering.
        </p>
      </section>

      <footer>Christmas Memories · A Collection of Shared Reflections</footer>
    </main>
  );
}
