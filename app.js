'use strict';
const el = id => document.getElementById(id);
const modoApp = window.matchMedia('(display-mode: standalone)');
let convite = null;
let concluiu = false;
function instalado() {
  return concluiu || modoApp.matches || navigator.standalone === true;
}
function atualizarBotao() {
  el('instalar').hidden = instalado();
}
function conexao() {
  el('conexao').textContent = navigator.onLine ? '' : 'Você está sem conexão. Reconecte-se para consultar o portal.';
}
window.addEventListener('beforeinstallprompt', evento => {
  evento.preventDefault();
  convite = evento;
  atualizarBotao();
});
window.addEventListener('appinstalled', () => {
  concluiu = true;
  convite = null;
  if (el('guia').open) el('guia').close();
  atualizarBotao();
});
modoApp.addEventListener('change', atualizarBotao);
function mostrarGuia() {
  const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let passos;
  if (ios) passos = ['Abra esta página no Safari.', 'Toque em Compartilhar e em Adicionar à Tela de Início. Caso necessário, toque em Mais para ver as opções.', 'Se aparecer a opção Abrir como App da Web, ative-a. Toque em Adicionar.'];
  else if (/Android/i.test(navigator.userAgent)) passos = ['Abra esta página no Chrome.', 'No menu ⋮, toque em Instalar e criar atalho ou Adicionar à tela inicial.', 'Escolha Instalar quando disponível e confirme.'];
  else passos = ['Abra esta página no Chrome ou no Edge.', 'Use o ícone de instalação na barra de endereço ou procure Instalar no menu do navegador.', 'Confirme a instalação do aplicativo Pesquisa de Mercado.'];
  const lista = el('passos');
  lista.replaceChildren();
  for (const passo of passos) {
    const item = document.createElement('li');
    item.textContent = passo;
    lista.append(item);
  }
  el('guia').showModal();
}
el('instalar').addEventListener('click', async () => {
  if (!convite) return mostrarGuia();
  const evento = convite;
  convite = null;
  try {
    await evento.prompt();
    await evento.userChoice;
  } catch {
    mostrarGuia();
  }
});
el('abrir').addEventListener('click', evento => {
  if (!navigator.onLine) {
    evento.preventDefault();
    conexao();
  }
});
window.addEventListener('online', conexao);
window.addEventListener('offline', conexao);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    if (navigator.onLine) el('conexao').textContent = 'O acesso sem conexão à tela inicial ficou indisponível.';
  });
}
atualizarBotao();
conexao();
