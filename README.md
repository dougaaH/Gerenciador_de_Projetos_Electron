# 🚀 Gerenciador de Projetos Desktop

Uma aplicação desktop desenvolvida com **Electron** e **MySQL** para gerenciamento de projetos, criada como parte de um desafio de desenvolvimento para desktop. A aplicação permite que usuários se registrem, façam login e gerenciem seus próprios projetos em um ambiente seguro e persistente.

## ✨ Funcionalidades

- **Autenticação de Usuários**: Sistema completo de registro e login.
- **Segurança**: Senhas são criptografadas com `bcrypt` antes de serem salvas no banco de dados.
- **Gerenciamento de Projetos (CRUD)**:
  - **Criar**: Adicionar novos projetos.
  - **Ler**: Listar todos os projetos associados ao usuário logado.
  - **Excluir**: Remover projetos existentes.
- **Associação de Dados**: Cada projeto é estritamente vinculado ao usuário que o criou.
- **Interface Personalizada**: Janela sem moldura com uma barra de menu customizada em HTML/CSS.
- **Gerenciamento de Ambiente**: Utiliza o arquivo `.env` para armazenar credenciais do banco de dados de forma segura, mantendo-as fora do controle de versão.

---

## 🛠️ Tecnologias Utilizadas

- **Electron**: Framework para criar aplicações desktop com JavaScript, HTML e CSS.
- **Node.js**: Ambiente de execução para o JavaScript no backend.
- **MySQL**: Banco de dados relacional para persistência dos dados.
- **mysql2**: Driver do MySQL para Node.js com suporte a Promises.
- **bcrypt**: Biblioteca para hashing de senhas.
- **dotenv**: Módulo para carregar variáveis de ambiente de um arquivo `.env`.

---

## 🚀 Como Executar o Projeto

Siga os passos abaixo para configurar e executar o projeto em seu ambiente local.

### Pré-requisitos

- **Node.js e npm**: Instale aqui
- **Servidor MySQL**: Um servidor MySQL local ou remoto em execução (Ex: XAMPP, WAMP, MySQL Community Server).

### 1. Clone o Repositório

```sh
git clone <URL_DO_SEU_REPOSITORIO>
cd ProjetoElectron_Douglas
```

### 2. Instale as Dependências

Execute o comando abaixo na raiz do projeto para instalar todas as dependências listadas no `package.json`.

```sh
npm install
```

### 3. Configure o Banco de Dados

Acesse seu cliente MySQL e execute o script SQL abaixo para criar o banco de dados e as tabelas necessárias.

```sql
CREATE DATABASE IF NOT EXISTS db_tarefas;

USE db_tarefas;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pendente',
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 4. Configure as Variáveis de Ambiente

Crie um arquivo chamado `.env` na raiz do projeto. Copie o conteúdo abaixo e **substitua os valores** com suas credenciais do MySQL.

```env
# Arquivo de Variáveis de Ambiente

DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=db_tarefas
```

> ⚠️ **Importante**: O arquivo `.gitignore` já está configurado para impedir que o `.env` seja enviado para o repositório, protegendo suas credenciais.

### 5. Execute a Aplicação

Com tudo configurado, inicie a aplicação com o comando:

```sh
npm start
```

A tela de login será exibida. Você pode criar um novo usuário e começar a gerenciar seus projetos!

---

## 📂 Estrutura do Projeto

- `/main.js`: Ponto de entrada do processo principal do Electron. Gerencia as janelas e a comunicação com o backend (IPC).
- `/index.html`: Estrutura da tela principal de gerenciamento de projetos.
- `/renderer.js`: Lógica do processo de renderização da tela principal.
- `/login.html`: Estrutura da tela de login e registro.
- `/loginRenderer.js`: Lógica do processo de renderização da tela de login.
- `/database.js`: Módulo responsável pela conexão com o banco de dados e setup inicial das tabelas.
- `/style.css`: Folha de estilos global da aplicação.
- `/.env`: Arquivo local para armazenamento de variáveis de ambiente (não versionado).
- `/.gitignore`: Especifica os arquivos e pastas a serem ignorados pelo Git.
