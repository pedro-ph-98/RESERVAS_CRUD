import React from "react";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear(); 

  return (
    <footer className="footer">
      <p>
        &copy; {currentYear} Sistema de Restaurante. Todos os direitos reservados.
      </p>
      <p>
        Desenvolvido com ☕ e React por <strong>Pedro Henrique</strong>
      </p>
    </footer>
  );
}

export default Footer;