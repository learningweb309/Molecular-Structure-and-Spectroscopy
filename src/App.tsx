// The interactive study notes (Molecular Structure & Spectroscopy) are shipped as a
// pre-built bundle (legacy-app.js) that mounts itself into #root.
// The bundle's embedded lesson content has been patched so that every formula
// (e.g. ṽ ∝ μ^(−1/2)) is wrapped as one left-to-right isolated unit inside the
// right-to-left Arabic text, instead of being split across the bidi boundary.
import "./legacy.css";
import "./legacy-app.js";

export default function App() {
  return null;
}
