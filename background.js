// background.js

// Função principal para verificar e bloquear uma aba
async function checkAndBlockTab(tabId, url) {
  // Se não houver URL, não há o que fazer
  if (!url) return;

  // Evita bloquear a própria página da extensão em um loop
  const blockedPageUrl = chrome.runtime.getURL('blocked.html');
  if (url === blockedPageUrl) return;
  
  // Pega a lista de sites bloqueados do armazenamento
  const { blockedSites } = await chrome.storage.sync.get('blockedSites');
  const sitesToBlock = blockedSites || [];

  // Se a lista estiver vazia, não há o que fazer
  if (sitesToBlock.length === 0) return;

  // Extrai o "hostname" da URL (ex: de "https://www.youtube.com/watch?v=123" pega "www.youtube.com")
  const currentTabHostname = new URL(url).hostname;
  
  // Verifica se o hostname da aba atual contém algum dos sites da lista
  const isBlocked = sitesToBlock.some(site => currentTabHostname.includes(site.toLowerCase()));

  if (isBlocked) {
    // Redireciona a aba para a página de bloqueio
    chrome.tabs.update(tabId, { url: blockedPageUrl });
  }
}

// 1. Gatilho: Quando uma aba é atualizada
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // A verificação é feita quando a URL da aba muda.
  // Isso é mais eficiente do que esperar a página carregar ('complete').
  if (changeInfo.url) {
    checkAndBlockTab(tabId, changeInfo.url);
  }
});

// 2. Gatilho: Quando a extensão é instalada ou atualizada
chrome.runtime.onInstalled.addListener(() => {
  console.log('Fiscal de Procrastinação instalado.');
  
  // Verifica todas as abas já abertas quando a extensão inicia
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      checkAndBlockTab(tab.id, tab.url);
    });
  });
});