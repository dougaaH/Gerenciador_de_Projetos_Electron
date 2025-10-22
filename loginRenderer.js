// loginRenderer.js
const { ipcRenderer } = require('electron');

document.addEventListener('DOMContentLoaded', () => {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginButton = document.getElementById('loginButton');
    const registerButton = document.getElementById('registerButton');
    const messageDiv = document.getElementById('message');

    // --- Lógica do Menu ---
    const menuArquivo = document.getElementById('menu-arquivo');
    const menuAjuda = document.getElementById('menu-ajuda');
    const dropdownArquivo = document.getElementById('dropdown-arquivo');
    const dropdownAjuda = document.getElementById('dropdown-ajuda');
    const menuSair = document.getElementById('menu-sair');
    const menuSobre = document.getElementById('menu-sobre');

    function positionDropdown(button, dropdown) {
        const rect = button.getBoundingClientRect();
        dropdown.style.left = `${rect.left}px`;
        dropdown.style.top = `${rect.bottom}px`;
        dropdown.style.display = 'block';
    }

    menuArquivo.addEventListener('click', (e) => {
        e.stopPropagation();
        positionDropdown(menuArquivo, dropdownArquivo);
    });

    menuAjuda.addEventListener('click', (e) => {
        e.stopPropagation();
        positionDropdown(menuAjuda, dropdownAjuda);
    });

    // Fecha os dropdowns se clicar em qualquer outro lugar
    document.addEventListener('click', () => {
        dropdownArquivo.style.display = 'none';
        dropdownAjuda.style.display = 'none';
    });
    // --- Fim da Lógica do Menu ---

    const performAction = (action) => {
        const username = usernameInput.value;
        const password = passwordInput.value;

        if (!username || !password) {
            messageDiv.textContent = 'Usuário e senha são obrigatórios.';
            return;
        }

        ipcRenderer.send(action, { username, password });
    };

    loginButton.addEventListener('click', () => performAction('login'));
    registerButton.addEventListener('click', () => performAction('register-user'));

    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performAction('login');
        }
    });

    menuSair.addEventListener('click', () => {
        ipcRenderer.send('menu-sair-clicado');
    });

    menuSobre.addEventListener('click', () => {
        ipcRenderer.send('menu-sobre-clicado');
    });

    ipcRenderer.on('login-failed', (event, message) => {
        messageDiv.textContent = message;
    });

    ipcRenderer.on('register-feedback', (event, { success, message }) => {
        messageDiv.textContent = message;
    });
});