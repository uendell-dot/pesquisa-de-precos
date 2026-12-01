'use strict';

const botao = document.getElementById('instalar');
const acesso = document.getElementById('abrir');
const ajuda = document.getElementById('guia');
const aviso = document.getElementById('conexao');
const modoApp = window.matchMedia('(display-mode: standalone)');
const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let convite;
let acabouDeInstalar = false;

function emAplicativo() {
  return modoApp.matches || navigator.standalone === true;
}
function atualizarBotao() {
  botao.hidden = emAplicativo() || acabouDeInstalar;
  botao.textContent = convite ? 'Instalar Pesquisa de Mercado' :
    ios ? 'Como instalar no iPhone ou iPad' : 'Opções de instalação';
}
function atualizarConexao() {
  aviso.textContent = navigator.onLine ? '' : 'Você está sem conexão. Reconecte-se para abrir o portal.';
}
function mostrarAjuda() {
  ajuda.hidden = false;
  botao.setAttribute('aria-expanded', 'true');
  ajuda.focus();
}
function fecharAjuda() {
  ajuda.hidden = true;
  botao.setAttribute('aria-expanded', 'false');
}
window.addEventListener('beforeinstallprompt', evento => {
  evento.preventDefault();
  convite = evento;
  atualizarBotao();
  if (!ajuda.hidden) aviso.textContent = 'A instalação está disponível. Toque em Instalar Pesquisa de Mercado.';
});
window.addEventListener('appinstalled', () => {
  acabouDeInstalar = true;
  convite = null;
  fecharAjuda();
  atualizarBotao();
  aviso.textContent = 'Aplicativo instalado. Você já pode abrir o portal.';
});
botao.addEventListener('click', async () => {
  if (!convite) {
    mostrarAjuda();
    return;
  }
  const evento = convite;
  convite = null;
  fecharAjuda();
  try {
    await evento.prompt();
    const escolha = await evento.userChoice;
    if (escolha.outcome === 'dismissed') {
      mostrarAjuda();
      aviso.textContent = 'Instalação cancelada. Você pode continuar pelo botão Abrir portal.';
    }
  } catch {
    mostrarAjuda();
  }
  atualizarBotao();
});
document.getElementById('fechar').addEventListener('click', () => {
  fecharAjuda();
  botao.focus();
});
const android = /Android/i.test(navigator.userAgent);
document.getElementById(ios ? 'ajuda-ios' : android ? 'ajuda-android' : 'ajuda-computador').open = true;
if (modoApp.addEventListener) modoApp.addEventListener('change', atualizarBotao);
else if (modoApp.addListener) modoApp.addListener(atualizarBotao);
window.addEventListener('online', atualizarConexao);
window.addEventListener('offline', atualizarConexao);
atualizarConexao();
atualizarBotao();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).catch(() => {
    if (navigator.onLine) aviso.textContent = 'Abra esta página no navegador do aparelho para instalar. O portal está disponível pelo botão acima.';
  });
}
if (emAplicativo() && navigator.onLine && !location.hash) {
  location.replace(acesso.href);
}
