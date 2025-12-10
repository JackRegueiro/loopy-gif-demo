(function () {
  const appEl = document.getElementById('app');
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  function showError(message) {
    appEl.innerHTML = '';
    const err = document.createElement('div');
    err.className = 'error';
    err.textContent = message;
    appEl.appendChild(err);
  }

  function textSafe(s) {
    return (s ?? '').toString();
  }

  function isGif(path) {
    return typeof path === 'string' && path.trim().toLowerCase().endsWith('.gif');
  }

  function isMp4(path) {
    return typeof path === 'string' && path.trim().toLowerCase().endsWith('.mp4');
  }

  // Minimal CSV parser that supports quoted fields and commas/newlines inside quotes
  function parseCSV(csvText) {
    const text = csvText.replace(/^\uFEFF/, ''); // strip BOM if present
    const rows = [];
    let current = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = i + 1 < text.length ? text[i + 1] : '';
      if (inQuotes) {
        if (ch === '"') {
          if (next === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          current.push(field);
          field = '';
        } else if (ch === '\r') {
          // ignore, handle on '\n'
        } else if (ch === '\n') {
          current.push(field);
          rows.push(current);
          current = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    // Flush last field/row
    if (field.length > 0 || current.length > 0) {
      current.push(field);
      rows.push(current);
    }

    // Remove empty trailing rows
    while (rows.length && rows[rows.length - 1].every((c) => c.trim() === '')) {
      rows.pop();
    }
    if (rows.length === 0) return [];

    const header = rows[0].map((h) => h.trim());
    const out = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r.every((c) => c.trim() === '')) continue;
      const obj = {};
      for (let j = 0; j < header.length; j++) {
        obj[header[j]] = r[j] != null ? r[j] : '';
      }
      out.push(obj);
    }
    return out;
  }

  function groupByGenerationType(items) {
    const groups = new Map();
    for (const item of items) {
      const key = textSafe(item.generation_type) || 'Unknown';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return groups;
  }

  function createMediaForInput(imagePath) {
    const media = document.createElement('div');
    media.className = 'media';
    if (imagePath && imagePath.trim() !== '') {
      const img = document.createElement('img');
      img.src = imagePath;
      img.alt = 'Input image';
      media.appendChild(img);
    } else {
      media.textContent = 'No input image';
    }
    return media;
  }

  function createMediaForOutput(videoPath) {
    const media = document.createElement('div');
    media.className = 'media';
    if (!videoPath || videoPath.trim() === '') {
      media.textContent = 'No output video';
      return media;
    }
    if (isGif(videoPath)) {
      const img = document.createElement('img');
      img.src = videoPath;
      img.alt = 'Generated animation (GIF)';
      media.appendChild(img);
      return media;
    }
    // Default to mp4 in a <video> element
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    const source = document.createElement('source');
    source.src = videoPath;
    source.type = 'video/mp4';
    video.appendChild(source);
    media.appendChild(video);
    return media;
  }

  function renderSection(title, examples) {
    const section = document.createElement('section');
    section.className = 'section';

    const h2 = document.createElement('h2');
    h2.className = 'section-title';
    h2.textContent = title;
    section.appendChild(h2);

    for (const ex of examples) {
      const row = document.createElement('div');
      row.className = 'example-row';

      // Left side
      const left = document.createElement('div');
      left.className = 'side';
      left.appendChild(createMediaForInput(textSafe(ex.input_img_path)));
      const prompt = document.createElement('div');
      prompt.className = 'prompt';
      prompt.textContent = `"${textSafe(ex.prompt)}"`;
      left.appendChild(prompt);

      // Arrow
      const arrow = document.createElement('div');
      arrow.className = 'arrow';
      arrow.textContent = '→';

      // Right side (video/gif)
      const right = document.createElement('div');
      right.className = 'side';
      right.appendChild(createMediaForOutput(textSafe(ex.video_path)));

      row.appendChild(left);
      row.appendChild(arrow);
      row.appendChild(right);
      section.appendChild(row);
    }
    return section;
  }

  async function load() {
    try {
      const res = await fetch('demo_examples.csv', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`Failed to load CSV (status ${res.status})`);
      }
      const csvText = await res.text();
      const rows = parseCSV(csvText);
      if (!rows || rows.length === 0) {
        showError('No examples found in demo_examples.csv.');
        return;
      }

      const groups = groupByGenerationType(rows);
      appEl.innerHTML = '';

      for (const [genType, examples] of groups) {
        const section = renderSection(genType, examples);
        appEl.appendChild(section);
      }
    } catch (err) {
      showError(`Error loading examples: ${err.message || String(err)}`);
    }
  }

  load();
})();


