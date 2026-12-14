import ProductArt from "./ProductArt.jsx";
import { useCart } from "../context/CartContext.jsx";
import { discountPercent, formatPrice } from "../utils.js";

export default function ProductCard({ product, onView, onAdded }) {
  const { addItem } = useCart();
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock < 1;

  return (
    <article className="card">
      <button className="card-media" onClick={() => onView(product)} aria-label={`View ${product.name}`}>
        <ProductArt product={product} />
        {product.tag && <span className="card-tag">{product.tag}</span>}
        {off > 0 && <span className="card-off">{off}% off</span>}
      </button>
      <div className="card-body">
        <p className="card-cat">{product.category}</p>
        <h3 className="card-title">
          <button onClick={() => onView(product)}>{product.name}</button>
        </h3>
        <p className="card-rating" aria-label={`Rated ${product.rating} out of 5`}>
          ★ {product.rating.toFixed(1)}
        </p>
        <div className="card-foot">
          <div className="price">
            <strong>{formatPrice(product.price)}</strong>
            {product.mrp > product.price && <s>{formatPrice(product.mrp)}</s>}
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={soldOut}
            onClick={() => {
              addItem(product);
              onAdded(product);
            }}
          >
            {soldOut ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
