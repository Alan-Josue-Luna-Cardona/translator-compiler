/**
 * LinguaComp — Controlador de UI
 * =================================
 * Orquesta lexer → parser → semántico → traductor
 * y actualiza todos los paneles de la interfaz.
 */

(function () {

  // ── Estado ──────────────────────────────────────────────────
  let currentDir  = 'en-es';   // 'en-es' | 'es-en'
  let recognition = null;       // SpeechRecognition

  // ── Referencias DOM ─────────────────────────────────────────
  const inputText    = document.getElementById('input-text');
  const outputArea   = document.getElementById('output-text');
  const btnCompile   = document.getElementById('btn-compile');
  const btnClear     = document.getElementById('btn-clear');
  const btnCopy      = document.getElementById('btn-copy');
  const btnVoice     = document.getElementById('btn-voice');
  const btnUpload    = document.getElementById('btn-upload');
  const fileInput    = document.getElementById('file-input');
  const wordCount    = document.getElementById('input-word-count');
  const statusInd    = document.getElementById('status-indicator');
  const inputLabel   = document.getElementById('input-lang-label');
  const outputLabel  = document.getElementById('output-lang-label');

  // Tabs
  const tabs        = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');

  // ── Init ────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupLangToggle();
    renderBNF();

    btnCompile.addEventListener('click', runCompiler);
    btnClear.addEventListener('click', clearAll);
    btnCopy.addEventListener('click', copyOutput);
    btnVoice.addEventListener('click', startVoice);
    btnUpload.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', loadFile);
    inputText.addEventListener('input', updateWordCount);

    document.getElementById('btn-stop-voice')
      .addEventListener('click', stopVoice);
  });

  // ── Tabs ────────────────────────────────────────────────────
  function setupTabs() {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
      });
    });
  }

  // ── Idioma ──────────────────────────────────────────────────
  function setupLangToggle() {
    document.getElementById('btn-en-es').addEventListener('click', () => setDir('en-es'));
    document.getElementById('btn-es-en').addEventListener('click', () => setDir('es-en'));
  }

  function setDir(dir) {
    currentDir = dir;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('btn-' + dir.replace('-','-')).classList.add('active');
    inputLabel.textContent  = dir === 'en-es' ? 'English'  : 'Español';
    outputLabel.textContent = dir === 'en-es' ? 'Español'  : 'English';
    inputText.placeholder   = dir === 'en-es'
      ? 'Type your sentence here...\n\nExample: The big dog runs quickly in the park.'
      : 'Escribe tu oración aquí...\n\nEjemplo: El perro grande corre rápidamente en el parque.';
    clearAll(false);
  }

  // ── Compilador ──────────────────────────────────────────────
  function runCompiler() {
    const text = inputText.value.trim();
    if (!text) {
      setStatus('idle', '● Sin entrada');
      return;
    }

    setStatus('run', '⟳ Compilando...');

    setTimeout(() => {
      const lang = currentDir === 'en-es' ? 'en' : 'es';

      // FASE 1: Análisis léxico
      const { tokens, lexErrors } = Lexer.tokenize(text, lang);

      // FASE 2: Análisis sintáctico
      const { ast, syntaxErrors } = Parser.parse(tokens);

      // FASE 3: Análisis semántico
      const { symbolTable, semanticErrors } = Semantic.analyze(tokens, lang);

      // Unir todos los errores
      const allErrors = [...lexErrors, ...syntaxErrors, ...semanticErrors];

      // Renderizar paneles
      renderTokens(tokens);
      renderSymbols(symbolTable);
      renderErrors(allErrors);
      renderAST(ast);

      // FASE 4: Síntesis / Traducción
      if (allErrors.length === 0) {
        const translation = Translator.translate(tokens, currentDir);
        renderTranslation(translation);
        setStatus('ok', '✓ Compilado sin errores');
      } else {
        renderTranslationErrors(allErrors);
        const severeErrors = allErrors.filter(e => e.type === 'lexico' || e.type === 'sintactico');
        if (severeErrors.length > 0) {
          setStatus('err', `✗ ${allErrors.length} error(es) — corrige para traducir`);
        } else {
          // Solo errores semánticos: igual traducir con advertencia
          const translation = Translator.translate(tokens, currentDir);
          renderTranslation(translation, allErrors);
          setStatus('warn', `⚠ Traducido con ${allErrors.length} advertencia(s)`);
        }
      }

      // Activar tab de errores si hay errores
      if (allErrors.length > 0) {
        switchTab('errors');
      } else {
        switchTab('tokens');
      }
    }, 80);
  }

  // ── Renderizadores ──────────────────────────────────────────

  function renderTokens(tokens) {
    const empty = document.getElementById('tokens-empty');
    const table = document.getElementById('tokens-table');
    empty.classList.add('hidden');
    table.classList.remove('hidden');

    let html = `<table class="data-table">
      <thead><tr>
        <th>#</th><th>Token</th><th>Lexema</th><th>Tipo</th><th>Subtipo</th><th>Línea</th><th>Pos.</th>
      </tr></thead><tbody>`;

    tokens.forEach((t, i) => {
      const badgeClass = getBadgeClass(t.type);
      html += `<tr>
        <td>${i + 1}</td>
        <td><code>${esc(t.word)}</code></td>
        <td><code>${esc(t.lexeme || t.word.toLowerCase())}</code></td>
        <td><span class="badge ${badgeClass}">${t.type}</span></td>
        <td>${t.subtype}</td>
        <td>${t.line}</td>
        <td>${t.position}</td>
      </tr>`;
    });

    html += '</tbody></table>';
    table.innerHTML = html;
  }

  function renderSymbols(symbolTable) {
    const empty = document.getElementById('symbols-empty');
    const table = document.getElementById('symbols-table');
    empty.classList.add('hidden');
    table.classList.remove('hidden');

    let html = `<table class="data-table">
      <thead><tr>
        <th>ID</th><th>Lexema</th><th>Tipo</th><th>Subtipo</th><th>Línea</th><th>Posición</th>
      </tr></thead><tbody>`;

    symbolTable.forEach(s => {
      const badgeClass = getBadgeClass(s.tipo);
      html += `<tr>
        <td>${s.id}</td>
        <td><code>${esc(s.lexema)}</code></td>
        <td><span class="badge ${badgeClass}">${s.tipo}</span></td>
        <td>${s.subtipo}</td>
        <td>${s.linea}</td>
        <td>${s.posicion}</td>
      </tr>`;
    });

    html += '</tbody></table>';
    table.innerHTML = html;
  }

  function renderErrors(errors) {
    const empty = document.getElementById('errors-empty');
    const table = document.getElementById('errors-table');

    if (errors.length === 0) {
      empty.classList.remove('hidden');
      empty.textContent = '✓ Sin errores detectados. ¡El texto es válido!';
      table.classList.add('hidden');
      return;
    }

    empty.classList.add('hidden');
    table.classList.remove('hidden');

    let html = `<table class="data-table">
      <thead><tr>
        <th>Fase</th><th>Palabra</th><th>Línea</th><th>Posición</th><th>Descripción</th>
      </tr></thead><tbody>`;

    errors.forEach(e => {
      html += `<tr>
        <td><span class="badge badge-${e.type}">${e.phase}</span></td>
        <td><code>${esc(e.word)}</code></td>
        <td>${e.line}</td>
        <td>${e.position}</td>
        <td>${esc(e.description)}</td>
      </tr>`;
    });

    html += '</tbody></table>';
    table.innerHTML = html;
  }

  function renderAST(ast) {
    const empty = document.getElementById('ast-empty');
    const view  = document.getElementById('ast-view');
    empty.classList.add('hidden');
    view.classList.remove('hidden');

    view.innerHTML = `<div class="ast-container">${buildASTHtml(ast, 0)}</div>`;
  }

  function buildASTHtml(node, depth) {
    if (!node) return '';
    let cls = 'ast-word';
    if (depth === 0) cls = 'ast-root';
    else if (['SUJETO','PREDICADO','SINTAGMA_NOMINAL','SINT_PREP'].includes(node.type)) cls = 'ast-phrase';

    const label = node.token
      ? `<span class="ast-label ${cls}">${node.type}: <strong>${esc(node.token.word)}</strong></span>`
      : `<span class="ast-label ${cls}">${node.type}</span>`;

    if (!node.children || node.children.length === 0) {
      return `<div class="ast-node">${label}</div>`;
    }

    const children = node.children.map(c => buildASTHtml(c, depth + 1)).join('');
    return `<div class="ast-node">${label}<div class="ast-branch">${children}</div></div>`;
  }

  function renderTranslation(text, warnings = []) {
    let html = `<div class="output-translation">${esc(text)}</div>`;
    if (warnings.length > 0) {
      html = `<div class="output-error-banner">⚠ ${warnings.length} advertencia(s) semántica(s) — traducción puede ser imprecisa</div>` + html;
    }
    outputArea.innerHTML = html;
  }

  function renderTranslationErrors(errors) {
    const severeErrors = errors.filter(e => e.type === 'lexico' || e.type === 'sintactico');
    outputArea.innerHTML = `
      <div class="output-error-banner">
        ✗ No se puede traducir: ${severeErrors.length} error(es) léxico(s)/sintáctico(s).
        <br/>Corrige los errores señalados en la pestaña "Errores" y vuelve a compilar.
      </div>`;
  }

  function renderBNF() {
    const el = document.getElementById('bnf-content');
    if (!el) return;
    // Colorear sintaxis BNF
    const colored = Parser.BNF
      .replace(/<([^>]+)>/g, '<span class="bnf-rule">&lt;$1&gt;</span>')
      .replace(/::=/g, '<span class="bnf-arrow">::=</span>')
      .replace(/"([^"]+)"/g, '<span class="bnf-term">"$1"</span>');
    el.innerHTML = colored;
  }

  // ── Helpers ─────────────────────────────────────────────────

  function getBadgeClass(type) {
    const map = {
      'SUSTANTIVO':  'badge-sustantivo',
      'ADJETIVO':    'badge-adjetivo',
      'VERBO':       'badge-verbo',
      'ADVERBIO':    'badge-adverbio',
      'ARTICULO':    'badge-articulo',
      'PRONOMBRE':   'badge-pronombre',
      'PREPOSICION': 'badge-preposicion',
      'CONJUNCION':  'badge-conjuncion',
      'PUNTUACION':  'badge-puntuacion',
      'DETERMINANTE':'badge-numeral',
      'POSESIVO':    'badge-posesivo',
      'DEMOSTRATIVO':'badge-demostrativo',
      'INTERROGATIVO':'badge-interrogativo',
      'INTERJECCION':'badge-interjeccion',
      'CONTRACCION': 'badge-contraccion',
      'DESCONOCIDO': 'badge-desconocido'
    };
    return map[type] || 'badge-desconocido';
  }

  function setStatus(state, msg) {
    statusInd.className = `status-${state}`;
    statusInd.textContent = msg;
  }

  function switchTab(name) {
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    const targetTab = document.querySelector(`.tab[data-tab="${name}"]`);
    const targetContent = document.getElementById('tab-' + name);
    if (targetTab)    targetTab.classList.add('active');
    if (targetContent) targetContent.classList.add('active');
  }

  function clearAll(resetStatus = true) {
    inputText.value = '';
    outputArea.innerHTML = `<div class="output-placeholder">
      <span class="placeholder-icon">⟨/⟩</span>
      <p>La traducción aparecerá aquí una vez que el compilador procese tu texto sin errores.</p>
    </div>`;
    document.getElementById('tokens-table').classList.add('hidden');
    document.getElementById('tokens-empty').classList.remove('hidden');
    document.getElementById('symbols-table').classList.add('hidden');
    document.getElementById('symbols-empty').classList.remove('hidden');
    document.getElementById('errors-table').classList.add('hidden');
    document.getElementById('errors-empty').classList.remove('hidden');
    document.getElementById('errors-empty').textContent = '✓ Sin errores detectados aún. Ejecuta el compilador.';
    document.getElementById('ast-view').classList.add('hidden');
    document.getElementById('ast-empty').classList.remove('hidden');
    updateWordCount();
    if (resetStatus) setStatus('idle', '● En espera');
  }

  function updateWordCount() {
    const words = inputText.value.trim().split(/\s+/).filter(Boolean);
    wordCount.textContent = `${words.length} palabras`;
  }

  function copyOutput() {
    const text = outputArea.innerText || outputArea.textContent;
    navigator.clipboard.writeText(text).then(() => {
      btnCopy.textContent = '✓ Copiado';
      setTimeout(() => { btnCopy.textContent = '⧉ Copiar'; }, 1500);
    });
  }

  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── Carga de archivo .txt ───────────────────────────────────
  function loadFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      inputText.value = ev.target.result;
      updateWordCount();
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  }

  // ── Reconocimiento de voz (Puntos Extra) ────────────────────
  function startVoice() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.');
      return;
    }
    recognition = new SpeechRec();
    recognition.lang       = currentDir === 'en-es' ? 'en-US' : 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = e => {
      const transcript = e.results[0][0].transcript;
      inputText.value += (inputText.value ? ' ' : '') + transcript;
      updateWordCount();
      closeVoiceModal();
    };
    recognition.onerror = () => closeVoiceModal();
    recognition.onend   = () => closeVoiceModal();

    recognition.start();
    openVoiceModal();
  }

  function stopVoice() {
    if (recognition) { recognition.stop(); recognition = null; }
    closeVoiceModal();
  }

  function openVoiceModal() {
    document.getElementById('voice-modal').classList.remove('hidden');
    document.getElementById('modal-overlay').classList.remove('hidden');
  }
  function closeVoiceModal() {
    document.getElementById('voice-modal').classList.add('hidden');
    document.getElementById('modal-overlay').classList.add('hidden');
  }

  document.getElementById('modal-overlay')?.addEventListener('click', stopVoice);

})();
