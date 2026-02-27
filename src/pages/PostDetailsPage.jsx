import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { addComment, fetchComments, fetchPostById, getVoteSummary, votePost } from "../lib/api";

export default function PostDetailsPage({ user }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [votes, setVotes] = useState({ up: 0, down: 0, score: 0 });
  const [commentText, setCommentText] = useState("");

  async function load() {
    const [postData, commentData, voteData] = await Promise.all([fetchPostById(id), fetchComments(id), getVoteSummary(id)]);
    setPost(postData);
    setComments(commentData);
    setVotes(voteData);
  }

  useEffect(() => {
    load();
  }, [id]);

  async function onVote(type) {
    try {
      await votePost(id, type);
      await load();
    } catch (e) {
      alert(e.message);
    }
  }

  async function onCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addComment(id, commentText.trim());
      setCommentText("");
      await load();
    } catch (e) {
      alert(e.message);
    }
  }

  if (!post) return <p>Loading...</p>;

  return (
    <section>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>{post.title}</h2>
        <p>{post.description}</p>
        <p className="meta">{post.address}</p>
        <p className="meta">{post.state} / {post.district} / {post.city}</p>
        <div className="row" style={{ marginTop: "0.7rem" }}>
          <button className="btn" onClick={() => onVote("up")} disabled={!user}>Thumbs Up ({votes.up})</button>
          <button className="btn" onClick={() => onVote("down")} disabled={!user}>Thumbs Down ({votes.down})</button>
          <strong>Score: {votes.score}</strong>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Comments</h3>
        <form onSubmit={onCommentSubmit} className="row" style={{ marginBottom: "0.8rem" }}>
          <input
            style={{ flex: 1, minWidth: "240px", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "0.6rem 0.7rem" }}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={user ? "Add comment" : "Sign in to comment"}
            disabled={!user}
          />
          <button className="btn btn-primary" disabled={!user}>Post</button>
        </form>

        <div className="grid">
          {comments.map((c) => (
            <article className="card" key={c.id}>
              <div className="card-body">{c.content}</div>
            </article>
          ))}
          {!comments.length ? <p className="meta">No comments yet.</p> : null}
        </div>
      </div>
    </section>
  );
}
