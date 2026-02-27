import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchPosts } from "../lib/api";
import PostCard from "../components/PostCard";

export default function HomePage() {
  const [freePosts, setFreePosts] = useState([]);
  const [cheapPosts, setCheapPosts] = useState([]);

  useEffect(() => {
    Promise.all([fetchPosts({ type: "FREE_FOOD" }), fetchPosts({ type: "CHEAP_FOOD" })])
      .then(([free, cheap]) => {
        setFreePosts(free);
        setCheapPosts(cheap);
      })
      .catch(() => {
        setFreePosts([]);
        setCheapPosts([]);
      });
  }, []);

  const latest = useMemo(() => {
    return [...freePosts, ...cheapPosts]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 6);
  }, [freePosts, cheapPosts]);

  return (
    <section>
      <div className="hero">
        <h1>Find Free and Cheap Food Near You</h1>
        <p>
          Helping people find daily meals through community support. Browse trusted food posts and help others with your feedback.
        </p>
      </div>

      <div className="stats">
        <article className="stat stat-green">
          <strong>{freePosts.length}</strong>
          <span>Free Food Locations</span>
        </article>
        <article className="stat stat-blue">
          <strong>{cheapPosts.length}</strong>
          <span>Cheap Food Places</span>
        </article>
        <article className="stat stat-violet">
          <strong>{freePosts.length + cheapPosts.length}</strong>
          <span>Total Active Locations</span>
        </article>
      </div>

      <div className="row" style={{ marginBottom: "0.8rem" }}>
        <Link to="/free-food" className="btn btn-primary">Browse Free Food</Link>
        <Link to="/cheap-food" className="btn">Browse Cheap Food</Link>
      </div>

      <div className="page-head">
        <h2>Latest Posts</h2>
      </div>

      <div className="grid">
        {latest.map((post) => <PostCard key={post.id} post={post} />)}
      </div>
    </section>
  );
}
