import { useState } from "react";

const initialState = {
  error_text: "",
  network_type: "cellular",
  sim_status: "active",
  other_sms_working: "yes",
  retry_count: "1",
  card_status: "unsure",
  app_version_outdated: "unsure",
  sim_slot: "unsure",
  registered_number_match: "unsure",
  card_replaced_recently: "false",
};

function buildPayload(form) {
  const payload = {
    error_text: form.error_text.trim() || undefined,
    network_type: form.network_type,
    sim_status: form.sim_status,
    other_sms_working: form.other_sms_working === "yes",
    retry_count: Number(form.retry_count) || 0,
    card_replaced_recently: form.card_replaced_recently === "yes",
  };

  if (form.card_status !== "unsure") {
    payload.card_status = form.card_status === "yes" ? "active" : "inactive";
  }
  if (form.app_version_outdated !== "unsure") {
    payload.app_version_outdated = form.app_version_outdated === "yes";
  }
  if (form.sim_slot !== "unsure") {
    payload.sim_slot = form.sim_slot;
  }
  if (form.registered_number_match !== "unsure") {
    payload.registered_number_match = form.registered_number_match === "yes";
  }

  return payload;
}

export default function SymptomForm({ onSubmit, isLoading, loadingLabel }) {
  const [form, setForm] = useState(initialState);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(buildPayload(form));
  }

  return (
    <form className="symptom-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <span className="eyebrow">Intake</span>
        <h1>What's going wrong?</h1>
        <p className="lede">
          Answer what you can. Anything left unanswered is treated as unknown, not as a negative signal.
        </p>
      </div>

      <label className="field">
        <span className="field-label">Error message</span>
        <input
          type="text"
          placeholder='e.g. "SMS Sending Failed"'
          value={form.error_text}
          onChange={(e) => update("error_text", e.target.value)}
        />
      </label>

      <div className="field-grid">
        <label className="field">
          <span className="field-label">Connection right now</span>
          <select value={form.network_type} onChange={(e) => update("network_type", e.target.value)}>
            <option value="cellular">Cellular data</option>
            <option value="wifi">WiFi</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">SIM status</span>
          <select value={form.sim_status} onChange={(e) => update("sim_status", e.target.value)}>
            <option value="active">Active</option>
            <option value="not_registered">Not registered</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">SMS works outside the app?</span>
          <select value={form.other_sms_working} onChange={(e) => update("other_sms_working", e.target.value)}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">Registration attempts</span>
          <input
            type="number"
            min="0"
            value={form.retry_count}
            onChange={(e) => update("retry_count", e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field-label">Debit/credit card active?</span>
          <select value={form.card_status} onChange={(e) => update("card_status", e.target.value)}>
            <option value="unsure">Not sure</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">App up to date?</span>
          <select
            value={form.app_version_outdated}
            onChange={(e) => update("app_version_outdated", e.target.value)}
          >
            <option value="unsure">Not sure</option>
            <option value="yes">No, it's outdated</option>
            <option value="no">Yes, up to date</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">SIM slot</span>
          <select value={form.sim_slot} onChange={(e) => update("sim_slot", e.target.value)}>
            <option value="unsure">Not sure</option>
            <option value="slot_1">Slot 1</option>
            <option value="slot_2">Slot 2</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">Account number matches this SIM?</span>
          <select
            value={form.registered_number_match}
            onChange={(e) => update("registered_number_match", e.target.value)}
          >
            <option value="unsure">Not sure</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">Card replaced recently?</span>
          <select
            value={form.card_replaced_recently?"yes":"no"}
            onChange={(e) => update("card_replaced_recently", e.target.value==="yes")}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
      </div>

      <button type="submit" className="submit-button" disabled={isLoading}>
        {isLoading ? loadingLabel : "Run diagnosis"}
      </button>
    </form>
  );
}