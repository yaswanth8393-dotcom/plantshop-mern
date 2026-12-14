import { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import ProductCard from "./components/ProductCard.jsx";
import ProductModal from "./components/ProductModal.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Checkout from "./components/Checkout.jsx";
import Footer from "./components/Footer.jsx";
import { FREE_SHIPPING_ABOVE, formatPrice, request } from "./utils.js";
import "./App.css";

const CATEGORIES = ["All", "Plants", "Pots", "Manure & Soil", "Accessories"];

const FEATURES = [
  { icon: "🚚", title: "Safe doorstep delivery", text: `Careful packaging. Free delivery above ${formatPrice(FREE_SHIPPING_ABOVE)}.` },
  { icon: "🌱", title: "Healthy, nursery-grown", text: "Every plant is checked by our growers before it ships." },
  { icon: "↩️", title: "7-day replacement", text: "Plant arrived damaged? We'll replace it, no questions asked." },
  { icon: "🌿", title: "Organic nutrition", text: "Natural manure and soil mixes that your plants love." },
];

const TIPS = [
  { title: "Water smart", text: "Push a finger 2 inches into the soil. If it feels dry, water deeply. If damp, wait." },
  { title: "Find the light", text: "Most indoor plants like bright, indirect light. Direct afternoon sun can scorch leaves." },
  { title: "Feed monthly", text: "A spoonful of vermicompost or a balanced fertilizer each month keeps leaves lush." },
  { title: "Pick the right pot", text: "Always choose a pot with a drainage hole and go one size up when repotting." },
];

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [viewing, setViewing] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    request("/api/products")
      .then(setProducts)
      .catch(() => setError("We couldn't load the products. Please check that the backend is running."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setViewing(null);
      setCartOpen(false);
      setCheckoutOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const visible = useMemo(() => {
    let list = products.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        p.name.toLowerCase().includes(query.trim().toLowerCase())
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, query, sort]);

  const handleAdded = (p) => setToast(`${p.name} added to cart`);

  return (
    <>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <main>
        <Hero />

        <section className="strip">
          <div className="container strip-inner">
            <span>Free delivery above {formatPrice(FREE_SHIPPING_ABOVE)}</span>
            <span>Cash on delivery available</span>
            <span>7-day replacement</span>
          </div>
        </section>

        <section className="section" id="shop">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">The collection</span>
              <h2>Everything your garden needs</h2>
            </div>

            <div className="toolbar">
              <div className="chips" role="tablist" aria-label="Categories">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={category === c}
                    className={category === c ? "chip active" : "chip"}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="tools">
                <input
                  type="search"
                  className="input"
                  placeholder="Search products"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search products"
                />
                <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="rating">Top rated</option>
                </select>
              </div>
            </div>

            {error && <p className="notice notice-error">{error}</p>}
            {loading && <p className="notice">Loading the collection…</p>}
            {!loading && !error && visible.length === 0 && (
              <p className="notice">Nothing matches your search. Try a different word or category.</p>
            )}

            <div className="grid">
              {visible.map((p) => (
                <ProductCard key={p._id} product={p} onView={setViewing} onAdded={handleAdded} />
              ))}
            </div>
          </div>
        </section>

        <section className="section section-tint" id="why">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Why Leafy Lane</span>
              <h2>Grown with care, delivered with love</h2>
            </div>
            <div className="features">
              {FEATURES.map((f) => (
                <div className="feature" key={f.title}>
                  <span className="feature-icon" aria-hidden="true">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="care">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Plant care</span>
              <h2>Simple tips for happy plants</h2>
            </div>
            <div className="tips">
              {TIPS.map((t, i) => (
                <div className="tip" key={t.title}>
                  <span className="tip-num">0{i + 1}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="container cta-inner">
            <h2>Ready to grow your own green space?</h2>
            <a href="#shop" className="btn btn-light btn-lg">Browse plants</a>
          </div>
        </section>
      </main>
      <Footer />

      {viewing && <ProductModal product={viewing} onClose={() => setViewing(null)} onAdded={handleAdded} />}
      {cartOpen && (
        <CartDrawer
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />
      )}
      {checkoutOpen && <Checkout onClose={() => setCheckoutOpen(false)} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
