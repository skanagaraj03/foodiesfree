import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import LocationFilter from "../components/LocationFilter";
import PostCard from "../components/PostCard";
import { fetchPosts } from "../lib/api";

export default function FeedPage({ type }) {
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ state: "", district: "", city: "", search: "" });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPosts({ type })
      .then((rows) => {
        if (active) setAllPosts(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type]);

  const states = useMemo(() => [...new Set(allPosts.map((p) => p.state))].filter(Boolean), [allPosts]);
  const districts = useMemo(() => {
    const list = allPosts.filter((p) => !filters.state || p.state === filters.state).map((p) => p.district);
    return [...new Set(list)].filter(Boolean);
  }, [allPosts, filters.state]);
  const cities = useMemo(() => {
    const list = allPosts
      .filter((p) => (!filters.state || p.state === filters.state) && (!filters.district || p.district === filters.district))
      .map((p) => p.city);
    return [...new Set(list)].filter(Boolean);
  }, [allPosts, filters.state, filters.district]);

  const filteredPosts = useMemo(() => {
    const q = (filters.search || "").toLowerCase();
    return allPosts.filter((post) => {
      if (filters.state && post.state !== filters.state) return false;
      if (filters.district && post.district !== filters.district) return false;
      if (filters.city && post.city !== filters.city) return false;
      if (q) {
        const text = `${post.title} ${post.description} ${post.city}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allPosts, filters]);

  const center = useMemo(() => {
    const withCoords = filteredPosts.filter((p) => p.lat && p.lng);
    if (!withCoords.length) return [13.0827, 80.2707];
    return [withCoords[0].lat, withCoords[0].lng];
  }, [filteredPosts]);

  return (
    <section>
      <div className="page-head">
        <h2>{type === "FREE_FOOD" ? "Free Food Locations" : "Cheap Food Places"}</h2>
        <p>
          {type === "FREE_FOOD"
            ? "Find free meals and food distribution centers in your area"
            : "Find affordable meals and budget-friendly food places"}
        </p>
      </div>

      <LocationFilter value={filters} onChange={setFilters} states={states} districts={districts} cities={cities} />

      {loading ? <p>Loading posts...</p> : null}
      {!loading ? <p className="count-text">Showing {filteredPosts.length} location(s)</p> : null}

      <div className="grid">
        {filteredPosts.map((post) => <PostCard key={post.id} post={post} />)}
      </div>

      <div className="map-wrap">
        <MapContainer center={center} zoom={12} style={{ height: 360, width: "100%" }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {filteredPosts.filter((p) => p.lat && p.lng).map((p) => (
            <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={9} pathOptions={{ color: "#16a34a" }}>
              <Popup>
                <strong>{p.title}</strong>
                <br />
                {p.address}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
