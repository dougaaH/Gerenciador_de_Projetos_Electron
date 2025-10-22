// renderer.js
const { ipcRenderer } = require('electron');

document.addEventListener('DOMContentLoaded', () => {
    const projectInput = document.getElementById('taskInput'); // Mantendo o ID por compatibilidade com o HTML
    const addButton = document.getElementById('addButton');
    const projectsList = document.getElementById('tasksList'); // Mantendo o ID
    const menuArquivo = document.getElementById('menu-arquivo');
    const menuAjuda = document.getElementById('menu-ajuda');
    const dropdownArquivo = document.getElementById('dropdown-arquivo');
    const dropdownAjuda = document.getElementById('dropdown-ajuda');
    const menuSair = document.getElementById('menu-sair');
    const menuSobre = document.getElementById('menu-sobre');

    // --- Lógica do Menu ---
    function positionDropdown(button, dropdown) {
        // Fecha o outro dropdown se estiver aberto
        const otherDropdown = dropdown === dropdownArquivo ? dropdownAjuda : dropdownArquivo;
        otherDropdown.style.display = 'none';

        const rect = button.getBoundingClientRect();
        dropdown.style.left = `${rect.left}px`;
        dropdown.style.top = `${rect.bottom}px`;
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }

    menuArquivo.addEventListener('click', (e) => {
        e.stopPropagation();
        positionDropdown(menuArquivo, dropdownArquivo);
    });

    menuAjuda.addEventListener('click', (e) => {
        e.stopPropagation();
        positionDropdown(menuAjuda, dropdownAjuda);
    });

    document.addEventListener('click', () => {
        dropdownArquivo.style.display = 'none';
        dropdownAjuda.style.display = 'none';
    });
    // --- Fim da Lógica do Menu ---

    function createProjectElement(project) {
        const projectItem = document.createElement('div');
        projectItem.className = 'task-item'; // Mantendo a classe CSS
        projectItem.dataset.id = project.id;

        const projectText = document.createElement('span');
        projectText.textContent = project.name;

        const statusText = document.createElement('span');
        statusText.textContent = ` (${project.status})`;
        statusText.style.color = '#aaa';
        statusText.style.fontSize = '0.9em';
        statusText.style.marginLeft = '10px';

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`;
        deleteButton.onclick = () => {
            ipcRenderer.send('delete-project', project.id);
        };

        projectItem.appendChild(projectText);
        projectItem.appendChild(statusText);
        projectItem.appendChild(deleteButton);

        return projectItem;
    }

    function addProjectToList(project) {
        const projectElement = createProjectElement(project);
        projectsList.prepend(projectElement); // Adiciona no início da lista
    }

    function addProject() {
        const name = projectInput.value.trim();
        if (name) {
            ipcRenderer.send('add-project', name);
            projectInput.value = '';
            projectInput.focus();
        }
    }

    // --- Listeners de Eventos da UI ---

    addButton.addEventListener('click', addProject);

    projectInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addProject();
        }
    });

    menuSair.addEventListener('click', () => {
        ipcRenderer.send('menu-sair-clicado');
    });

    menuSobre.addEventListener('click', () => {
        ipcRenderer.send('menu-sobre-clicado');
    });

    // --- Listeners do IPC (Comunicação com o Main Process) ---

    // Recebe a lista inicial de projetos
    ipcRenderer.on('projects-loaded', (event, projects) => {
        if (projects.length === 0) {
            projectsList.innerHTML = '<div class="empty-state"><p>Nenhum projeto encontrado. Adicione um novo para começar!</p></div>';
            return;
        }

        projectsList.innerHTML = ''; // Limpa a lista atual
        projects.forEach(project => {
            const projectElement = createProjectElement(project);
            projectsList.appendChild(projectElement); // Adiciona no final para manter a ordem
        });
    });

    // Recebe a confirmação de que um projeto foi adicionado
    ipcRenderer.on('project-added', (event, newProject) => {
        addProjectToList(newProject);
    });

    // Recebe a confirmação de que um projeto foi deletado
    ipcRenderer.on('project-deleted', (event, projectId) => {
        const projectElement = document.querySelector(`.task-item[data-id='${projectId}']`);
        if (projectElement) {
            projectElement.remove();
        }
    });

    // Pede os projetos ao carregar a página
    ipcRenderer.send('get-projects');
});