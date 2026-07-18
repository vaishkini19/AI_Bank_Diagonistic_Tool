export default function StaffView({ result }) {
  if (!result.matched) {
    return (
      <>
        <p>No signature matched. Log this symptom set as a knowledge base gap.</p>
        <pre>{JSON.stringify(result.submitted_symptoms, null, 2)}</pre>
      </>
    );
  }

  const { top, other_candidates, submitted_symptoms } = result;
  const allCandidates = [top, ...(other_candidates || [])];

  return (
    <>
      <h2>Signature</h2>
      <p>
        {top.id} / {top.category_label}
      </p>

      <h3>Evidence weights — matched</h3>
      {top.evidence_matched.length === 0 && <p>None.</p>}

      <ul>
        {top.evidence_matched.map((item) => (
          <li key={item.label}>
            {item.label} ({item.weight.toFixed(2)})
          </li>
        ))}
      </ul>

      {top.evidence_contradicted.length > 0 && (
        <>
          <h3>Evidence weights — contradicted</h3>
          <ul>
            {top.evidence_contradicted.map((item) => (
              <li key={item.label}>
                {item.label} ({item.weight.toFixed(2)})
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>All candidates considered</h3>
      <div className="staff-table-wrapper">
        <table className="staff-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cause</th>
            <th>Category</th>
            <th>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {allCandidates.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.cause}</td>
              <td>{c.category_label}</td>
              <td>{c.confidence_pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <h3>Submitted symptoms (raw)</h3>
      <pre>{JSON.stringify(submitted_symptoms, null, 2)}</pre>
    </>
  );
}