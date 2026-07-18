import { useState } from "react";
import SymptomForm from "./components/SymptomForm.jsx";
import DiagnosisReport from "./components/DiagnosisReport.jsx";
import { diagnose } from "./api.js";

// The backend does matching + the Claude explanation in one request, so this
// is a timed UI cue, not real progress -- it just makes the two-stage
// pipeline visible during a demo instead of hiding it behind one spinner.
const STAGE_SWITCH_MS = 900;

export default function App() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Matching evidence…");
  const [error, setError] = useState(null);

  async function handleSubmit(payload) {
    setIsLoading(true);
    setError(null);
    setLoadingLabel("Matching evidence…");

    const stageTimer = setTimeout(() => {
      setLoadingLabel("Consulting Claude for an explanation…");
    }, STAGE_SWITCH_MS);

    try {
      const data = await diagnose(payload);
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong reaching the diagnosis API.");
    } finally {
      clearTimeout(stageTimer);
      setIsLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
  }

  return (
    <div className="app-shell">
      <div className="app-frame">
        <header className="app-brand">
          <span className="brand-mark">REG//DX</span>
          <span className="brand-sub">registration failure diagnosis</span>
        </header>

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {!result && <SymptomForm onSubmit={handleSubmit} isLoading={isLoading} loadingLabel={loadingLabel} />}
        {result && <DiagnosisReport result={result} onReset={handleReset} />}
      </div>
    </div>
  );
}