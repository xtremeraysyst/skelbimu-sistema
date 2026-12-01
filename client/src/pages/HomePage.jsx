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
      <div className="hero">
        <div className="hero-text">
          <h1>Rask arba patalpink skelbimą</h1>
          <p>
            Peržiūrėk visus pasiūlymus arba prisijunk, kad galėtum kurti ir
            valdyti savo skelbimus.
          </p>
        </div>

        {user ? (
          <Link to="/create" className="btn btn-primary">
            + Naujas skelbimas
          </Link>
        ) : (
          <Link to="/register" className="btn btn-primary">
            Registruotis ir įkelti
          </Link>
        )}
      </div>

      <div className="section-bar">
        <h2>Visi skelbimai</h2>
        <span className="count-pill">Iš viso: {listings.length}</span>
      </div>

      {listings.length === 0 ? (
        <div className="card empty-state">
          <h3>Skelbimų kol kas nėra</h3>
          <p>Būk pirmas ir patalpink naują pasiūlymą.</p>
          {user && (
            <Link to="/create" className="btn btn-primary">
              + Sukurti pirmą skelbimą
            </Link>
          )}
        </div>
      ) : (
        <div className="listings-grid">
          {listings.map((item) => {
            const isOwner = user && Number(user.id) === Number(item.user_id);

            return (
              <article
                key={item.id}
                className="card listing-card listing-card-hover"
              >
                <div className="listing-top">
                  <h3 className="listing-title">{item.title}</h3>
                  <span className="price">
                    {Number(item.price).toFixed(2)} €
                  </span>
                </div>

                <p className="description">
                  {item.description.length > 130
                    ? item.description.slice(0, 130) + "..."
                    : item.description}
                </p>

                <div className="listing-divider" />

                <div className="listing-meta">
                  <span>{item.author_email}</span>
                  {isOwner && <span className="badge">Tavo skelbimas</span>}
                </div>

                <div className="actions">
                  <Link
                    to={`/listings/${item.id}`}
                    className="btn btn-secondary btn-full"
                  >
                    Peržiūrėti skelbimą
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
