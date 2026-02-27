import { useEffect, useState } from "react";
import { fetchPostContactsMap, fetchPosts, isAdmin, updatePostStatus } from "../lib/api";

export default function AdminPage() {
  const [allowed, setAllowed] = useState(false);
  const [items, setItems] = useState([]);
  const [contactMap, setContactMap] = useState({});

  async function load() {
    const admin = await isAdmin();
    setAllowed(admin);
    if (!admin) return;

    const [free, cheap] = await Promise.all([
      fetchPosts({ type: "FREE_FOOD", includePending: true }),
      fetchPosts({ type: "CHEAP_FOOD", includePending: true })
    ]);

    const merged = [...free, ...cheap].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    setItems(merged);
    setContactMap(await fetchPostContactsMap(merged.map((x) => x.id)));
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    await updatePostStatus(id, status);
    await load();
  }

  if (!allowed) return <p>Admin access only.</p>;

  return (
    <section>
      <div className="page-head">
        <h2>Admin Panel</h2>
        <p>Approve or reject newly submitted posts.</p>
      </div>

      <div className="grid">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <div className="card-body">
              <h3 style={{ marginTop: 0 }}>{item.title}</h3>
              <p className="meta">{item.type} | {item.state} / {item.city}</p>
              <p className="meta">Status: {item.status}</p>
              <p className="meta">Poster Mobile: {contactMap[item.id] || "Not provided"}</p>
              <div className="row" style={{ marginTop: "0.6rem" }}>
                <button className="btn btn-primary" onClick={() => setStatus(item.id, "approved")}>Approve</button>
                <button className="btn" onClick={() => setStatus(item.id, "rejected")}>Reject</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
