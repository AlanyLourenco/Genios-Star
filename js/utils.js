function clearForm() {
  document.getElementById('single-title').value = '';
  document.getElementById('single-theme').value = '';
  document.getElementById('single-text').value = '';
  document.getElementById('preview-single').style.display = 'none';
  document.getElementById('upload-placeholder-single').style.display = '';
  document.getElementById('upload-area-single').style.padding = '';
  document.getElementById('upload-area-single').style.border = '';
  document.querySelectorAll('#theme-chips .chip').forEach(function(chip) {
    chip.classList.remove('active');
  });
  var today = new Date().toISOString().split('T')[0];
  document.getElementById('single-date').value = today;
}

function formatDate(dateStr) {
  if (!dateStr) {
    return '—';
  }
  var parts = dateStr.split('-');
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function showToast(icon, msg, type) {
  var toast = document.getElementById('toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.add('show');

  if (type === 'success') {
    toast.style.borderColor = 'rgba(109,207,168,0.4)';
  } else if (type === 'warning') {
    toast.style.borderColor = 'rgba(232,184,109,0.4)';
  } else {
    toast.style.borderColor = 'var(--border2)';
  }

  clearTimeout(toast._timer);
  toast._timer = setTimeout(function() {
    toast.classList.remove('show');
  }, 3500);
}
