import { Link } from "react-router-dom";
import { Float } from "./Motion.jsx";

function Footer() {
  return (
    <footer className="site-footer">
      <Float amount={8} className="footer-emoji">🍦</Float>
      <h2>ScoopVerse</h2>
      <p>A little scoop of happiness in every bite!</p>

      <nav className="footer-links" aria-label="Footer">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/scooplab">ScoopLab</Link>
        <Link to="/mysteryscoop">MysteryScoop</Link>
        <Link to="/discover">Ice Cream World</Link>
        <Link to="/cart">Cart</Link>
      </nav>

      <hr />
      <small>© 2026 ScoopVerse. All rights reserved.</small>
    </footer>
  );
}

export default Footer;
