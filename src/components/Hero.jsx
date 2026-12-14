import { PlantScene } from "./ProductArt.jsx";

function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 420 360" role="img" aria-label="A collection of potted plants">
      <circle cx="210" cy="180" r="170" fill="#E4EDDA" />
      <circle cx="210" cy="180" r="120" fill="#F7F3EA" opacity="0.7" />
      <g transform="translate(-14 96) scale(0.9)"><PlantScene art="snake" pot="#F1ECE2" /></g>
      <g transform="translate(86 34) scale(1.25)"><PlantScene art="monstera" pot="#C4704A" /></g>
      <g transform="translate(246 112) scale(0.85)"><PlantScene art="palm" pot="#3B3F4A" /></g>
      <ellipse cx="210" cy="276" rx="170" ry="8" fill="#1E3A2F" opacity="0.1" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">Fresh from our nursery</span>
          <h1>
            Bring something <em>alive</em> into your home.
          </h1>
          <p>
            Healthy plants, handcrafted pots and organic nutrition, chosen by gardeners and delivered
            with care. Everything your green space needs, in one place.
          </p>
          <div className="hero-actions">
            <a href="#shop" className="btn btn-primary btn-lg">Shop the collection</a>
            <a href="#care" className="btn btn-outline btn-lg">Plant care tips</a>
          </div>
          <ul className="hero-stats">
            <li><strong>4.8★</strong><span>Average rating</span></li>
            <li><strong>10k+</strong><span>Happy plant parents</span></li>
            <li><strong>7 days</strong><span>Replacement promise</span></li>
          </ul>
        </div>
        <div className="hero-visual">
          <HeroArt />
        </div>
      </div>
    </section>
  );
}
