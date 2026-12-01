import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api";

function ListingFormPage({ user }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Jei redaguojame esamą skelbimą – užkrauname jo dabartinius duomenis
  useEffect(() => {
    if (!isEdit || !user) return;

    apiRequest(`/listings/${id}`)
      .then((data) => {
        if (Number(data.user_id) !== Number(user.id)) {
          setError("Negalite redaguoti kito vartotojo skelbimo.");
          return;
        }
        setTitle(data.title);
        setDescription(data.description);
        setPrice(String(data.price));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, user]);

  // Neprisijungusius lankytojus nukreipiame į prisijungimą
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const parsedPrice = Number(price);

    if (!title.trim() || !description.trim()) {
      setError("Pavadinimas ir aprašymas yra privalomi.");
      return;
    }

    if (price === "" || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Kaina turi būti korektiškas neneigiamas skaičius.");
      return;
    }

    try {
      setSubmitting(true);

      const endpoint = isEdit ? `/listings/${id}` : "/listings";
      const method = isEdit ? "PUT" : "POST";

      const saved = await apiRequest(endpoint, {
        method,
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price: parsedPrice,
        }),
      });

      navigate(`/listings/${saved.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="info-text">Kraunami skelbimo duomenys...</p>;
  }

  return (
    <section className="card form-card">
      <h2>{isEdit ? "Redaguoti skelbimą" : "Naujas skelbimas"}</h2>

      {error && <p className="alert error">{error}</p>}

      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Pavadinimas</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Pvz., Parduodu nešiojamą kompiuterį"
            required
          />
        </label>

        <label className="field">
          <span>Aprašymas</span>
          <textarea
            rows="5"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Aprašykite būklę, detales..."
            required
          />
        </label>

        <label className="field">
          <span>Kaina (€)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        <div className="actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "Saugoma..."
              : isEdit
                ? "Išsaugoti pakeitimus"
                : "Sukurti skelbimą"}
          </button>
          <Link
            to={isEdit ? `/listings/${id}` : "/"}
            className="btn btn-secondary"
          >
            Atšaukti
          </Link>
        </div>
      </form>
    </section>
  );
}

export default ListingFormPage;
