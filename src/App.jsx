import { useState, useEffect } from "react";
import { format, differenceInDays } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// 15 hoses with positions (x/y in percentages of the yard map)
const initialHoses = [
  { id: "S1", name: "Seminole 1", lastWatered: null, position: { x: 7, y: 90 } },
  { id: "S2", name: "Seminole 2", lastWatered: null, position: { x: 13, y: 88 } },
  { id: "S3", name: "Seminole 3", lastWatered: null, position: { x: 19, y: 85 } },
  { id: "S4", name: "Seminole 4", lastWatered: null, position: { x: 24, y: 85 } },
  { id: "Oak", name: "Oak Tree", lastWatered: null, position: { x: 52, y: 43 } },
  { id: "Hem", name: "Hemlocks", lastWatered: null, position: { x: 60, y: 47 } },
  { id: "M1", name: "Maple 1", lastWatered: null, position: { x: 63, y: 10 } },
  { id: "M2", name: "Maple 2", lastWatered: null, position: { x: 68, y: 12 } },
  { id: "M3", name: "Maple 3", lastWatered: null, position: { x: 74, y: 13 } },
  { id: "H1", name: "Hickory 1", lastWatered: null, position: { x: 83, y: 20 } },
  { id: "H2", name: "Hickory 2", lastWatered: null, position: { x: 82, y: 29 } },
  { id: "H3", name: "Hickory 3", lastWatered: null, position: { x: 95, y: 27 } },
  { id: "C1", name: "Corner Bed 1", lastWatered: null, position: { x: 95, y: 65 } },
  { id: "C2", name: "Corner Bed 2", lastWatered: null, position: { x: 87, y: 75 } },
  { id: "C3", name: "Corner Bed 3", lastWatered: null, position: { x: 85, y: 80 } },
  { id: "C4", name: "Corner Bed 4", lastWatered: null, position: { x: 90, y: 90 } },
];

export default function App() {
  const [hoses, setHoses] = useState(() => {
    const saved = localStorage.getItem("hoses");
    return saved ? JSON.parse(saved) : initialHoses;
  });

  const [history, setHistory] = useState([]);

  const [undoMessage, setUndoMessage] = useState("");
  const [showUndo, setShowUndo] = useState(false);
  const [prevHoses, setPrevHoses] = useState(null); // save previous state


  useEffect(() => {
    localStorage.setItem("hoses", JSON.stringify(hoses));
  }, [hoses]);

  const markWatered = (id) => {
    setPrevHoses(hoses); // save previous state
    const updated = hoses.map((hose) =>
      hose.id === id
        ? { ...hose, lastWatered: hose.lastWatered ? null : new Date().toISOString() }
        : hose
    );
    setHoses(updated);
    localStorage.setItem("hoses", JSON.stringify(updated));
  };


  const markAllWatered = () => {
    setPrevHoses(hoses); // save previous state
    const updated = hoses.map((hose) => ({
      ...hose,
      lastWatered: new Date().toISOString(),
    }));
    setHoses(updated);
    localStorage.setItem("hoses", JSON.stringify(updated));
  };


  const undoLast = () => {
    if (prevHoses) {
      setHoses(prevHoses);
      localStorage.setItem("hoses", JSON.stringify(prevHoses));
      setPrevHoses(null); // clear after undo

      // optional feedback
      setUndoMessage("Last action undone");
      setShowUndo(true);
      setTimeout(() => setShowUndo(false), 1500);
    }
  };


  const sortedHoses = [...hoses].sort((a, b) => {
    if (!a.lastWatered) return -1;
    if (!b.lastWatered) return 1;
    return new Date(a.lastWatered) - new Date(b.lastWatered);
  });

  const chartData = sortedHoses.map(hose => {
    const daysSince =
      hose.lastWatered && hose.lastWatered !== ""
        ? Math.floor((Date.now() - new Date(hose.lastWatered)) / (1000 * 60 * 60 * 24))
        : null;
    return { name: hose.name, daysSinceWatered: daysSince ?? 0 };
  });


  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 font-sans">
      <h1 className="text-3xl font-bold text-center mb-4">💧 Yard Watering Tracker</h1>

      <button
        onClick={markAllWatered}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition"
      >
        All Hoses Watered
      </button>

      <button
        onClick={undoLast}
        className="mb-4 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded shadow"
      >
        Undo Last Action
      </button>

      {showUndo && (
      <div
        className="animate-fade-in text-green-700 font-semibold mb-3 text-center"
        style={{
          transition: "opacity 0.3s ease-in-out",
        }}
      >
        {undoMessage}
      </div>
      )}

      <div className="flex flex-col gap-6">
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
      </div>  

      {/* CHART CARD */}
      {/*
      <div className="w-full max-w-3xl mx-auto aspect-[4/3] bg-white p-4 rounded-xl shadow-md flex items-center justify-center">
        <h2 className="text-lg font-semibold mb-3">Watering Frequency (Days Since Last Watered)</h2>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis label={{ value: "Days", angle: -90, position: "insideLeft" }} />
            <Tooltip />
            <Line type="monotone" dataKey="daysSinceWatered" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }}/>
          </LineChart>
        </ResponsiveContainer>
      </div>
      */}

      {/* Table showing last watered date and status */}
      <div className="w-full max-w-3xl mx-auto aspect-[4/3] overflow-auto bg-white p-4 rounded-xl shadow-md flex flex-col">
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse border rounded-lg overflow-hidden text-sm shadow-sm">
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
                    <td className="p-2">
                      {h.lastWatered
                        ? new Date(h.lastWatered).toLocaleString([], {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "—"}
                    </td>
                    <td className={`p-2 font-medium ${statusColor}`}>
                      {status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}