import "./VlogDetailPage.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function isDirectVideoFile(url) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || "");
}

function toEmbedUrl(rawUrl) {
  if (!rawUrl) {
    return "";
  }

  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname.includes("youtube.com") &&
      parsed.pathname === "/watch" &&
      parsed.searchParams.get("v")
    ) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`;
    }
    if (parsed.hostname === "youtu.be" && parsed.pathname.length > 1) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
  } catch {
    return rawUrl;
  }

  return rawUrl;
}

function formatDate(dateString) {
  if (!dateString) {
    return "";
  }
  return new Date(dateString).toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function VlogDetailPage() {
  const { id } = useParams();
  const [vlog, setVlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(
    function fetchVlogDetail() {
      let isCancelled = false;

      async function loadVlog() {
        setIsLoading(true);
        setErrorMessage("");

        try {
          const response = await fetch(`http://localhost:5000/api/vlogs/${id}`);
          const data = await response.json();

          if (isCancelled) {
            return;
          }

          if (!response.ok) {
            setErrorMessage(data.message || "Could not find this vlog.");
            setVlog(null);
            return;
          }

          setVlog(data.vlog);
        } catch {
          if (!isCancelled) {
            setErrorMessage("Could not connect to the backend server.");
            setVlog(null);
          }
        } finally {
          if (!isCancelled) {
            setIsLoading(false);
          }
        }
      }

      loadVlog();

      return function cleanup() {
        isCancelled = true;
      };
    },
    [id]
  );

  let bodyContent;
  if (isLoading) {
    bodyContent = <div className="vlog-detail-status">Loading vlog...</div>;
  } else if (errorMessage || !vlog) {
    bodyContent = (
      <div
        className="vlog-detail-status vlog-detail-status-error"
        role="alert"
      >
        {errorMessage || "Vlog not found."}
      </div>
    );
  } else {
    const authorName = vlog.author?.username || "Student IT";
    const authorAvatar =
      vlog.author?.avatarUrl ||
      "https://api.dicebear.com/9.x/initials/svg?seed=VlogIT";

    let playerElement;
    if (isDirectVideoFile(vlog.videoUrl)) {
      playerElement = (
        <video
          src={vlog.videoUrl}
          poster={vlog.thumbnailUrl}
          controls
          className="vlog-detail-player"
        />
      );
    } else {
      playerElement = (
        <iframe
          src={toEmbedUrl(vlog.videoUrl)}
          title={vlog.title}
          className="vlog-detail-player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    bodyContent = (
      <article className="vlog-detail-card">
        <div className="vlog-detail-player-wrap">{playerElement}</div>

        <div className="vlog-detail-body">
          <div className="vlog-detail-top">
            <span className="vlog-detail-badge">{vlog.category}</span>
            <span className="vlog-detail-date">
              {formatDate(vlog.createdAt)}
            </span>
          </div>

          <h1 className="vlog-detail-title">{vlog.title}</h1>

          <div className="vlog-detail-author">
            <img
              src={authorAvatar}
              alt={authorName}
              className="vlog-detail-avatar"
            />
            <span className="vlog-detail-username">@{authorName}</span>
          </div>

          <p className="vlog-detail-desc">{vlog.description}</p>
        </div>
      </article>
    );
  }

  return (
    <section className="vlog-detail-page">
      <Link to="/vlogs" className="vlog-detail-back">
        ← Back to Vlogs
      </Link>
      {bodyContent}
    </section>
  );
}
