import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";

function HomePage({ user }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/listings")
      .then((data) => setListings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="info-text">Kraunami skelbimai...</p>;
  }

  if (error) {
    return <p className="alert error">{error}</p>;
  }

  return (
    <section>
      <div className="page-header">
        <h2>Visi skelbimai</h2>
        {user && (
          <Link to="/create" className="btn btn-primary">
            + Naujas skelbimas
          </Link>
        )}
      </div>

      {listings.length === 0 ? (
        <div className="card">
          <p>Šiuo metu skelbimų nėra.</p>
        </div>
      ) : (
        <div className="listings-grid">
          {listings.map((item) => {
            const isOwner = user && Number(user.id) === Number(item.user_id);

            return (
              <article key={item.id} className="card listing-card">
                <div className="listing-top">
                  <h3>{item.title}</h3>
                  <span className="price">
                    {Number(item.price).toFixed(2)} €
                  </span>
                </div>

                <p className="description">
                  {item.description.length > 120
                    ? item.description.slice(0, 120) + "..."
                    : item.description}
                </p>

                <div className="listing-meta">
                  <span>Autorius: {item.author_email}</span>
                  {isOwner && <span className="badge">Tavo skelbimas</span>}
                </div>

                <div className="actions">
                  <Link
                    to={`/listings/${item.id}`}
                    className="btn btn-secondary"
                  >
                    Peržiūrėti
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HomePage;
