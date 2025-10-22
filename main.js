// main.js
const { app, BrowserWindow, dialog, globalShortcut, ipcMain, Menu } = require('electron');
const path = require('path');
const bcrypt = require('bcrypt');
const { pool, setupDatabase } = require('./database');

const saltRounds = 10;

let mainWindow;
let loginWindow;
let currentUserId = null; // Armazena o ID do usuário logado

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 820,
        height: 650,
        icon: path.join(__dirname, 'icon.ico'),
        frame: false, // Remove a moldura e a barra de menu nativa
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        title: "Gerenciador de Tarefas – INF"
    });

    mainWindow.loadFile('index.html');

    // Template de menu para registrar os atalhos (não será visível)
    const menuTemplate = [
        {
            label: 'Arquivo',
            submenu: [
                {
                    label: 'Nova Tarefa',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow?.webContents.send('nova-tarefa');
                    }
                },
                {
                    label: 'Sair',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => app.quit()
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function createLoginWindow() {
    loginWindow = new BrowserWindow({
        width: 400,
        height: 580,
        frame: false,
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });
    loginWindow.loadFile('login.html');
    loginWindow.on('closed', () => {
        loginWindow = null;
    });
}

// --- IPC para Autenticação ---

ipcMain.on('login', async (event, { username, password }) => {
    try {
        const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) {
            return event.sender.send('login-failed', 'Usuário não encontrado.');
        }

        const user = users[0];
        const match = await bcrypt.compare(password, user.password);

        if (match) {
            currentUserId = user.id; // Armazena o ID do usuário
            createWindow();
            loginWindow.close();
        } else {
            event.sender.send('login-failed', 'Senha incorreta.');
        }
    } catch (error) {
        console.error('Erro no login:', error);
        event.sender.send('login-failed', 'Erro no servidor. Tente novamente.');
    }
});

ipcMain.on('register-user', async (event, { username, password }) => {
    try {
        const [existingUsers] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existingUsers.length > 0) {
            return event.sender.send('register-feedback', { success: false, message: 'Este nome de usuário já existe.' });
        }

        const hashedPassword = await bcrypt.hash(password, saltRounds);
        await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
        event.sender.send('register-feedback', { success: true, message: 'Usuário registrado com sucesso! Faça o login.' });
    } catch (error) {
        console.error('Erro ao registrar usuário:', error);
        event.sender.send('register-feedback', { success: false, message: 'Erro ao registrar. Tente novamente.' });
    }
});

// --- IPC para Gerenciamento de Projetos (CRUD) ---

// Carrega os projetos do usuário logado
ipcMain.on('get-projects', async (event) => {
    if (!currentUserId) return;
    try {
        const [rows] = await pool.query('SELECT * FROM projects WHERE user_id = ? ORDER BY id DESC', [currentUserId]);
        event.sender.send('projects-loaded', rows);
    } catch (error) {
        console.error('Erro ao buscar projetos:', error);
        dialog.showErrorBox('Erro de Banco de Dados', 'Não foi possível carregar os projetos.');
    }
});

// Adiciona um novo projeto
ipcMain.on('add-project', async (event, projectName) => {
    if (!currentUserId) return;
    try {
        const [result] = await pool.query('INSERT INTO projects (name, user_id) VALUES (?, ?)', [projectName, currentUserId]);
        const newProjectId = result.insertId;
        const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [newProjectId]);
        event.sender.send('project-added', rows[0]);
    } catch (error) {
        console.error('Erro ao adicionar projeto:', error);
        dialog.showErrorBox('Erro de Banco de Dados', 'Não foi possível adicionar o projeto.');
    }
});

// Remove um projeto
ipcMain.on('delete-project', async (event, projectId) => {
    if (!currentUserId) return;
    try {
        // Garante que o usuário só pode deletar seus próprios projetos
        const [result] = await pool.query('DELETE FROM projects WHERE id = ? AND user_id = ?', [projectId, currentUserId]);
        if (result.affectedRows > 0) {
            event.sender.send('project-deleted', projectId);
        } else {
            console.warn(`Tentativa de deletar projeto com ID ${projectId} falhou (não encontrado ou sem permissão).`);
            // Não envia confirmação se nada foi deletado para evitar inconsistência na UI
        }
    } catch (error) {
        console.error('Erro ao deletar projeto:', error);
        dialog.showErrorBox('Erro de Banco de Dados', 'Não foi possível deletar o projeto.');
    }
});


// --- IPC para Menus ---

ipcMain.on('menu-sair-clicado', (event) => {
    // Pega a janela que enviou o evento
    const window = BrowserWindow.fromWebContents(event.sender);

    const choice = dialog.showMessageBoxSync(window, {
        type: 'question',
        buttons: ['Não', 'Sim'],
        title: 'Confirmar',
        message: 'Deseja realmente sair do aplicativo?'
    });
    if (choice === 1) {
        app.quit();
    }
});

ipcMain.on('menu-sobre-clicado', (event) => {
    // Pega a janela que enviou o evento
    const window = BrowserWindow.fromWebContents(event.sender);

    dialog.showMessageBox(window, {
        type: 'info',
        title: 'Sobre',
        message: 'Gerenciador de Tarefas – INF\nVersão 1.0\nDesenvolvido para organizar suas tarefas diárias.'
    });
});

app.whenReady().then(() => {
    setupDatabase(); // Configura o banco de dados
    createLoginWindow(); // Inicia com a tela de login
});

// Desregistrar atalhos ao sair
app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    // Se não houver janelas abertas, inicie o fluxo de login novamente
    if (BrowserWindow.getAllWindows().length === 0) {
        createLoginWindow();
    }
});
