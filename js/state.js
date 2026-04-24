window.AppState = {
  posts: JSON.parse(localStorage.getItem('postai_posts') || '[]'),
  config: JSON.parse(localStorage.getItem('postai_config') || '{}'),
  currentMode: 'single',
  currentFilter: 'all',
  selectedPostIdx: null,
  batchCount: 1
};
