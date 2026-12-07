import "./VlogsPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CATEGORIES = ["All", "Tech", "Campus", "Tutorials"];

function formatDate(dateString) {
  if (!dateString) {
    return "";
  }
  return new Date(dateString).toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function VlogsPage() {
  const [vlogs, setVlogs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(
    function fetchVlogs() {
      let isCancelled = false;

      async function loadVlogs() {
        setIsLoading(true);
        setErrorMessage("");

        try {
          const params = new URLSearchParams();
          if (selectedCategory !== "All") {
            params.set("category", selectedCategory);
          }
          if (searchTerm.trim()) {
            params.set("search", searchTerm.trim());
          }

          const queryString = params.toString();
          const url = queryString
            ? `http://localhost:5000/api/vlogs?${queryString}`
            : "http://localhost:5000/api/vlogs";

          const response = await fetch(url);
          const data = await response.json();

          if (isCancelled) {
            return;
          }

          if (!response.ok) {
            setErrorMessage(data.message || "Could not load vlogs.");
            setVlogs([]);
            return;
          }

          setVlogs(data.vlogs || []);
        } catch {
          if (!isCancelled) {
            setErrorMessage("Could not connect to the backend server.");
            setVlogs([]);
          }
        } finally {
          if (!isCancelled) {
            setIsLoading(false);
          }
        }
      }

      loadVlogs();

      return function cleanup() {
        isCancelled = true;
      };
    },
    [selectedCategory, searchTerm]
  );

  let content;
  if (isLoading) {
    content = <div className="vlogs-status">Loading vlogs...</div>;
  } else if (errorMessage) {
    content = (
      <div className="vlogs-status vlogs-status-error" role="alert">
        {errorMessage}
      </div>
    );
  } else if (vlogs.length === 0) {
    content = (
      <div className="vlogs-status">
        No vlogs match your current filter. Try another category or search term.
      </div>
    );
  } else {
    content = (
      <div className="vlogs-grid">
        {vlogs.map((vlog) => {
          const authorName = vlog.author?.username || "Student IT";
          const authorAvatar =
            vlog.author?.avatarUrl ||
            "https://api.dicebear.com/9.x/initials/svg?seed=VlogIT";

          return (
            <Link
              key={vlog._id}
              to={`/vlogs/${vlog._id}`}
              className="vlog-card"
            >
              <div className="vlog-card-thumb-wrap">
                <img
                  src={vlog.thumbnailUrl}
                  alt={vlog.title}
                  className="vlog-card-thumb"
                />
                <span className="vlog-card-badge">{vlog.category}</span>
              </div>

              <div className="vlog-card-body">
                <h2 className="vlog-card-title">{vlog.title}</h2>
                <p className="vlog-card-desc">{vlog.description}</p>

                <div className="vlog-card-meta">
                  <div className="vlog-card-author">
                    <img
                      src={authorAvatar}
                      alt={authorName}
                      className="vlog-card-avatar"
                    />
                    <span className="vlog-card-username">@{authorName}</span>
                  </div>
                  <span className="vlog-card-date">
                    {formatDate(vlog.createdAt)}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <section className="vlogs-page">
      <div className="vlogs-header">
        <h1 className="vlogs-title">Vlogs</h1>
        <p className="vlogs-subtitle">
          Descopera vlogurile, tutorialele si povestile din campus ale
          departamentului de IT.
        </p>

        <div className="vlogs-controls">
          <div
            className="vlogs-categories"
            role="group"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((category) => {
              let buttonClass = "vlogs-category-btn";
              if (selectedCategory === category) {
                buttonClass = "vlogs-category-btn active";
              }

              return (
                <button
                  key={category}
                  type="button"
                  className={buttonClass}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            className="vlogs-search"
            placeholder="Search vlogs..."
            aria-label="Search vlogs"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </div>

      {content}
    </section>
  );
}
