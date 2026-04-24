function loadConfig() {
  var state = window.AppState;

  if (state.config.geminiKey) {
    document.getElementById('cfg-gemini').value = state.config.geminiKey;
    document.getElementById('api-key-banner').style.display = 'none';
  }

  if (state.config.resendKey) {
    document.getElementById('cfg-resend').value = state.config.resendKey;
  }

  if (state.config.zapiToken) {
    document.getElementById('cfg-zapi').value = state.config.zapiToken;
  }

  if (state.config.name) {
    document.getElementById('cfg-name').value = state.config.name;
    document.getElementById('header-name').textContent = state.config.name;
  }

  if (state.config.email) {
    document.getElementById('cfg-email').value = state.config.email;
    document.getElementById('header-contact').textContent = state.config.email;
  }

  if (state.config.whatsapp) {
    document.getElementById('cfg-whatsapp').value = state.config.whatsapp;
  }

  if (typeof state.config.sendEmail === 'boolean') {
    document.getElementById('toggle-email').classList.toggle('on', state.config.sendEmail);
  }

  if (typeof state.config.sendWhatsapp === 'boolean') {
    document.getElementById('toggle-whatsapp').classList.toggle('on', state.config.sendWhatsapp);
  }

  if (typeof state.config.reminder === 'boolean') {
    document.getElementById('toggle-reminder').classList.toggle('on', state.config.reminder);
  }
}

function saveConfig() {
  var state = window.AppState;

  state.config = {
    geminiKey: document.getElementById('cfg-gemini').value,
    resendKey: document.getElementById('cfg-resend').value,
    zapiToken: document.getElementById('cfg-zapi').value,
    name: document.getElementById('cfg-name').value,
    email: document.getElementById('cfg-email').value,
    whatsapp: document.getElementById('cfg-whatsapp').value,
    sendEmail: document.getElementById('toggle-email').classList.contains('on'),
    sendWhatsapp: document.getElementById('toggle-whatsapp').classList.contains('on'),
    reminder: document.getElementById('toggle-reminder').classList.contains('on')
  };

  localStorage.setItem('postai_config', JSON.stringify(state.config));
  updateUserHeader();
  checkApiKey();
  showToast('✓', 'Configurações salvas!', 'success');
}

function updateUserHeader() {
  var name = document.getElementById('cfg-name').value;
  var email = document.getElementById('cfg-email').value;

  if (name) {
    document.getElementById('header-name').textContent = name;
  }

  if (email) {
    document.getElementById('header-contact').textContent = email;
  }
}

function checkApiKey() {
  var key = document.getElementById('cfg-gemini').value;
  document.getElementById('api-key-banner').style.display = key ? 'none' : '';
}

function toggleSetting(el) {
  el.classList.toggle('on');
}

function testConnection() {
  var key = document.getElementById('cfg-gemini').value;

  if (!key) {
    showToast('⚠️', 'Adicione a Gemini API Key primeiro');
    return;
  }

  showToast('🔄', 'Testando conexão...', 'info');

  fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + key)
    .then(function(response) {
      return response.json();
    })
    .then(function(data) {
      if (data.models) {
        showToast('✓', 'Gemini API conectada com sucesso!', 'success');
      } else {
        showToast('❌', 'Chave inválida: ' + ((data.error && data.error.message) || 'erro'));
      }
    })
    .catch(function() {
      showToast('❌', 'Falha de conexão');
    });
}
