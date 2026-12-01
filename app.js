'use strict';

const botao = document.getElementById('instalar');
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
      aviso.textContent = 'Instalação cancelada. Você pode continuar usando um dos botões de entrada.';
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
// No iOS a pessoa escolhe a conta antes de sair do app para o Google.
// Nos demais aparelhos, o ícone pode reabrir a última entrada escolhida.
const portas = ['abrir', 'externo'];
const chaveAcesso = 'agronorte.pesquisa.acesso';
for (const id of portas) {
  document.getElementById(id).addEventListener('click', () => {
    try { localStorage.setItem(chaveAcesso, id); } catch { /* Navegação privada. */ }
  });
}
if (location.hash === '#instalar') {
  if (emAplicativo()) aviso.textContent = 'O aplicativo já está instalado. Escolha como entrar.';
  else if (ios) mostrarAjuda();
} else if (emAplicativo() && !ios && navigator.onLine && !location.hash) {
  let ultimaEntrada;
  try { ultimaEntrada = localStorage.getItem(chaveAcesso); } catch { /* Use os botões. */ }
  if (portas.includes(ultimaEntrada)) location.replace(document.getElementById(ultimaEntrada).href);
}
