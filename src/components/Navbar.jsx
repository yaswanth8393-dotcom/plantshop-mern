import { useCart } from "../context/CartContext.jsx";

export default function Navbar({ onCartOpen }) {
  const { count } = useCart();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="logo">
          <span className="logo-mark" aria-hidden="true">🌿</span> Leafy Lane
        </a>
        <nav className="nav-links" aria-label="Main">
          <a href="#shop">Shop</a>
          <a href="#why">Why us</a>
          <a href="#care">Care tips</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="cart-btn" onClick={onCartOpen} aria-label={`Open cart, ${count} items`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 7h12l-1 12H7L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          <span>Cart</span>
          {count > 0 && <span className="badge">{count}</span>}
        </button>
      </div>
    </header>
  );
}
