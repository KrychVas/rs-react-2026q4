import { useState } from 'react';

export function App() {
  const [city, setCity] = useState('');

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <input value={city} onChange={(e) => setCity(e.target.value)} />
      <p>You entered: {city}</p>
    </main>
  );
}
