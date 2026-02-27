import { Link, NavLink } from "react-router-dom";

function navClass({ isActive }) {
  return isActive ? "active" : "";
}

export default function Layout({ user, onSignOut, children }) {
  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <div className="brand-icon">FF</div>
            <div>
              <h1 className="brand-name">Foodiesfree</h1>
              <p className="brand-sub">Find Free and Cheap Food Near You</p>
            </div>
          </Link>

          <nav className="navlinks">
            <NavLink to="/" end className={navClass}>Home</NavLink>
            <NavLink to="/free-food" className={navClass}>Free Food</NavLink>
            <NavLink to="/cheap-food" className={navClass}>Cheap Food</NavLink>
          </nav>

          <div className="header-actions">
            <Link to="/new-post" className="btn btn-primary">+ Add Location</Link>
            <Link to="/admin" className="btn btn-outline">Admin</Link>
            {user ? (
              <button className="btn" onClick={onSignOut}>Sign out</button>
            ) : (
              <Link to="/signin" className="btn">Sign in</Link>
            )}
          </div>
        </div>
      </header>

      <main className="container">{children}</main>
    </div>
  );
}
