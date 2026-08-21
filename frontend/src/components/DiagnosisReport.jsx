import { useState } from "react";
import ConfidenceGauge from "./ConfidenceGauge.jsx";
import StaffView from "./StaffView.jsx";
import { resultToText, downloadTextFile } from "../reportText.js";

function SeverityBadge({ userFixable }) {
  return (
    <span className={`badge ${userFixable ? "badge-fixable" : "badge-escalate"}`}>
      {userFixable ? "Self-fixable" : "Needs escalation"}
    </span>
  );
}

export default function DiagnosisReport({ result, onReset }) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState("customer"); // "customer" | "staff"

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(resultToText(result, viewMode));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can fail on non-HTTPS/localhost edge cases -- fail silently,
      // the download button still works as a fallback.
    }
  }

  function handleDownload() {
    downloadTextFile(
      `registration-diagnosis-report-${viewMode}.txt`,
      resultToText(result, viewMode)
    );
  }

  if (!result.matched) {

  if (result.reason === "low_confidence") {
    return (
      <div className="report">
        <div className="report-header">
          <span className="eyebrow">Low confidence</span>
          <h2>No confident diagnosis</h2>
        </div>

        <p className="lede">
          The reported symptoms partially match a known issue, but the confidence
          is below the acceptance threshold. This issue may be outside the
          current knowledge base or may require further investigation.
        </p>

        {result.top && (
          <>
            <div className="action-panel">
              <div className="action-block">
                <span className="field-label">Closest matching issue</span>
                <p>{result.top.cause}</p>
              </div>

              <div className="action-block">
                <span className="field-label">Confidence</span>
                <p>{result.top.confidence_pct}%</p>
              </div>
            </div>
          </>
        )}

        <button className="submit-button" onClick={onReset}>
          Try another
        </button>
      </div>
    );
  }

  return (
    <div className="report">
      <div className="report-header">
        <span className="eyebrow">No match</span>
        <h2>Unrecognized pattern</h2>
      </div>

      <p className="lede">
        None of the known failure signatures matched these symptoms closely
        enough. This issue is likely outside the current knowledge base.
      </p>

      <button className="submit-button" onClick={onReset}>
        Try another
      </button>
    </div>
  );
}

  const { top, other_candidates, evidence_ruled_out } = result;
  const closeSecond =
    other_candidates?.length > 0 &&
    top.confidence_pct - other_candidates[0].confidence_pct < 20
      ? other_candidates[0]
      : null;

  return (
    <div className="report">
      <div className="report-top">
        <div className="report-header">
          <span className="eyebrow">Diagnosis</span>
          <h2>{top.cause}</h2>
          <SeverityBadge userFixable={top.user_fixable} />
        </div>
        <ConfidenceGauge pct={top.confidence_pct} />
      </div>

      {closeSecond && (
        <div className="close-call-note">
          <strong>Worth double-checking:</strong> "{closeSecond.cause}" scored close (
          {closeSecond.confidence_pct}%).
          Don't act on this diagnosis alone if the two are hard to tell apart.
        </div>
      )}

      <div className="view-toggle" role="tablist" aria-label="Report view">
        <button
          role="tab"
          aria-selected={viewMode === "customer"}
          className={`toggle-tab ${viewMode === "customer" ? "active" : ""}`}
          onClick={() => setViewMode("customer")}
        >
          Customer view
        </button>
        <button
          role="tab"
          aria-selected={viewMode === "staff"}
          className={`toggle-tab ${viewMode === "staff" ? "active" : ""}`}
          onClick={() => setViewMode("staff")}
        >
          Staff view
        </button>
      </div>

      {viewMode === "staff" ? (
        <StaffView result={result} />
      ) : (
        <>
          <div className="evidence-grid">
            <div className="evidence-column">
              <h3>Evidence matched</h3>
              <ul className="evidence-list matched">
                {top.evidence_matched.length === 0 && (
                  <li className="empty">No direct evidence matched.</li>
                )}
                {top.evidence_matched.map((item) => (
                  <li key={item.label}>
                    <span className="mark">✓</span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="evidence-column">
              <h3>Evidence ruled out</h3>
              <ul className="evidence-list ruled-out">
                {evidence_ruled_out.length === 0 && (
                  <li className="empty">
                    Nothing actively ruled out yet.
                  </li>
                )}
                {evidence_ruled_out.map((label) => (
                  <li key={label}>
                    <span className="mark">✕</span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="action-panel">
            <div className="action-block">
              <span className="field-label">Recommended action</span>
              <p>{top.recommended_action}</p>
            </div>

            <div className="action-block">
              <span className="field-label">Estimated resolution time</span>
              <p>{top.estimated_resolution_time}</p>
            </div>

            {!top.user_fixable && (
              <div className="action-block escalation">
                <span className="field-label">
                  Escalation path if unresolved
                </span>
                <p>{top.escalation_target.replaceAll("_", " ")}</p>
              </div>
            )}
          </div>

          {result.explanation && (
            <div className="explanation-panel">
              <span className="field-label">In plain terms</span>
              <p>{result.explanation}</p>
            </div>
          )}
        </>
      )}

      <div className="report-actions">
        <button className="ghost-button" onClick={handleCopy}>
          {copied ? "Copied" : "Copy report"}
        </button>

        <button className="ghost-button" onClick={handleDownload}>
          Download .txt
        </button>
      </div>

      <button className="submit-button secondary" onClick={onReset}>
        Diagnose another
      </button>
    </div>
  );
}