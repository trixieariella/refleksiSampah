"use client";

import { useCallback, useEffect, useState } from "react";

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin-submissions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load photos.");
      setSubmissions(data.submissions || []);
    } catch (err) {
      setError(err.message || "Unable to load photos.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  async function deletePhoto(item) {
    const confirmed = window.confirm("Permanently delete this photo?");
    if (!confirmed) return;

    setDeletingId(item.id);
    setNotice("");
    try {
      const response = await fetch("/api/admin-delete-submission", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete photo.");
      }
      setSubmissions((current) => current.filter((photo) => photo.id !== item.id));
      setNotice(data.message || "Photo deleted.");
    } catch (err) {
      setError(err.message || "Unable to delete photo.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="admin-photo-manager">
      <div className="admin-toolbar">
        <h2>Submitted Photos ({submissions.length})</h2>
        <button type="button" onClick={fetchSubmissions} disabled={isLoading}>
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {notice && <p className="admin-notice">{notice}</p>}
      {error && (
        <div className="admin-error">
          <p>{error}</p>
          <button type="button" onClick={fetchSubmissions}>Try Again</button>
        </div>
      )}
      {isLoading && <p>Loading photos...</p>}
      {!isLoading && !error && submissions.length === 0 && (
        <p className="admin-empty">No reflection photos have been submitted yet.</p>
      )}

      <div className="admin-photo-grid">
        {submissions.map((item) => (
          <article className="admin-photo-card" key={item.id}>
            <img src={item.image_url} alt="Submitted reflection" />
            <p>
              {item.created_at
                ? new Date(item.created_at).toLocaleString()
                : "Date unavailable"}
            </p>
            <button
              type="button"
              className="delete-photo-button"
              onClick={() => deletePhoto(item)}
              disabled={deletingId === item.id}
            >
              {deletingId === item.id ? "Deleting..." : "Delete Photo"}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
