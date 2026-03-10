import { Link } from "react-router-dom";

export default function PostCard({ post }) {
  const isFree = post.type === "FREE_FOOD";

  return (
    <article className="card">
      {post.image_url ? (
        <img className="card-media" src={post.image_url} alt={post.title} />
      ) : (
        <div className="card-media" />
      )}
      <div className="card-body">
        <h3 style={{ margin: "0 0 0.35rem" }}>{post.title}</h3>
        <p className="meta">{post.address}</p>
        <p className="meta">{post.city}, {post.district}</p>

        <div className="badges">
          <span className={`badge ${isFree ? "badge-free" : "badge-cheap"}`}>{isFree ? "FREE" : "CHEAP"}</span>
          <span className="badge" style={{ borderColor: "#d1d5db" }}>Status: {post.status}</span>
        </div>

        <div className="row" style={{ justifyContent: "space-between", marginTop: "0.6rem" }}>
          <small className="meta">Posted: {new Date(post.created_at).toLocaleDateString()}</small>
          <Link className="btn btn-outline" to={`/posts/${post.id}`}>View</Link>
        </div>
      </div>
    </article>
  );
}
