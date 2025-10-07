import { useState, useEffect } from "react";
import { format, differenceInDays } from "date-fns";

// 15 hoses with positions (x/y in percentages of the yard map)
const initialHoses = [
  { id: "S1", name: "Seminole 1", lastWatered: null, position: { x: 10, y: 90 } },
  { id: "S2", name: "Seminole 2", lastWatered: null, position: { x: 14, y: 88 } },
  { id: "S3", name: "Seminole 3", lastWatered: null, position: { x: 18, y: 85 } },
  { id: "S4", name: "Seminole 4", lastWatered: null, position: { x: 22, y: 85 } },
  { id: "Oak", name: "Oak Tree", lastWatered: null, position: { x: 60, y: 40 } },
  { id: "Hem", name: "Hemlocks", lastWatered: null, position: { x: 66, y: 43 } },
  { id: "M1", name: "Maple 1", lastWatered: null, position: { x: 70, y: 10 } },
  { id: "M2", name: "Maple 2", lastWatered: null, position: { x: 74, y: 10 } },
  { id: "M3", name: "Maple 3", lastWatered: null, position: { x: 77, y: 10 } },
  { id: "H1", name: "Hickory 1", lastWatered: null, position: { x: 85, y: 17 } },
  { id: "H2", name: "Hickory 2", lastWatered: null, position: { x: 86, y: 21 } },
  { id: "H3", name: "Hickory 3", lastWatered: null, position: { x: 91, y: 21 } },
  { id: "C1", name: "Corner Bed 1", lastWatered: null, position: { x: 90, y: 73 } },
  { id: "C2", name: "Corner Bed 2", lastWatered: null, position: { x: 87, y: 79 } },
  { id: "C3", name: "Corner Bed 3", lastWatered: null, position: { x: 85, y: 85 } },
  { id: "C4", name: "Corner Bed 4", lastWatered: null, position: { x: 90, y: 90 } },
];

export default function App() {
  const [hoses, setHoses] = useState(() => {
    const saved = localStorage.getItem("hoses");
    return saved ? JSON.parse(saved) : initialHoses;
  });

  const [history, setHistory] = useState([]);

  const [undoMessage, setUndoMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("hoses", JSON.stringify(hoses));
  }, [hoses]);

  const markWatered = (id) => {
    // Save current state for undo
    setHistory(prev => [...prev, hoses]);

    const updated = hoses.map(h =>
      h.id === id ? { ...h, lastWatered: new Date().toISOString() } : h
    );
    setHoses(updated);
  };

  const undoLast = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHoses(previous);
    setHistory(prev => prev.slice(0, -1));

    // Show temporary feedback message
    setUndoMessage("Last action undone");
    setTimeout(() => setUndoMessage(""), 2000); // disappear after 2 seconds
  };

  const sortedHoses = [...hoses].sort((a, b) => {
    if (!a.lastWatered) return -1;
    if (!b.lastWatered) return 1;
    return new Date(a.lastWatered) - new Date(b.lastWatered);
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 font-sans">
      <h1 className="text-3xl font-bold text-center mb-4">💧 Yard Watering Tracker</h1>

      <button
        onClick={undoLast}
        className="mb-4 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded shadow"
      >
        Undo Last Action
      </button>

      {/* Yard Map */}
      <div className="relative w-full h-[500px] bg-green-100 border rounded-lg mb-6">
        {hoses.map(hose => {
          const x = hose.position?.x ?? 0;
          const y = hose.position?.y ?? 0;

          return (
            <button
              key={hose.id}
              onClick={() => markWatered(hose.id)}
              className={`absolute p-3 rounded-full border text-xs font-semibold
                transition-transform duration-150 ease-in-out hover:scale-110
                ${hose.lastWatered ? "bg-green-400 hover:bg-green-500" : "bg-red-400 hover:bg-red-500"}`}
              style={{
                top: `${y}%`,
                left: `${x}%`,
                transform: "translate(-50%, -50%)"
              }}
              title={hose.name}
            >
              {hose.id}
            </button>
          );
        })}
      </div>

      {/* Table showing last watered date and status */}
      <table className="w-full border rounded-lg overflow-hidden text-sm shadow-sm">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-2">Hose</th>
            <th className="p-2">Last Watered</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {sortedHoses.map(h => {
            let daysSince = null;
            if (h.lastWatered) daysSince = differenceInDays(new Date(), new Date(h.lastWatered));
            const status = !h.lastWatered
              ? "Needs watering"
              : daysSince >= 3
              ? "Needs watering"
              : `Watered ${daysSince}d ago`;

            const statusColor = !h.lastWatered
              ? "text-red-500"
              : daysSince >= 3
              ? "text-red-500"
              : daysSince >= 1
              ? "text-yellow-500"
              : "text-green-600";

            return (
              <tr key={h.id} className="border-t hover:bg-gray-50">
                <td className="p-2">{h.name}</td>
                <td className="p-2">{h.lastWatered ? format(new Date(h.lastWatered), "MMM d, yyyy") : "Never"}</td>
                <td className={`p-2 font-medium ${statusColor}`}>
                  {status}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}