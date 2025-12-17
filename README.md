# 🍽️ Sistema de Reservas de Restaurante

Este é um projeto Full Stack desenvolvido como parte da avaliação da disciplina de Desenvolvimento Web. O sistema permite o gerenciamento de Clientes, Mesas e Reservas de um restaurante.

## 🚀 Tecnologias Utilizadas

- **Frontend:** React.js, React Router, Axios, CSS Modules.
- **Backend:** Node.js, Express.js.
- **Banco de Dados:** MySQL (com biblioteca mysql2).

## ✨ Funcionalidades

### 1. Clientes (CRUD Completo)
- Listagem de clientes cadastrados.
- Cadastro com validação de máscara para telefone e bloqueio de números no nome.
- Edição de dados.
- Exclusão (com verificação de integridade: não permite excluir clientes com reservas ativas).

### 2. Mesas (CRUD Completo)
- Gerenciamento de mesas e capacidade.
- Controle de status (Ativa/Inativa).
- Validação para impedir números de mesa duplicados.

### 3. Reservas (Módulo Bônus ★)
- Agendamento de reservas vinculando Cliente e Mesa.
- Validação de data (impede agendamentos no passado).
- Status da reserva (Pendente, Confirmada, Cancelada).
- Listagem inteligente (trazendo nomes em vez de IDs).

---

## 🛠️ Como Rodar o Projeto

### Pré-requisitos
- Tenha o **Node.js** e o **MySQL** instalados na sua máquina.

### Passo 1: Configuração do Banco de Dados
1. Abra seu gerenciador MySQL (Workbench, DBeaver, etc).
2. Crie um banco de dados chamado `restaurante_db`.
3. Execute o script SQL para criar as tabelas `customers`, `tables` e `reservations`.
4. **Importante:** Verifique se a senha do banco no arquivo `server/index.js` corresponde à sua senha local.

### Passo 2: Rodando o Backend (API)
Abra um terminal na pasta do projeto e execute:

```bash
cd server
npm install
node index.js

### Passo 3: Rodando o Backend (API)
Abra um terminal na pasta do projeto e execute:

cd client
npm install
npm start


📂 Estrutura do Projeto
projeto-restaurante/
├── server/          # API Node.js/Express
│   ├── index.js     # Código principal do servidor e rotas
│   └── ...
└── client/          # Aplicação React
    ├── src/
    │   ├── components/  # Componentes reutilizáveis (Navbar, Modal)
    │   ├── pages/       # Telas do sistema (Clientes, Mesas, Reservas)
    │   ├── assets/      # Imagens e arquivos estáticos
    │   └── ...


📝 Autor
Desenvolvido por PEDRO HENRiQUE 