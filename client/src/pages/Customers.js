import React, { useState, useEffect } from "react";
import axios from "axios";
import Modal from "../components/Modal";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  
  const [editId, setEditId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: "", message: "", type: "alert", action: null });

  useEffect(() => {
    fetchCustomers();
  }, []);

const fetchCustomers = async () => {
    try {
      console.log("Buscando clientes..."); 
      const response = await axios.get("http://localhost:3001/customers");
      console.log("Clientes encontrados:", response.data); 
      setCustomers(response.data);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
    }
  };

  const handleNameChange = (e) => {
    const input = e.target.value;
    if (/^[a-zA-Z\u00C0-\u00FF\s]*$/.test(input)) setName(input);
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
    value = value.replace(/(\d)(\d{4})$/, "$1-$2");
    setPhone(value);
  };

  const handleEdit = (customer) => {
    setEditId(customer.id);
    setName(customer.name);
    setPhone(customer.phone);
    setEmail(customer.email || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setName("");
    setPhone("");
    setEmail("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      showAlert("Atenção", "Telefone inválido.");
      return;
    }

    try {
      if (editId) {
        // --- MODO EDIÇÃO (PUT) ---
        await axios.put(`http://localhost:3001/customers/${editId}`, { name, phone, email });
        showAlert("Sucesso", "Cliente atualizado com sucesso!");
      } else {
        // --- MODO CADASTRO (POST) ---
        await axios.post("http://localhost:3001/customers", { name, phone, email });
        showAlert("Sucesso", "Cliente cadastrado com sucesso!");
      }

      cancelEdit(); // Limpa tudo
      fetchCustomers();
    } catch (error) {
      showAlert("Erro", "Erro ao salvar dados.");
    }
  };

  // (Funções do Modal e Delete mantidas iguais)
  const showAlert = (title, message) => {
    setModalConfig({ title, message, type: "alert", action: () => setModalOpen(false) });
    setModalOpen(true);
  };
  const confirmDelete = (id) => {
    setModalConfig({ title: "Confirmar", message: "Excluir este cliente?", type: "confirm", action: () => executeDelete(id) });
    setModalOpen(true);
  };
  const executeDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/customers/${id}`);
      setModalOpen(false);
      fetchCustomers();
      // Se estava editando o cara que foi deletado, limpa o form
      if (editId === id) cancelEdit();
      showAlert("Sucesso", "Cliente removido!");
    } catch (error) {
      setModalOpen(false);
      if (error.response && error.response.status === 400) showAlert("Erro", "Cliente possui reservas.");
      else showAlert("Erro", "Erro ao excluir.");
    }
  };

  return (
    <div>
      <Modal isOpen={modalOpen} {...modalConfig} onConfirm={() => { if(modalConfig.action) modalConfig.action(); if(modalConfig.type==='alert') setModalOpen(false); }} onCancel={() => setModalOpen(false)} />

      <h2>Gerenciar Clientes</h2>

      <div className="form-container" style={{ borderLeft: editId ? "5px solid #f1c40f" : "none" }}>
        <h3>{editId ? "Editar Cliente" : "Novo Cliente"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Nome*: </label>
            <input type="text" value={name} onChange={handleNameChange} required placeholder="Apenas letras" />
          </div>
          <div className="input-group">
            <label>Telefone*: </label>
            <input type="text" value={phone} onChange={handlePhoneChange} required placeholder="(00) 00000-0000" />
          </div>
          <div className="input-group">
            <label>Email: </label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-success">
              {editId ? "Atualizar" : "Salvar"}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="btn btn-danger" style={{backgroundColor: "#95a5a6"}}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <h3>Lista de Clientes</h3>
      <ul>
        {customers.map((customer) => (
          <li key={customer.id} className="list-item">
            <span><strong>{customer.name}</strong> - {customer.phone}</span>
            <div style={{display: "flex", gap: "5px"}}>
              {/* Botão de Editar (Azul) */}
              <button onClick={() => handleEdit(customer)} className="btn btn-small" style={{backgroundColor: "#3498db", color: "white"}}>
                Editar
              </button>
              {/* Botão de Excluir (Vermelho) */}
              <button onClick={() => confirmDelete(customer.id)} className="btn btn-danger btn-small">
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Customers;