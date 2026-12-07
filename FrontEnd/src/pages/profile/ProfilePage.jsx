import "./ProfilePage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CATEGORIES = ["Tech", "Campus", "Tutorials"];

const EMPTY_FORM = {
  title: "",
  description: "",
  videoUrl: "",
  thumbnailUrl: "",
  category: "Tech",
};

export default function ProfilePage({ user, token }) {
  const [myVlogs, setMyVlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(token));
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(
    function fetchMyVlogs() {
      if (!token) {
        return;
      }

      let isCancelled = false;

      async function loadMyVlogs() {
        setIsLoading(true);
        setErrorMessage("");

        try {
          const response = await fetch("http://localhost:5000/api/vlogs/mine", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await response.json();

          if (isCancelled) {
            return;
          }

          if (!response.ok) {
            setErrorMessage(data.message || "Could not load your vlogs.");
            return;
          }

          setMyVlogs(data.vlogs || []);
        } catch {
          if (!isCancelled) {
            setErrorMessage("Could not connect to the backend server.");
          }
        } finally {
          if (!isCancelled) {
            setIsLoading(false);
          }
        }
      }

      loadMyVlogs();

      return function cleanup() {
        isCancelled = true;
      };
    },
    [token]
  );

  if (!user || !token) {
    return (
      <section className="profile-page">
        <div className="profile-guest-card">
          <h1 className="profile-guest-title">Sign in to manage your vlogs</h1>
          <p className="profile-guest-text">
            Log in with your Vlog IT account to publish new vlogs, edit your
            videos, or remove old posts.
          </p>
          <Link to="/login" className="profile-guest-btn">
            Go to Login
          </Link>
        </div>
      </section>
    );
  }

  function handleFieldChange(fieldName, value) {
    setFormState((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  }

  function handleStartEdit(vlog) {
    setEditingId(vlog._id);
    setFormState({
      title: vlog.title,
      description: vlog.description,
      videoUrl: vlog.videoUrl,
      thumbnailUrl: vlog.thumbnailUrl,
      category: vlog.category || "Tech",
    });
    setErrorMessage("");
    setSuccessMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setErrorMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const payload = {
      title: formState.title.trim(),
      description: formState.description.trim(),
      videoUrl: formState.videoUrl.trim(),
      thumbnailUrl: formState.thumbnailUrl.trim(),
      category: formState.category,
    };

    if (
      !payload.title ||
      !payload.description ||
      !payload.videoUrl ||
      !payload.thumbnailUrl
    ) {
      setErrorMessage("All fields are required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const url = editingId
        ? `http://localhost:5000/api/vlogs/${editingId}`
        : "http://localhost:5000/api/vlogs";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || "Could not save vlog.");
        return;
      }

      if (editingId) {
        setMyVlogs((prev) =>
          prev.map((item) => (item._id === editingId ? data.vlog : item))
        );
        setSuccessMessage("Vlog updated successfully.");
        setEditingId(null);
      } else {
        setMyVlogs((prev) => [data.vlog, ...prev]);
        setSuccessMessage("Vlog published successfully.");
      }

      setFormState(EMPTY_FORM);
    } catch {
      setErrorMessage("Could not connect to the backend server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(vlogId) {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/vlogs/${vlogId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || "Could not delete vlog.");
        return;
      }

      setMyVlogs((prev) => prev.filter((item) => item._id !== vlogId));
      if (editingId === vlogId) {
        setEditingId(null);
        setFormState(EMPTY_FORM);
      }
      setSuccessMessage("Vlog deleted successfully.");
    } catch {
      setErrorMessage("Could not connect to the backend server.");
    }
  }

  let formHeading = "Publish a New Vlog";
  let submitLabel = "Publish Vlog";
  if (editingId) {
    formHeading = "Edit Vlog";
    submitLabel = "Save Changes";
  }
  if (isSubmitting) {
    submitLabel = "Saving...";
  }

  let vlogsListContent;
  if (isLoading) {
    vlogsListContent = (
      <div className="profile-status">Loading your vlogs...</div>
    );
  } else if (myVlogs.length === 0) {
    vlogsListContent = (
      <div className="profile-status">
        You haven&apos;t published any vlogs yet. Use the form above to add your
        first video!
      </div>
    );
  } else {
    vlogsListContent = (
      <div className="profile-vlogs-grid">
        {myVlogs.map((vlog) => (
          <article key={vlog._id} className="profile-vlog-card">
            <div className="profile-vlog-thumb-wrap">
              <img
                src={vlog.thumbnailUrl}
                alt={vlog.title}
                className="profile-vlog-thumb"
              />
              <span className="profile-vlog-badge">{vlog.category}</span>
            </div>

            <div className="profile-vlog-body">
              <h3 className="profile-vlog-title">{vlog.title}</h3>
              <p className="profile-vlog-desc">{vlog.description}</p>

              <div className="profile-vlog-actions">
                <Link
                  to={`/vlogs/${vlog._id}`}
                  className="profile-btn profile-btn-primary"
                >
                  Watch
                </Link>
                <button
                  type="button"
                  className="profile-btn profile-btn-secondary"
                  onClick={() => handleStartEdit(vlog)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="profile-btn profile-btn-danger"
                  onClick={() => handleDelete(vlog._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  return (
    <section className="profile-page">
      <div className="profile-header-card">
        <div className="profile-user-info">
          <img
            src={
              user.avatarUrl ||
              "https://api.dicebear.com/9.x/initials/svg?seed=VlogIT"
            }
            alt={user.username}
            className="profile-avatar"
          />
          <div>
            <h1 className="profile-username">@{user.username}</h1>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>
        <div className="profile-stat-pill">
          {myVlogs.length} {myVlogs.length === 1 ? "Vlog" : "Vlogs"}
        </div>
      </div>

      <div className="profile-form-card">
        <h2 className="profile-section-title">{formHeading}</h2>

        {errorMessage && (
          <div className="profile-alert profile-alert-error" role="alert">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="profile-alert profile-alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          <div className="profile-form-grid">
            <div className="profile-field">
              <label htmlFor="vlog-title" className="profile-label">
                Title
              </label>
              <input
                id="vlog-title"
                name="title"
                type="text"
                className="profile-input"
                placeholder="e.g. Git Branching Tips for Team Projects"
                value={formState.title}
                onChange={(event) =>
                  handleFieldChange("title", event.target.value)
                }
              />
            </div>

            <div className="profile-field">
              <label htmlFor="vlog-category" className="profile-label">
                Category
              </label>
              <select
                id="vlog-category"
                name="category"
                className="profile-select"
                value={formState.category}
                onChange={(event) =>
                  handleFieldChange("category", event.target.value)
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="profile-form-grid">
            <div className="profile-field">
              <label htmlFor="vlog-video-url" className="profile-label">
                Video URL (YouTube or direct MP4)
              </label>
              <input
                id="vlog-video-url"
                name="videoUrl"
                type="url"
                className="profile-input"
                placeholder="https://www.youtube.com/watch?v=..."
                value={formState.videoUrl}
                onChange={(event) =>
                  handleFieldChange("videoUrl", event.target.value)
                }
              />
            </div>

            <div className="profile-field">
              <label htmlFor="vlog-thumbnail-url" className="profile-label">
                Thumbnail Image URL
              </label>
              <input
                id="vlog-thumbnail-url"
                name="thumbnailUrl"
                type="url"
                className="profile-input"
                placeholder="https://images.unsplash.com/..."
                value={formState.thumbnailUrl}
                onChange={(event) =>
                  handleFieldChange("thumbnailUrl", event.target.value)
                }
              />
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="vlog-description" className="profile-label">
              Description
            </label>
            <textarea
              id="vlog-description"
              name="description"
              className="profile-textarea"
              placeholder="Write a short summary of what viewers will learn or see..."
              value={formState.description}
              onChange={(event) =>
                handleFieldChange("description", event.target.value)
              }
            />
          </div>

          <div className="profile-form-actions">
            <button
              type="submit"
              className="profile-btn profile-btn-primary"
              disabled={isSubmitting}
            >
              {submitLabel}
            </button>

            {editingId && (
              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="profile-vlogs-section">
        <h2 className="profile-section-title">My Vlogs</h2>
        {vlogsListContent}
      </div>
    </section>
  );
}
