import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice, request } from "../utils.js";

const empty = { name: "", email: "", phone: "", address: "", city: "", pincode: "" };

export default function Checkout({ onClose }) {
  const { items, subtotal, shipping, total, clear } = useCart();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [order, setOrder] = useState(null);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    if (!/^[0-9]{10}$/.test(form.phone)) er.phone = "Enter a 10 digit phone number";
    if (!form.address.trim()) er.address = "Enter your address";
    if (!form.city.trim()) er.city = "Enter your city";
    if (!/^[0-9]{6}$/.test(form.pincode)) er.pincode = "Enter a 6 digit pincode";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError("");
    try {
      const created = await request("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: form,
          items: items.map((i) => ({ productId: i._id, qty: i.qty })),
        }),
      });
      setOrder(created);
      clear();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className={props.wide ? "wide" : ""}>
      {label}
      <input name={name} value={form[name]} onChange={handleChange} {...props.input} />
      {errors[name] && <span className="error">{errors[name]}</span>}
    </label>
  );

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Checkout" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">×</button>

        {order ? (
          <div className="success">
            <div className="success-icon">✓</div>
            <h2>Thank you, {order.customer.name.split(" ")[0]}!</h2>
            <p>Your order has been placed. We'll pack it with care and send updates to {order.customer.email}.</p>
            <p className="order-id">Order ID: <strong>{order._id}</strong></p>
            <p>Total to pay on delivery: <strong>{formatPrice(order.total)}</strong></p>
            <button className="btn btn-primary btn-lg" onClick={onClose}>Continue shopping</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2>Checkout</h2>
            <div className="checkout-grid">
              {field("name", "Full name", { input: { autoComplete: "name" } })}
              {field("email", "Email", { input: { type: "email", autoComplete: "email" } })}
              {field("phone", "Phone", { input: { inputMode: "numeric", maxLength: 10, autoComplete: "tel" } })}
              {field("pincode", "Pincode", { input: { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" } })}
              {field("address", "Delivery address", { wide: true, input: { autoComplete: "street-address" } })}
              {field("city", "City", { input: { autoComplete: "address-level2" } })}
            </div>

            <div className="pay-box">
              <strong>Payment: Cash on Delivery</strong>
              <span>Pay when your order arrives.</span>
            </div>

            <div className="summary">
              <div className="sum-row"><span>Items ({items.reduce((n, i) => n + i.qty, 0)})</span><span>{formatPrice(subtotal)}</span></div>
              <div className="sum-row"><span>Delivery</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
              <div className="sum-row sum-total"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>

            {serverError && <p className="error error-block" role="alert">{serverError}</p>}

            <button className="btn btn-primary btn-lg btn-block" disabled={submitting || items.length === 0}>
              {submitting ? "Placing order…" : `Place order · ${formatPrice(total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
