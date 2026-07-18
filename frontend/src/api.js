const API_BASE = "http://localhost:8000";

export async function diagnose(symptoms) {
  const response = await fetch(`${API_BASE}/diagnose`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(symptoms),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Diagnosis request failed (${response.status}).${detail || "Is the API running on localhost:8000?"}`
    );
  }

  return response.json();
}