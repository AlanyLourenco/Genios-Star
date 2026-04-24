function buildImagePrompt(title, theme, text, style) {
  var styleMap = {
    vibrant: 'vibrant colors, bold typography, high contrast, Instagram-worthy',
    minimal: 'minimalist, clean white space, elegant typography, simple composition',
    elegant: 'luxury aesthetic, gold accents, sophisticated, editorial quality',
    fun: 'playful, colorful, youthful, energetic, fun typography',
    natural: 'organic textures, nature-inspired, warm tones, authentic feel'
  };

  return 'Create a stunning Instagram post image for "' + title + '". Theme: ' + theme + '. Style: ' + (styleMap[style] || 'vibrant') + '. Text to include: "' + text + '". Make it visually striking, 1:1 square format, suitable for Instagram. High quality, professional design, no watermarks.';
}

async function callGeminiImagen(apiKey, prompt) {
  var response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=' + apiKey,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
      })
    }
  );

  if (!response.ok) {
    var err = await response.json();
    throw new Error((err.error && err.error.message) || 'Erro na API Gemini');
  }

  var data = await response.json();
  var parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];

  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    if (part.inlineData && part.inlineData.mimeType && part.inlineData.mimeType.indexOf('image/') === 0) {
      return 'data:' + part.inlineData.mimeType + ';base64,' + part.inlineData.data;
    }
  }

  return generatePlaceholderImage();
}

function generatePlaceholderImage() {
  var canvas = document.getElementById('gemini-canvas');
  canvas.width = 600;
  canvas.height = 600;
  var ctx = canvas.getContext('2d');

  var colors = [
    ['#1a0533', '#4a0e5c'],
    ['#0d2137', '#1a4a6e'],
    ['#1a2d0d', '#2d5c1a'],
    ['#2d1a0d', '#5c3a1a'],
    ['#0d1a2d', '#1a2d4a']
  ];

  var palette = colors[Math.floor(Math.random() * colors.length)];
  var grad = ctx.createLinearGradient(0, 0, 600, 600);
  grad.addColorStop(0, palette[0]);
  grad.addColorStop(1, palette[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 600);

  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(480, 120, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(100, 480, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(232,184,109,0.9)';
  ctx.beginPath();
  roundRect(ctx, 220, 240, 160, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#1a1200';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ Gerado por IA', 300, 266);

  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '14px sans-serif';
  ctx.fillText('Configure Gemini API Key', 300, 320);
  ctx.fillText('para imagens reais', 300, 342);

  return canvas.toDataURL('image/jpeg', 0.9);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
