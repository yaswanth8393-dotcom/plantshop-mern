import ProductArt from "./ProductArt.jsx";
import { useCart } from "../context/CartContext.jsx";
import { FREE_SHIPPING_ABOVE, formatPrice } from "../utils.js";

export default function CartDrawer({ onClose, onCheckout }) {
  const { items, subtotal, shipping, total, setQty, removeItem } = useCart();
  const remaining = FREE_SHIPPING_ABOVE - subtotal;

  return (
    <div className="overlay overlay-right" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2>Your cart</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close cart">×</button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty.</p>
            <button className="btn btn-primary" onClick={onClose}>Start shopping</button>
          </div>
        ) : (
          <>
            <div className="ship-note">
              {remaining > 0
                ? <>Add <strong>{formatPrice(remaining)}</strong> more for free delivery</>
                : <>🎉 You've unlocked free delivery</>}
              <div className="ship-bar"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_ABOVE) * 100)}%` }} /></div>
            </div>

            <ul className="cart-list">
              {items.map((i) => (
                <li key={i._id} className="cart-item">
                  <div className="cart-thumb"><ProductArt product={i} /></div>
                  <div className="cart-info">
                    <h3>{i.name}</h3>
                    <p>{formatPrice(i.price)}</p>
                    <div className="qty qty-sm">
                      <button onClick={() => setQty(i._id, i.qty - 1)} aria-label="Decrease">−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i._id, i.qty + 1)} aria-label="Increase">+</button>
                    </div>
                  </div>
                  <div className="cart-side">
                    <strong>{formatPrice(i.price * i.qty)}</strong>
                    <button className="link-btn" onClick={() => removeItem(i._id)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="drawer-foot">
              <div className="sum-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="sum-row"><span>Delivery</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
              <div className="sum-row sum-total"><span>Total</span><span>{formatPrice(total)}</span></div>
              <button className="btn btn-primary btn-lg btn-block" onClick={onCheckout}>Checkout</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
