export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div>
          <p className="logo logo-light"><span aria-hidden="true">🌿</span> Leafy Lane</p>
          <p className="footer-text">Plants, pots and garden essentials, grown and chosen with love.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <a href="#shop">Plants</a>
          <a href="#shop">Pots</a>
          <a href="#shop">Manure &amp; Soil</a>
          <a href="#shop">Accessories</a>
        </div>
        <div>
          <h4>Help</h4>
          <a href="#care">Care guide</a>
          <a href="#why">Delivery &amp; returns</a>
          <a href="#contact">Contact us</a>
        </div>
        <div>
          <h4>Contact</h4>
          <p>hello@leafylane.example</p>
          <p>+91 98765 43210</p>
          <p>Chennai, Tamil Nadu</p>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Leafy Lane. All rights reserved.</div>
    </footer>
  );
}
