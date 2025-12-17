import React, { useState, useEffect } from "react";
import axios from "axios";
import Modal from "../components/Modal";

function Tables() {
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const [status, setStatus] = useState("ATIVA");
  
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: "", message: "", type: "alert", action: null });

  useEffect(() => { fetchTables(); }, []);

  const fetchTables = async () => {
    try {
      const response = await axios.get("http://localhost:3001/tables");
      setTables(response.data);
    } catch (error) { console.error(error); }
  };

  const handleEdit = (table) => {
    setEditId(table.id);
    setTableNumber(table.table_number);
    setCapacity(table.capacity);
    setStatus(table.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setTableNumber("");
    setCapacity("");
    setStatus("ATIVA");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { table_number: tableNumber, capacity, status };
      
      if (editId) {
        // EDITAR
        await axios.put(`http://localhost:3001/tables/${editId}`, data);
        showAlert("Sucesso", "Mesa atualizada!");
      } else {
        // CRIAR
        await axios.post("http://localhost:3001/tables", data);
        showAlert("Sucesso", "Mesa criada!");
      }
      
      cancelEdit();
      fetchTables();
    } catch (error) {
      if (error.response && error.response.status === 400) showAlert("Erro", error.response.data.message);
      else showAlert("Erro", "Erro ao processar mesa.");
    }
  };

  // (Funções Modal e Delete iguais)
  const showAlert = (title, message) => {
    setModalConfig({ title, message, type: "alert", action: () => setModalOpen(false) });
    setModalOpen(true);
  };
  const confirmDelete = (id) => {
    setModalConfig({ title: "Excluir", message: "Remover esta mesa?", type: "confirm", action: () => executeDelete(id) });
    setModalOpen(true);
  };
  const executeDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/tables/${id}`);
      setModalOpen(false);
      fetchTables();
      if (editId === id) cancelEdit();
      showAlert("Sucesso", "Mesa removida!");
    } catch (error) {
      setModalOpen(false);
      if (error.response && error.response.status === 400) showAlert("Atenção", "Mesa com reservas não pode ser excluída.");
      else showAlert("Erro", "Erro ao excluir.");
    }
  };

  return (
    <div>
      <Modal isOpen={modalOpen} {...modalConfig} onConfirm={() => { if(modalConfig.action) modalConfig.action(); if(modalConfig.type==='alert') setModalOpen(false); }} onCancel={() => setModalOpen(false)} />

      <h2>Gerenciar Mesas</h2>

      <div className="form-container" style={{ borderLeft: editId ? "5px solid #f1c40f" : "none" }}>
        <h3>{editId ? `Editar Mesa ${tableNumber}` : "Nova Mesa"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Número da Mesa*: </label>
            <input type="number" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Capacidade*: </label>
            <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} required min="1" />
          </div>
          {/* NOVO SELECT DE STATUS */}
          <div className="input-group">
            <label>Status: </label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ATIVA">ATIVA</option>
              <option value="INATIVA">INATIVA</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-success">{editId ? "Atualizar" : "Salvar"}</button>
            {editId && <button type="button" onClick={cancelEdit} className="btn btn-danger" style={{backgroundColor: "#95a5a6"}}>Cancelar</button>}
          </div>
        </form>
      </div>

      <h3>Mesas do Restaurante</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
        {tables.map((table) => (
          <div key={table.id} className="card-mesa" style={{borderColor: table.status === 'INATIVA' ? '#e74c3c' : '#ddd'}}>
            <div style={{position: "absolute", top: "5px", right: "5px", display: "flex", gap: "2px"}}>
              <button onClick={() => handleEdit(table)} className="btn btn-small" style={{backgroundColor: "#3498db", color: "white", padding: "2px 6px"}}>✎</button>
              <button onClick={() => confirmDelete(table.id)} className="btn btn-danger btn-small" style={{padding: "2px 6px"}}>X</button>
            </div>
            
            <h4 style={{marginTop: "15px"}}>Mesa {table.table_number}</h4>
            <p>Lugares: {table.capacity}</p>
            <p>Status: <strong style={{color: table.status === 'ATIVA' ? 'green' : 'red'}}>{table.status}</strong></p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Tables;