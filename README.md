# Skelbimų sistema (KITM praktikos šablonas)

Paprasta skelbimų WEB sistema su **Node.js (Express + SQLite)** serverio dalimi ir **React (Vite)** vartotojo sąsaja.

## Projekto struktūra

```
skelbimu-sistema/
├── server/          # Node.js REST API ir SQLite duomenų bazė
│   ├── db.js        # Duomenų bazės prisijungimas ir lentelių kūrimas (users, listings)
│   ├── index.js     # Express serverio paleidimo failas
│   ├── .env.example # Aplinkos kintamųjų pavyzdys
│   └── package.json
├── client/          # React (Vite) vartotojo sąsaja
│   ├── src/
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

## Paleidimo instrukcija

### 1. Serverio (Backend) paleidimas

```bash
cd server
npm install
```

Susikurk `.env` failą pagal `.env.example` pavyzdį:

```bash
cp .env.example .env
```

Paleisk serverį:

```bash
npm run dev
```

Serveris veiks adresu `http://localhost:3001`. Pirmą kartą paleidus automatiškai susikurs `server/database.db` failas su `users` ir `listings` lentelėmis.

### 2. Kliento (Frontend) paleidimas

Naujam terminalo lange:

```bash
cd client
npm install
npm run dev
```

Aplikacija veiks adresu `http://localhost:5173`.
