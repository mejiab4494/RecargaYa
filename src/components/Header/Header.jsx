import { useState } from "react";            // was missing
import { Link } from "react-router-dom";
import "./Header.css";

export default function Header() {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header>
      <Link to="/landing" onClick={close}>
        <img src="/img/recargaYa.png" alt="Recarga Logo" />
      </Link>

      <button
        className="menuToggle"
        onClick={() => setOpen(!open)}
        aria-label="Abrir menú"
        aria-expanded={open}
      >
        {open ? "✕" : "☰"}
      </button>

      <nav className={open ? "navOpen" : ""}>
        <ul>
          <li><Link to="/landing" onClick={close}>Home</Link></li>
          <li><Link to="/recargas" onClick={close}>Recargas</Link></li>
          <li><Link to="/tarjetaDeRegalo" onClick={close}>Tarjeta de Regalo</Link></li>
          <li><Link to="/serviciosPublicos" onClick={close}>Servicios Públicos</Link></li>
        </ul>
      </nav>
    </header>
  );
}