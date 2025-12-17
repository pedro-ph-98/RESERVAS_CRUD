import React, { useState, useEffect } from "react";
import axios from "axios";
import Modal from "../components/Modal";

function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tables, setTables] = useState([]);

  // Campos do Formulário
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedTable, setSelectedTable] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [status, setStatus] = useState("PENDENTE"); // Novo campo

  // Controle de Edição e Modal
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: "", message: "", type: "alert", action: null });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resReservas = await axios.get("http://localhost:3001/reservations");
      const resClientes = await axios.get("http://localhost:3001/customers");
      const resMesas = await axios.get("http://localhost:3001/tables");

      setReservations(resReservas.data);
      setCustomers(resClientes.data);
      setTables(resMesas.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  };

  // --- PREPARAR PARA EDITAR ---
  const handleEdit = (reservation) => {
    setEditId(reservation.id);
    setSelectedCustomer(reservation.customer_id); 
  
    setSelectedCustomer(reservation.customer_id || ""); 
    setSelectedTable(reservation.table_id || "");
    
    // Formatar data para o input datetime-local (YYYY-MM-DDTHH:MM)
    const dateObj = new Date(reservation.reservation_datetime);
    // Ajuste de fuso horário simples para o input não ficar doido
    const tzOffset = dateObj.getTimezoneOffset() * 60000; 
    const localISOTime = (new Date(dateObj - tzOffset)).toISOString().slice(0, 16);
    
    setDateTime(localISOTime);
    setStatus(reservation.status);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setSelectedCustomer("");
    setSelectedTable("");
    setDateTime("");
    setStatus("PENDENTE");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const dataSelecionada = new Date(dateTime);
    const agora = new Date();

    if (dataSelecionada < agora && status !== 'CANCELADA' && status !== 'CONFIRMADA') {
      showAlert("Data Inválida", "Você não pode agendar para o passado!");
      return;
    }

    const payload = {
      customer_id: selectedCustomer,
      table_id: selectedTable,
      reservation_datetime: dateTime,
      status: status
    };

    try {
      if (editId) {
        // EDITAR
        await axios.put(`http://localhost:3001/reservations/${editId}`, payload);
        showAlert("Sucesso", "Reserva atualizada!");
      } else {
        // CRIAR
        await axios.post("http://localhost:3001/reservations", payload);
        showAlert("Sucesso", "Reserva criada!");
      }
      
      cancelEdit();
      fetchData();
    } catch (error) {
      if (error.response && error.response.data.message) {
        showAlert("Erro", error.response.data.message);
      } else {
        showAlert("Erro", "Erro ao processar reserva.");
      }
    }
  };

  // Funções de Modal e Delete
  const showAlert = (title, message) => {
    setModalConfig({ title, message, type: "alert", action: () => setModalOpen(false) });
    setModalOpen(true);
  };

  const confirmDelete = (id) => {
    setModalConfig({ title: "Excluir Reserva", message: "Tem certeza que deseja apagar esta reserva do histórico?", type: "confirm", action: () => executeDelete(id) });
    setModalOpen(true);
  };

  const executeDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/reservations/${id}`);
      setModalOpen(false);
      fetchData();
      if (editId === id) cancelEdit();
      showAlert("Sucesso", "Reserva excluída.");
    } catch (error) {
      setModalOpen(false);
      showAlert("Erro", "Erro ao excluir reserva.");
    }
  };

  return (
    <div>
      <Modal isOpen={modalOpen} {...modalConfig} onConfirm={() => { if(modalConfig.action) modalConfig.action(); if(modalConfig.type==='alert') setModalOpen(false); }} onCancel={() => setModalOpen(false)} />

      <h2>Gerenciar Reservas</h2>

      <div className="form-container" style={{ borderLeft: editId ? "5px solid #f1c40f" : "none" }}>
        <h3>{editId ? "Editar Reserva" : "Nova Reserva"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Cliente: </label>
            <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} required>
              <option value="">Selecione um cliente...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Mesa: </label>
            <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)} required>
              <option value="">Selecione uma mesa...</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>Mesa {t.table_number} ({t.capacity} lugares)</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Data e Hora: </label>
            <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required />
          </div>

          {/* Campo de Status só aparece se estiver editando ou se quiser permitir criar já confirmado */}
          <div className="input-group">
            <label>Status: </label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="PENDENTE">PENDENTE</option>
              <option value="CONFIRMADA">CONFIRMADA</option>
              <option value="CANCELADA">CANCELADA</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-success">{editId ? "Atualizar" : "Confirmar Reserva"}</button>
            {editId && <button type="button" onClick={cancelEdit} className="btn btn-danger" style={{backgroundColor: "#95a5a6"}}>Cancelar Edição</button>}
          </div>
        </form>
      </div>

      <h3>Reservas Agendadas</h3>
      <div className="table-container">
        <table className="styled-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Mesa</th>
              <th>Data/Hora</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.customer_name || r.customer_id}</td> 
                {/* Se o nome não aparecer ao editar, é porque o GET precisa ser ajustado, mas o foco é funcionalidade */}
                <td>Mesa {r.table_number || r.table_id}</td>
                <td>{new Date(r.reservation_datetime).toLocaleString()}</td>
                <td>
                  <span style={{
                    padding: "4px 8px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold",
                    backgroundColor: r.status === 'CONFIRMADA' ? '#d4edda' : r.status === 'CANCELADA' ? '#f8d7da' : '#fff3cd',
                    color: r.status === 'CONFIRMADA' ? '#155724' : r.status === 'CANCELADA' ? '#721c24' : '#856404'
                  }}>
                    {r.status}
                  </span>
                </td>
                <td style={{ textAlign: "center", display: "flex", gap: "5px", justifyContent: "center" }}>
                  <button onClick={() => handleEdit(r)} className="btn btn-small" style={{backgroundColor: "#3498db", color: "white"}}>Editar</button>
                  <button onClick={() => confirmDelete(r.id)} className="btn btn-danger btn-small">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Reservations;