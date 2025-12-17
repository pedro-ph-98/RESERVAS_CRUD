import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Componentes
import Navbar from "./components/Navbar";
import Footer from "./components/Footer"; 

// Páginas
import Home from "./pages/Home";
import Customers from "./pages/Customers";
import Tables from "./pages/Tables";
import Reservations from "./pages/Reservations";

function App() {
  return (
    <Router>
      <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* Navbar no topo */}
        <Navbar />

        {/* Conteúdo Principal */}
        <div style={{ flex: "1" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/tables" element={<Tables />} />
            <Route path="/reservations" element={<Reservations />} />
          </Routes>
        </div>

        {/* Footer no final */}
        <Footer /> {/**/}
      </div>
    </Router>
  );
}

export default App;