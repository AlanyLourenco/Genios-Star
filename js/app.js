window.onload = function() {
  loadConfig();
  updateStats();
  renderPosts();

  var today = new Date().toISOString().split('T')[0];
  document.getElementById('single-date').value = today;

  var initialBatchItems = document.querySelectorAll('#batch-list .batch-item').length;
  window.AppState.batchCount = initialBatchItems || 1;
};

// Close modal on overlay click
document.getElementById('post-modal').addEventListener('click', function(event) {
  if (event.target === this) {
    closeModal();
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    closeModal();
  }
});
