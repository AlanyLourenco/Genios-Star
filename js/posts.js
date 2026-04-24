async function generatePost() {
  var state = window.AppState;
  var apiKey = document.getElementById('cfg-gemini').value || state.config.geminiKey;

  if (!apiKey) {
    showToast('⚠️', 'Configure sua Gemini API Key primeiro', 'warning');
    showPage('config');
    return;
  }

  var btn = document.getElementById('btn-generate');
  btn.innerHTML = '<div class="spinner"></div> Gerando...';
  btn.disabled = true;

  try {
    if (state.currentMode === 'single') {
      await generateSinglePost(apiKey);
    } else {
      await generateBatchPosts(apiKey);
    }
  } catch (err) {
    console.error(err);
    showToast('❌', 'Erro ao gerar: ' + err.message);
  } finally {
    btn.innerHTML = '<span>✦ Gerar com IA</span>';
    btn.disabled = false;
  }
}

async function generateSinglePost(apiKey) {
  var state = window.AppState;
  var title = document.getElementById('single-title').value || 'Post';
  var theme = document.getElementById('single-theme').value || 'geral';
  var text = document.getElementById('single-text').value || '';
  var date = document.getElementById('single-date').value;
  var time = document.getElementById('single-time').value;
  var style = document.getElementById('single-style').value;
  var photoSrc = document.getElementById('preview-single').src || null;

  var prompt = buildImagePrompt(title, theme, text, style);
  var imageData = await callGeminiImagen(apiKey, prompt);

  var post = {
    id: Date.now(),
    mode: 'single',
    title: title,
    theme: theme,
    text: text,
    date: date,
    time: time,
    style: style,
    imageData: imageData,
    photo: photoSrc && photoSrc.indexOf('data:') === 0 ? photoSrc : null,
    status: 'scheduled',
    createdAt: new Date().toISOString(),
    contact: state.config.email || ''
  };

  state.posts.unshift(post);
  savePosts();
  updateStats();
  showToast('✦', 'Post criado e agendado para ' + formatDate(date));
  clearForm();
  showPage('posts');
}

async function generateBatchPosts(apiKey) {
  var state = window.AppState;
  var theme = document.getElementById('batch-theme').value || 'Aniversário';
  var textBase = document.getElementById('batch-text').value || 'Parabéns, {nome}!';
  var style = document.getElementById('batch-style').value;
  var items = document.querySelectorAll('#batch-list .batch-item');

  var generated = 0;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var inputs = item.querySelectorAll('input');
    var nome = inputs[0].value;
    var date = inputs[1].value;
    var contact = inputs[2].value;

    if (!nome || !date) {
      continue;
    }

    var text = textBase.replace('{nome}', nome);
    var prompt = buildImagePrompt(theme, theme, text, style);
    var imageData = await callGeminiImagen(apiKey, prompt);

    state.posts.unshift({
      id: Date.now() + generated,
      mode: 'batch',
      title: theme + ' — ' + nome,
      theme: theme,
      text: text,
      date: date,
      time: '09:00',
      style: style,
      imageData: imageData,
      status: 'scheduled',
      contact: contact,
      createdAt: new Date().toISOString()
    });

    generated++;
    await new Promise(function(resolve) {
      setTimeout(resolve, 500);
    });
  }

  savePosts();
  updateStats();
  showToast('✦', generated + ' posts gerados e agendados!');
  showPage('posts');
}

function renderPosts() {
  var state = window.AppState;
  var grid = document.getElementById('posts-grid');
  var filtered = state.posts;

  if (state.currentFilter !== 'all') {
    if (state.currentFilter === 'batch') {
      filtered = state.posts.filter(function(post) {
        return post.mode === 'batch';
      });
    } else {
      filtered = state.posts.filter(function(post) {
        return post.status === state.currentFilter;
      });
    }
  }

  if (filtered.length === 0) {
    grid.innerHTML = '' +
      '<div class="empty-state" style="grid-column:1/-1">' +
      '<div class="empty-icon">✦</div>' +
      '<div class="empty-title">Nenhum post aqui</div>' +
      '<div class="empty-desc">Crie seu primeiro post com IA na aba Criar</div>' +
      '</div>';
    return;
  }

  grid.innerHTML = filtered.map(function(post) {
    var statusMap = {
      scheduled: ['badge-scheduled', 'Agendado'],
      sent: ['badge-sent', 'Enviado'],
      pending: ['badge-pending', 'Pendente']
    };
    var mapped = statusMap[post.status] || ['badge-pending', 'Pendente'];
    var badgeClass = mapped[0];
    var badgeText = mapped[1];
    var realIdx = state.posts.indexOf(post);

    return '' +
      '<div class="post-card" onclick="openPostModal(' + realIdx + ')">' +
      (post.imageData
        ? '<img class="post-card-img" src="' + post.imageData + '" />'
        : '<div class="post-card-img skeleton" style="height:200px"></div>') +
      '<div class="post-card-body">' +
      '<div class="post-card-title">' + post.title + '</div>' +
      '<div class="post-card-date">📅 ' + formatDate(post.date) + ' às ' + (post.time || '09:00') + '</div>' +
      '<div class="post-card-footer">' +
      '<span class="badge ' + badgeClass + '">' + badgeText + '</span>' +
      (post.mode === 'batch' ? '<span class="badge badge-batch">Lote</span>' : '') +
      '</div>' +
      '</div>' +
      '</div>';
  }).join('');
}

function filterPosts(filter, btn) {
  var state = window.AppState;
  state.currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(function(filterButton) {
    filterButton.classList.remove('active');
  });
  btn.classList.add('active');
  renderPosts();
}

function openPostModal(idx) {
  var state = window.AppState;
  state.selectedPostIdx = idx;
  var post = state.posts[idx];

  document.getElementById('modal-title').textContent = post.title;

  var img = document.getElementById('modal-img');
  if (post.imageData) {
    img.src = post.imageData;
    img.style.display = 'block';
  } else {
    img.style.display = 'none';
  }

  var statusMap = {
    scheduled: '🔵 Agendado',
    sent: '✅ Enviado',
    pending: '🟡 Pendente'
  };

  document.getElementById('modal-details').innerHTML = '' +
    '<div style="display:flex;justify-content:space-between;font-size:14px">' +
    '<span style="color:var(--muted)">Tema</span><span>' + (post.theme || '—') + '</span>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:14px">' +
    '<span style="color:var(--muted)">Data</span><span>📅 ' + formatDate(post.date) + ' às ' + (post.time || '09:00') + '</span>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:14px">' +
    '<span style="color:var(--muted)">Status</span><span>' + (statusMap[post.status] || '—') + '</span>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:14px">' +
    '<span style="color:var(--muted)">Contato</span><span>' + (post.contact || state.config.email || '—') + '</span>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:14px">' +
    '<span style="color:var(--muted)">Modo</span><span>' + (post.mode === 'batch' ? 'Lote' : 'Post único') + '</span>' +
    '</div>' +
    (post.text ? '<div style="background:var(--surface2);border-radius:var(--radius-sm);padding:12px;font-size:13px;color:var(--muted)">"' + post.text + '"</div>' : '');

  document.getElementById('post-modal').classList.add('open');
}

function closeModal() {
  var state = window.AppState;
  document.getElementById('post-modal').classList.remove('open');
  state.selectedPostIdx = null;
}

function deletePost() {
  var state = window.AppState;
  if (state.selectedPostIdx === null) {
    return;
  }

  state.posts.splice(state.selectedPostIdx, 1);
  savePosts();
  updateStats();
  renderPosts();
  closeModal();
  showToast('🗑', 'Post excluído');
}

function downloadPost() {
  var state = window.AppState;
  if (state.selectedPostIdx === null) {
    return;
  }

  var post = state.posts[state.selectedPostIdx];
  if (!post.imageData) {
    return;
  }

  var a = document.createElement('a');
  a.href = post.imageData;
  a.download = post.title.replace(/[^a-z0-9]/gi, '_') + '.jpg';
  a.click();
  showToast('⬇', 'Imagem baixada!');
}

function updateStats() {
  var state = window.AppState;
  document.getElementById('stat-total').textContent = state.posts.length;
  document.getElementById('stat-scheduled').textContent = state.posts.filter(function(post) {
    return post.status === 'scheduled';
  }).length;
  document.getElementById('stat-sent').textContent = state.posts.filter(function(post) {
    return post.status === 'sent';
  }).length;
  document.getElementById('stat-batch').textContent = state.posts.filter(function(post) {
    return post.mode === 'batch';
  }).length;
}

function savePosts() {
  var state = window.AppState;
  var toSave = state.posts.slice(0, 100).map(function(post) {
    return {
      id: post.id,
      mode: post.mode,
      title: post.title,
      theme: post.theme,
      text: post.text,
      date: post.date,
      time: post.time,
      style: post.style,
      imageData: post.imageData ? post.imageData.substring(0, 200000) : null,
      photo: post.photo || null,
      status: post.status,
      createdAt: post.createdAt,
      contact: post.contact || ''
    };
  });

  try {
    localStorage.setItem('postai_posts', JSON.stringify(toSave));
  } catch (e) {
    localStorage.setItem('postai_posts', JSON.stringify(toSave.map(function(post) {
      post.imageData = null;
      return post;
    })));
  }
}
