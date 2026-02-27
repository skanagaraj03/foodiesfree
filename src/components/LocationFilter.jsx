export default function LocationFilter({ value, onChange, states = [], districts = [], cities = [] }) {
  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>Filter Locations</h3>
      <div className="filters">
        <input
          placeholder="Search by title, city, description"
          value={value.search || ""}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />

        <select value={value.state || ""} onChange={(e) => onChange({ ...value, state: e.target.value, district: "", city: "" })}>
          <option value="">All States</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select value={value.district || ""} onChange={(e) => onChange({ ...value, district: e.target.value, city: "" })}>
          <option value="">All Districts</option>
          {districts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <select value={value.city || ""} onChange={(e) => onChange({ ...value, city: e.target.value })}>
          <option value="">All Cities</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    </div>
  );
}
