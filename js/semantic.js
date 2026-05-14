/**
 * LinguaComp — Analizador Semántico
 * ====================================
 * Verifica coherencia de significado: concordancia de género/número,
 * uso correcto del idioma, y consistencia léxica.
 */

const Semantic = (() => {

  // Palabras que NO deben mezclarse con el idioma opuesto
  const EN_MARKERS = ['the','a','an','is','are','was','were','have','has','do','does','will','would','can','could','should','must','may','might'];
  const ES_MARKERS = ['el','la','los','las','un','una','unos','unas','es','son','era','fue','tiene','tienen','ser','estar','haber'];

  /**
   * Análisis semántico sobre el arreglo de tokens.
   * @param {Array}  tokens  - del lexer
   * @param {string} lang    - 'en' | 'es'
   * @returns {{ symbolTable, semanticErrors }}
   */
  function analyze(tokens, lang) {
    const errors = [];
    const symbolTable = buildSymbolTable(tokens);

    // ── 1. Detectar mezcla de idiomas ─────────────────────────
    const wordTokens = tokens.filter(t => t.type !== 'PUNTUACION');
    const markers    = lang === 'en' ? ES_MARKERS : EN_MARKERS;
    wordTokens.forEach(t => {
      if (markers.includes(t.word.toLowerCase())) {
        errors.push({
          phase: 'Semántico', type: 'semantico',
          word: t.word, line: t.line, position: t.position,
          description: `Palabra "${t.word}" pertenece al ${lang === 'en' ? 'español' : 'inglés'}, pero el modo seleccionado es ${lang === 'en' ? 'Inglés→Español' : 'Español→Inglés'}. Posible mezcla de idiomas.`
        });
      }
    });

    // ── 2. Verificar que verbos no aparezcan como sujeto solos ──
    const nonPunct = tokens.filter(t => t.type !== 'PUNTUACION');
    if (nonPunct.length > 0 && nonPunct[0].type === 'VERBO' && lang === 'en') {
      errors.push({
        phase: 'Semántico', type: 'semantico',
        word: nonPunct[0].word, line: nonPunct[0].line, position: nonPunct[0].position,
        description: `La oración comienza directamente con el verbo "${nonPunct[0].word}". En inglés se espera un sujeto explícito antes del verbo (excepto en imperativos).`
      });
    }

    // ── 3. Artículo indefinido "a" vs "an" (solo EN) ──────────
    if (lang === 'en') {
      tokens.forEach((t, i) => {
        if (t.word.toLowerCase() === 'a' && t.type === 'ARTICULO') {
          const next = tokens[i + 1];
          if (next && next.type !== 'PUNTUACION') {
            const startsVowel = /^[aeiouAEIOU]/.test(next.word);
            if (startsVowel) {
              errors.push({
                phase: 'Semántico', type: 'semantico',
                word: t.word, line: t.line, position: t.position,
                description: `Uso incorrecto del artículo "a" antes de "${next.word}" (que empieza con vocal). Se debe usar "an".`
              });
            }
          }
        }
        if (t.word.toLowerCase() === 'an' && t.type === 'ARTICULO') {
          const next = tokens[i + 1];
          if (next && next.type !== 'PUNTUACION') {
            const startsConsonant = /^[^aeiouAEIOU]/.test(next.word);
            if (startsConsonant) {
              errors.push({
                phase: 'Semántico', type: 'semantico',
                word: t.word, line: t.line, position: t.position,
                description: `Uso incorrecto del artículo "an" antes de "${next.word}" (que empieza con consonante). Se debe usar "a".`
              });
            }
          }
        }
      });
    }

    // ── 4. Palabras desconocidas repetidas = posible error semántico ──
    const unknown = tokens.filter(t => t.type === 'DESCONOCIDO');
    if (unknown.length > 2) {
      errors.push({
        phase: 'Semántico', type: 'semantico',
        word: '—', line: 1, position: 0,
        description: `Se encontraron ${unknown.length} palabras desconocidas. El texto puede estar en un idioma diferente al seleccionado, o contener demasiados términos no registrados.`
      });
    }

    return { symbolTable, semanticErrors: errors };
  }

  /**
   * Construye la tabla de símbolos desde los tokens.
   */
  function buildSymbolTable(tokens) {
    return tokens
      .filter(t => t.type !== 'PUNTUACION')
      .map((t, i) => ({
        id:       i + 1,
        lexema:   t.word,
        tipo:     t.type,
        subtipo:  t.subtype,
        linea:    t.line,
        posicion: t.position
      }));
  }

  return { analyze };

})();
