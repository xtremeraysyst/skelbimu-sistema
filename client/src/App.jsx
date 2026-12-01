import { useEffect, useState } from 'react';

function App() {
  const [serverStatus, setServerStatus] = useState('Tikrinamas ryšys su serveriu...');

  useEffect(() => {
    fetch('http://localhost:3001/api/health')
      .then((res) => res.json())
      .then((data) => {
        setServerStatus(data.message);
      })
      .catch(() => {
        setServerStatus('Nepavyko prisijungti prie serverio (patikrink, ar paleistas server/ aplankas).');
      });
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>Skelbimų sistema</h1>
        <nav className="nav">
          <span>Pradžia</span>
          <span>Prisijungti</span>
          <span>Registruotis</span>
        </nav>
      </header>

      <main className="card">
        <h2>Pradinis šablonas paruoštas</h2>
        <p className="status">{serverStatus}</p>
        <p>Tolesniuose etapuose čia atsiras registracijos, prisijungimo ir skelbimų CRUD puslapiai.</p>
      </main>
    </div>
  );
}

export default App;
