import { useState } from "react";
import ProductArt from "./ProductArt.jsx";
import { useCart } from "../context/CartContext.jsx";
import { discountPercent, formatPrice } from "../utils.js";

export default function ProductModal({ product, onClose, onAdded }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const off = discountPercent(product.price, product.mrp);
  const max = Math.min(product.stock, 10);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-label={product.name} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">×</button>
        <div className="detail">
          <div className="detail-media">
            <ProductArt product={product} />
          </div>
          <div className="detail-info">
            <p className="card-cat">{product.category}</p>
            <h2>{product.name}</h2>
            <p className="card-rating">★ {product.rating.toFixed(1)}</p>
            <div className="price price-lg">
              <strong>{formatPrice(product.price)}</strong>
              {product.mrp > product.price && <s>{formatPrice(product.mrp)}</s>}
              {off > 0 && <span className="off-pill">{off}% off</span>}
            </div>
            <p className="detail-desc">{product.description}</p>
            {product.care && (
              <div className="care-box">
                <strong>Care &amp; usage</strong>
                <p>{product.care}</p>
              </div>
            )}
            <p className={product.stock < 6 ? "stock low" : "stock"}>
              {product.stock < 1 ? "Out of stock" : product.stock < 6 ? `Only ${product.stock} left` : "In stock"}
            </p>
            {product.stock > 0 && (
              <div className="detail-actions">
                <div className="qty">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="Increase">+</button>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => {
                    addItem(product, qty);
                    onAdded(product);
                    onClose();
                  }}
                >
                  Add to cart · {formatPrice(product.price * qty)}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
