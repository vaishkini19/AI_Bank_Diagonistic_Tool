export function resultToText(result, mode = "customer") {
  if (!result.matched) {
    return "No known failure signature matched the reported symptoms.";
  }

  const {
    top,
    other_candidates,
    evidence_ruled_out,
    explanation,
    submitted_symptoms,
  } = result;
  const lines = [
    "REGISTRATION DIAGNOSIS REPORT",
    "=".repeat(40),
    "",
    `Diagnosis: ${top.cause}`,
    `Confidence: ${top.confidence_pct}%`,
    `User fixable: ${top.user_fixable ? "Yes" : "No"}`,
    "",
    "Evidence matched:",
    ...(top.evidence_matched.length
      ? top.evidence_matched.map((item) =>
          mode === "staff"
            ? ` + ${item.label} (weight ${item.weight.toFixed(2)})`
            : ` + ${item.label}`
        )
      : [" (none)"]),
    "",
    "Evidence ruled out:",
    ...(evidence_ruled_out.length
      ? evidence_ruled_out.map((l) => ` - ${l}`)
      : [" (none)"]),
    "",
    `Recommended action: ${top.recommended_action}`,
    `Estimated resolution time: ${top.estimated_resolution_time}`,
  ];

  if (!top.user_fixable) {
    lines.push(
      `Escalation path: ${top.escalation_target.replaceAll("_", " ")}`
    );
  }

  if (other_candidates?.length) {
    lines.push("", "Other candidates considered:");
    other_candidates.forEach((c) =>
      lines.push(` - ${c.cause} (${c.confidence_pct}%)`)
    );
  }

  if (explanation) {
    lines.push("", "Explanation:", explanation);
  }

  if (mode === "staff") {
    lines.push(
      "",
      `Signature ID: ${top.id}`,
      `Category: ${top.category_label}`,
      "",
      "Submitted symptoms (raw):",
      JSON.stringify(submitted_symptoms, null, 2)
    );
  }

  return lines.join("\n");
}

export function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}