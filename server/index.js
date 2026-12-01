require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");
const authRoutes = require("./routes/auth");
const listingsRoutes = require("./routes/listings");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Patikrinimo maršrutas (ar serveris ir DB veikia)
app.get("/api/health", (req, res) => {
  const usersCount = db
    .prepare("SELECT COUNT(*) AS count FROM users")
    .get().count;
  const listingsCount = db
    .prepare("SELECT COUNT(*) AS count FROM listings")
    .get().count;

  res.json({
    status: "ok",
    message: "Serveris ir SQLite duomenų bazė veikia!",
    counts: {
      users: usersCount,
      listings: listingsCount,
    },
  });
});

// TODO (2 etapas): čia pridėsime registracijos, prisijungimo ir atsijungimo maršrutus (/api/auth/...)
// TODO (3-4 etapai): čia pridėsime skelbimų CRUD maršrutus (/api/listings/...)
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingsRoutes);

app.listen(PORT, () => {
  console.log(`Serveris paleistas adresu: http://localhost:${PORT}`);
});
