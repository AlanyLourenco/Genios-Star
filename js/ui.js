function showPage(page) {
  document.querySelectorAll('.page').forEach(function(pageNode) {
    pageNode.classList.remove('active');
  });

  document.querySelectorAll('.nav-btn').forEach(function(btn) {
    btn.classList.remove('active');
  });

  document.getElementById('page-' + page).classList.add('active');

  var navMap = { criar: 0, posts: 1, config: 2 };
  var navBtn = document.querySelectorAll('.nav-btn')[navMap[page]];
  if (navBtn) {
    navBtn.classList.add('active');
  }

  if (page === 'posts') {
    renderPosts();
  }
}

function setMode(mode) {
  window.AppState.currentMode = mode;
  document.getElementById('mode-single').classList.toggle('active', mode === 'single');
  document.getElementById('mode-batch').classList.toggle('active', mode === 'batch');
  document.getElementById('form-single').style.display = mode === 'single' ? '' : 'none';
  document.getElementById('form-batch').style.display = mode === 'batch' ? '' : 'none';
}

function setThemeChip(el, theme) {
  document.querySelectorAll('#theme-chips .chip').forEach(function(chip) {
    chip.classList.remove('active');
  });

  el.classList.add('active');
  document.getElementById('single-theme').value = theme;

  if (!document.getElementById('single-title').value) {
    document.getElementById('single-title').value = 'Feliz ' + theme + '!';
  }
}

function previewPhoto(input, previewId, areaId) {
  var file = input.files[0];
  if (!file) {
    return;
  }

  var reader = new FileReader();
  reader.onload = function(event) {
    var preview = document.getElementById(previewId);
    var area = document.getElementById(areaId);
    var placeholderId = 'upload-placeholder-' + (areaId === 'upload-area-single' ? 'single' : 'batch');

    preview.src = event.target.result;
    preview.style.display = 'block';
    document.getElementById(placeholderId).style.display = 'none';
    area.style.padding = '0';
    area.style.border = 'none';
  };

  reader.readAsDataURL(file);
}

function addBatchItem() {
  var state = window.AppState;
  state.batchCount++;

  var list = document.getElementById('batch-list');
  var item = document.createElement('div');
  item.className = 'batch-item';
  item.innerHTML = '' +
    '<div class="batch-num">' + state.batchCount + '</div>' +
    '<input type="text" placeholder="Nome" style="flex:1.5" />' +
    '<input type="date" style="flex:1" />' +
    '<input type="text" placeholder="Email ou WhatsApp" style="flex:2" />' +
    '<button class="batch-remove" onclick="removeBatchItem(this)">×</button>';

  list.appendChild(item);
}

function removeBatchItem(btn) {
  var items = document.querySelectorAll('#batch-list .batch-item');
  if (items.length <= 1) {
    return;
  }

  btn.closest('.batch-item').remove();

  document.querySelectorAll('#batch-list .batch-item').forEach(function(item, idx) {
    item.querySelector('.batch-num').textContent = idx + 1;
  });

  window.AppState.batchCount = document.querySelectorAll('#batch-list .batch-item').length;
}
