import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css"; // Importando o CSS

function Navbar() {
  const location = useLocation(); // Hook para saber em qual página estamos

  // Função auxiliar para definir classe ativa
  const getLinkClass = (path) => {
    return location.pathname === path ? "nav-link active" : "nav-link";
  };

  return (
    <nav className="navbar">
      <Link to="/" className={getLinkClass("/")}>Início</Link>
      <Link to="/customers" className={getLinkClass("/customers")}>Clientes</Link>
      <Link to="/tables" className={getLinkClass("/tables")}>Mesas</Link>
      <Link to="/reservations" className={getLinkClass("/reservations")}>Reservas ★</Link>
    </nav>
  );
}

export default Navbar;