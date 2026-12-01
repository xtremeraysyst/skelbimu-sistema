const express = require("express");
const db = require("../db");
const authenticateToken = require("../middleware/auth");

const router = express.Router();

// Pagalbinė funkcija skelbimo laukams patikrinti (Create ir Update maršrutams)
function validateListingInput(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const price = Number(body.price);

  if (!title || !description) {
    return { error: "Pavadinimas ir aprašymas yra privalomi." };
  }

  if (
    body.price === "" ||
    body.price === null ||
    body.price === undefined ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    return { error: "Kaina turi būti korektiškas neneigiamas skaičius." };
  }

  return { title, description, price };
}

// 1. READ ALL (viešas): GET /api/listings
router.get("/", (req, res) => {
  try {
    const listings = db
      .prepare(
        `
      SELECT listings.*, users.email AS author_email
      FROM listings
      JOIN users ON listings.user_id = users.id
      ORDER BY listings.created_at DESC, listings.id DESC
    `,
      )
      .all();

    res.json(listings);
  } catch (error) {
    console.error("Klaida gaunant skelbimus:", error);
    res.status(500).json({ error: "Nepavyko gauti skelbimų sąrašo." });
  }
});

// 2. READ ONE (viešas): GET /api/listings/:id
router.get("/:id", (req, res) => {
  try {
    const listing = db
      .prepare(
        `
      SELECT listings.*, users.email AS author_email
      FROM listings
      JOIN users ON listings.user_id = users.id
      WHERE listings.id = ?
    `,
      )
      .get(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: "Skelbimas nerastas." });
    }

    res.json(listing);
  } catch (error) {
    console.error("Klaida gaunant skelbimą:", error);
    res.status(500).json({ error: "Nepavyko gauti skelbimo." });
  }
});

// 3. CREATE (tik prisijungusiems): POST /api/listings
router.post("/", authenticateToken, (req, res) => {
  try {
    const validated = validateListingInput(req.body);
    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }

    const { title, description, price } = validated;

    const result = db
      .prepare(
        `
      INSERT INTO listings (title, description, price, user_id)
      VALUES (?, ?, ?, ?)
    `,
      )
      .run(title, description, price, req.user.id);

    const createdListing = db
      .prepare(
        `
      SELECT listings.*, users.email AS author_email
      FROM listings
      JOIN users ON listings.user_id = users.id
      WHERE listings.id = ?
    `,
      )
      .get(result.lastInsertRowid);

    res.status(201).json(createdListing);
  } catch (error) {
    console.error("Klaida kuriant skelbimą:", error);
    res.status(500).json({ error: "Nepavyko sukurti skelbimo." });
  }
});

// 4. UPDATE (tik autoriui): PUT /api/listings/:id
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const existing = db
      .prepare("SELECT * FROM listings WHERE id = ?")
      .get(req.params.id);

    if (!existing) {
      return res.status(404).json({ error: "Skelbimas nerastas." });
    }

    // 4 etapas: autoriaus teisių patikra serveryje
    if (existing.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Negalite redaguoti kito vartotojo skelbimo." });
    }

    const validated = validateListingInput(req.body);
    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }

    const { title, description, price } = validated;

    db.prepare(
      `
      UPDATE listings
      SET title = ?, description = ?, price = ?
      WHERE id = ?
    `,
    ).run(title, description, price, req.params.id);

    const updatedListing = db
      .prepare(
        `
      SELECT listings.*, users.email AS author_email
      FROM listings
      JOIN users ON listings.user_id = users.id
      WHERE listings.id = ?
    `,
      )
      .get(req.params.id);

    res.json(updatedListing);
  } catch (error) {
    console.error("Klaida atnaujinant skelbimą:", error);
    res.status(500).json({ error: "Nepavyko atnaujinti skelbimo." });
  }
});

// 5. DELETE (tik autoriui): DELETE /api/listings/:id
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const existing = db
      .prepare("SELECT * FROM listings WHERE id = ?")
      .get(req.params.id);

    if (!existing) {
      return res.status(404).json({ error: "Skelbimas nerastas." });
    }

    // 4 etapas: autoriaus teisių patikra serveryje
    if (existing.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: "Negalite ištrinti kito vartotojo skelbimo." });
    }

    db.prepare("DELETE FROM listings WHERE id = ?").run(req.params.id);

    res.json({ message: "Skelbimas sėkmingai ištrintas." });
  } catch (error) {
    console.error("Klaida trinant skelbimą:", error);
    res.status(500).json({ error: "Nepavyko ištrinti skelbimo." });
  }
});

module.exports = router;
