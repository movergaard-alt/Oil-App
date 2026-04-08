import { useState } from "react";

export default function App() {
  const [id, setId] = useState("");
  const [length, setLength] = useState("");

  const volume =
    id && length ? 0.7854 * Math.pow(Number(id), 2) * Number(length) : 0;

  return (
    <div style={{ padding: 40, fontFamily: "Arial" }}>
      <h1>Oilfield Volume Calculator</h1>

      <div style={{ marginBottom: 20 }}>
        <label>Pipe ID:</label>
        <br />
        <input
          value={id}
          onChange={(e) => setId(e.target.value)}
          type="number"
        />
      </div>

      <div style={{ marginBottom: 20 }}>
        <label>Length:</label>
        <br />
        <input
          value={length}
          onChange={(e) => setLength(e.target.value)}
          type="number"
        />
      </div>

      <h2>Volume: {volume.toFixed(2)}</h2>
    </div>
  );
}