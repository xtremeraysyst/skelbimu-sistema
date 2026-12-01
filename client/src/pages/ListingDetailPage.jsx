import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api";

function ListingDetailPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiRequest(`/listings/${id}`)
      .then((data) => setListing(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm("Ar tikrai norite ištrinti šį skelbimą?");
    if (!confirmed) return;

    try {
      setDeleting(true);
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="info-text">Kraunamas skelbimas...</p>;
  }

  if (error) {
    return (
      <section className="card">
        <p className="alert error">{error}</p>
        <div className="actions">
          <Link to="/" className="btn btn-secondary">
            Grįžti į sąrašą
          </Link>
        </div>
      </section>
    );
  }

  const isOwner = user && Number(user.id) === Number(listing.user_id);

  return (
    <article className="card listing-card">
      <div className="listing-top">
        <h2>{listing.title}</h2>
        <span className="price">{Number(listing.price).toFixed(2)} €</span>
      </div>

      <p className="description">{listing.description}</p>

      <div className="listing-meta">
        <span>Autorius: {listing.author_email}</span>
        <span>Sukurta: {listing.created_at}</span>
      </div>

      <div className="actions">
        <Link to="/" className="btn btn-secondary">
          ← Visi skelbimai
        </Link>

        {isOwner && (
          <>
            <Link to={`/edit/${listing.id}`} className="btn btn-primary">
              Redaguoti
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              className="btn btn-danger"
              disabled={deleting}
            >
              {deleting ? "Trinama..." : "Ištrinti"}
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default ListingDetailPage;
