// popup.js

document.addEventListener('DOMContentLoaded', () => {
  const addSiteForm = document.getElementById('addSiteForm');
  const siteInput = document.getElementById('siteInput');
  const blockedList = document.getElementById('blockedList');
  const emptyMessage = document.getElementById('empty-message');

  let currentBlockedSites = [];

  // Função para renderizar a lista de sites na tela
  const renderList = () => {
    blockedList.innerHTML = ''; // Limpa a lista antes de renderizar
    if (currentBlockedSites.length === 0) {
      emptyMessage.style.display = 'block';
    } else {
      emptyMessage.style.display = 'none';
      currentBlockedSites.forEach((site, index) => {
        const listItem = document.createElement('li');
        listItem.className = 'list-item';
        
        const textNode = document.createElement('span');
        textNode.textContent = site;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = '❌';
        removeBtn.dataset.index = index; // Adiciona o índice para facilitar a remoção
        
        listItem.appendChild(textNode);
        listItem.appendChild(removeBtn);
        blockedList.appendChild(listItem);
      });
    }
  };

  // Função para carregar os sites do armazenamento
  const loadSites = async () => {
    const { blockedSites } = await chrome.storage.sync.get('blockedSites');
    currentBlockedSites = blockedSites || [];
    renderList();
  };

  // Função para salvar os sites no armazenamento
  const saveSites = async () => {
    await chrome.storage.sync.set({ blockedSites: currentBlockedSites });
  };

  // Função para extrair o domínio de uma URL
  const getDomainFromInput = (input) => {
    try {
      // Adiciona um protocolo se não houver para que a classe URL funcione
      if (!input.startsWith('http')) {
        input = 'https://' + input;
      }
      const hostname = new URL(input).hostname;
      // Remove "www." do início se existir
      return hostname.replace(/^www\./, '');
    } catch (e) {
      // Se não for uma URL válida, retorna o input original limpo
      return input.trim().toLowerCase();
    }
  };
  
  // Evento para adicionar um novo site
  addSiteForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Impede o recarregamento da página
    const newSite = getDomainFromInput(siteInput.value);

    if (newSite && !currentBlockedSites.includes(newSite)) {
      currentBlockedSites.push(newSite);
      await saveSites();
      renderList();
    }
    addSiteForm.reset(); // Limpa o campo de input
  });

  // Evento para remover um site (usando delegação de eventos)
  blockedList.addEventListener('click', async (e) => {
    if (e.target && e.target.classList.contains('remove-btn')) {
      const indexToRemove = parseInt(e.target.dataset.index, 10);
      currentBlockedSites.splice(indexToRemove, 1);
      await saveSites();
      renderList();
    }
  });

  // Carrega a lista inicial ao abrir o popup
  loadSites();
});