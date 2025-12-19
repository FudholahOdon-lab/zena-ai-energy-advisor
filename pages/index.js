import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    businessType: "",
    monthlyBill: "",
    operatingHours: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);

    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "Arial" }}>
      <h1>ZENA</h1>
      <p>AI Energy Advisor for Sustainable MSMEs</p>

      <label>Business Type</label>
      <select name="businessType" onChange={handleChange}>
        <option value="">Select</option>
        <option>Laundry</option>
        <option>Café / Restaurant</option>
        <option>Retail Store</option>
        <option>Workshop</option>
        <option>Office</option>
      </select>

      <br /><br />

      <label>Monthly Electricity Bill (USD)</label>
      <input
        type="number"
        name="monthlyBill"
        placeholder="e.g. 300"
        onChange={handleChange}
      />

      <br /><br />

      <label>Operating Hours per Day</label>
      <select name="operatingHours" onChange={handleChange}>
        <option value="">Select</option>
        <option>6–8 hours</option>
        <option>8–10 hours</option>
        <option>10–12 hours</option>
      </select>

      <br /><br />

      <label>Location</label>
      <input
        name="location"
        placeholder="City / Country"
        onChange={handleChange}
      />

      <br /><br />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "ZENA is analyzing..." : "Analyze My Solar Potential"}
      </button>

      {result && (
        <div style={{ marginTop: 30, padding: 20, border: "1px solid #ddd" }}>
          <h3>Your Solar Energy Snapshot</h3>
          <p><b>Recommended Capacity:</b> {result.kWp} kWp</p>
          <p><b>Estimated Monthly Savings:</b> ${result.savings}</p>
          <p><b>Estimated Payback Period:</b> {result.payback} years</p>

          <hr />

          <h4>ZENA’s Explanation</h4>
          <p>{result.explanation}</p>

          <hr />

          <small>
            *Estimates based on average solar production and standard assumptions.
          </small>
        </div>
      )}
    </main>
  );
}
