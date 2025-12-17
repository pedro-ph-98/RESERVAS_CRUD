const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// --- CONEXÃO COM O BANCO ---
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Lanpadatv@12", 
  database: "restaurante_db",
});

// Teste de conexão
db.getConnection((err) => {
  if (err) {
    console.error("❌ Erro ao conectar no MySQL:", err);
  } else {
    console.log("✅ Conectado ao banco restaurante_db!");
  }
});

// ROTAS DE CLIENTES 

// Listar todos os clientes
app.get("/customers", (req, res) => {
  db.query("SELECT * FROM customers", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
  
});

// Cadastrar novo cliente
app.post("/customers", (req, res) => {
  const { name, phone, email } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ message: "Nome e telefone são obrigatórios!" });
  }
  const sql = "INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)";
  db.query(sql, [name, phone, email], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Cliente cadastrado!", id: result.insertId });
  });
});

// ROTAS DE MESAS

// Listar todas as mesas
app.get("/tables", (req, res) => {
  db.query("SELECT * FROM tables", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Cadastrar nova mesa
app.post("/tables", (req, res) => {
  const { table_number, capacity } = req.body;
  
  if (!table_number || !capacity) {
    return res.status(400).json({ message: "Número e capacidade são obrigatórios!" });
  }

  const sql = "INSERT INTO tables (table_number, capacity, status) VALUES (?, ?, 'ATIVA')";
  db.query(sql, [table_number, capacity], (err, result) => {
    if (err) {
      // Código de erro para "Duplicado" no MySQL é 1062
      if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
        return res.status(400).json({ message: "Essa mesa já existe!" });
      }
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: "Mesa criada!", id: result.insertId });
  });
});

// ROTAS DE RESERVAS

// Listar Reservas
// GET /reservations - Listar Reservas
app.get("/reservations", (req, res) => {
  // Essa busca dados de 3 tabelas diferentes
  const sql = `
    SELECT r.id, r.customer_id, r.table_id, r.reservation_datetime, r.status, 
           c.name as customer_name, 
           t.table_number 
    FROM reservations r
    JOIN customers c ON r.customer_id = c.id
    JOIN tables t ON r.table_id = t.id
    ORDER BY r.reservation_datetime DESC
  `;
  
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Criar Nova Reserva
app.post("/reservations", (req, res) => {
  const { customer_id, table_id, reservation_datetime } = req.body;

  if (!customer_id || !table_id || !reservation_datetime) {
    return res.status(400).json({ message: "Todos os campos são obrigatórios!" });
  }

  const dataReserva = new Date(reservation_datetime);
  const agora = new Date();

  if (dataReserva < agora) {
    return res.status(400).json({ message: "Não é permitido fazer reservas no passado!" });
  }

  const sql = "INSERT INTO reservations (customer_id, table_id, reservation_datetime, status) VALUES (?, ?, ?, 'PENDENTE')";
  
  db.query(sql, [customer_id, table_id, reservation_datetime], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Reserva criada!", id: result.insertId });
  });
});

// ROTAS DE DELETAR

// Deletar Cliente
app.delete("/customers/:id", (req, res) => {
  const { id } = req.params;
  // Antes de deletar verifica se o cliente tem reservas
  db.query("DELETE FROM customers WHERE id = ?", [id], (err, result) => {
    if (err) {
      // Se der erro de chave estrangeira (cliente tem reserva), avisa
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({ message: "Não é possível apagar cliente com reservas ativas!" });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Cliente removido!" });
  });
});

// Deletar Mesa
app.delete("/tables/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM tables WHERE id = ?", [id], (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({ message: "Não é possível apagar mesa com reservas ativas!" });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Mesa removida!" });
  });
});

// Deletar Reserva (Cancelar)
app.delete("/reservations/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM reservations WHERE id = ?", [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Reserva cancelada com sucesso!" });
  });
});

// ROTAS DE EDIÇÃO (PUT)

// Editar Cliente
app.put("/customers/:id", (req, res) => {
  const { id } = req.params;
  const { name, phone, email } = req.body;
  
  const sql = "UPDATE customers SET name = ?, phone = ?, email = ? WHERE id = ?";
  
  db.query(sql, [name, phone, email, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Cliente atualizado com sucesso!" });
  });
});

// Editar Mesa
app.put("/tables/:id", (req, res) => {
  const { id } = req.params;
  const { table_number, capacity, status } = req.body;
  
  const sql = "UPDATE tables SET table_number = ?, capacity = ?, status = ? WHERE id = ?";
  
  db.query(sql, [table_number, capacity, status, id], (err, result) => {
    if (err) {
      // Se tentar mudar o número para um que já existe
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: "Já existe uma mesa com esse número!" });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Mesa atualizada com sucesso!" });
  });
});

// Editar Reserva
app.put("/reservations/:id", (req, res) => {
  const { id } = req.params;
  const { customer_id, table_id, reservation_datetime, status } = req.body;

  // Validação de Data 
  const dataReserva = new Date(reservation_datetime);
  const agora = new Date();
  
  // Se estiver tentando agendar para o passado, bloqueia
  if (dataReserva < agora && status !== 'CANCELADA' && status !== 'CONFIRMADA') {
    return res.status(400).json({ message: "Não é permitido alterar para uma data no passado!" });
  }

  const sql = "UPDATE reservations SET customer_id = ?, table_id = ?, reservation_datetime = ?, status = ? WHERE id = ?";
  
  db.query(sql, [customer_id, table_id, reservation_datetime, status, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Reserva atualizada com sucesso!" });
  });
});

// Inicia o servidor
app.listen(3001, () => {
  console.log("🚀 Servidor rodando na porta 3001");
});