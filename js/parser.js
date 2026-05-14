/**
 * LinguaComp — Analizador Sintáctico (Parser)
 * =============================================
 * Aplica reglas BNF para verificar la estructura gramatical
 * y construye el Árbol de Sintaxis Abstracta (AST).
 *
 * Gramática simplificada (BNF):
 *   <oracion>     ::= <sujeto> <predicado> <puntuacion_final>
 *                   | <predicado> <puntuacion_final>
 *                   | <interjeccion> <puntuacion_final>?
 *   <sujeto>      ::= <sintagma_nominal>
 *   <predicado>   ::= <sintagma_verbal>
 *   <sintagma_nominal> ::= (<determinante>|<pronombre>)? <sustantivo> <modificadores>*
 *   <sintagma_verbal>  ::= <verbo> <complemento>*
 *   <complemento>      ::= <sintagma_nominal> | <sintagma_preposicional> | <adverbio>
 *   <sintagma_preposicional> ::= <preposicion> <sintagma_nominal>
 */

const Parser = (() => {

  // ── BNF text (for display) ──────────────────────────────────
  const BNF = `
<oracion>     ::= <sujeto> <predicado> <punt_final>
              |   <predicado> <punt_final>
              |   <interjeccion> <punt_final>?
              |   <sujeto> <predicado>

<sujeto>      ::= <sintagma_nominal>

<predicado>   ::= <sintagma_verbal>
              |   <sintagma_verbal> <complemento>*

<sintagma_nominal>  ::= <nucleo_nominal>
                    |   <determinante> <nucleo_nominal>
                    |   <pronombre>

<nucleo_nominal>    ::= <sustantivo>
                    |   <sustantivo> <adjetivo>+
                    |   <adjetivo> <sustantivo>

<sintagma_verbal>   ::= <verbo>
                    |   <adverbio>* <verbo>
                    |   <verbo> <adverbio>*

<complemento>       ::= <sintagma_nominal>
                    |   <sintagma_preposicional>
                    |   <adverbio>

<sintagma_preposicional> ::= <preposicion> <sintagma_nominal>

<conjuncion_coord>  ::= "and" | "but" | "or" | "y" | "pero" | "o"

<determinante>      ::= <articulo> | <posesivo> | <demostrativo>
                    |   <numeral>  | <indefinido>

<punt_final>        ::= "." | "!" | "?" | "¡" | "¿"

Entradas VÁLIDAS (EN):
  "The big dog runs quickly."
  "She loves music."
  "I am very happy today."
  "The teacher reads a book."

Entradas INVÁLIDAS:
  "dog runs the" → determinante al final sin sustantivo
  "quickly runs"  → sin sujeto nominal/pronominal
  "The ."         → sintagma nominal sin núcleo verbal
`;

  // ── Tipos que actúan como determinantes ──────────────────────
  const DET_TYPES = ['ARTICULO', 'DETERMINANTE', 'POSESIVO'];
  const NOUN_TYPES = ['SUSTANTIVO'];
  const VERB_TYPES = ['VERBO'];
  const ADJ_TYPES  = ['ADJETIVO'];
  const ADV_TYPES  = ['ADVERBIO'];
  const PREP_TYPES = ['PREPOSICION'];
  const PRON_TYPES = ['PRONOMBRE'];
  const CONJ_TYPES = ['CONJUNCION'];
  const PUNCT_FINAL = ['.', '!', '?', '¿', '¡'];

  /**
   * Analiza los tokens y produce:
   *   { ast, syntaxErrors }
   */
  function parse(tokens) {
    const ast    = { type: 'ORACION', children: [] };
    const errors = [];

    // Filtrar signos de puntuación para el análisis estructural
    const words    = tokens.filter(t => t.type !== 'PUNTUACION');
    const puncts   = tokens.filter(t => t.type === 'PUNTUACION');
    const hasFinal = puncts.some(p => PUNCT_FINAL.includes(p.word));

    if (tokens.length === 0) {
      errors.push({ phase: 'Sintáctico', type: 'sintactico', word: '—', line: 1, position: 0, description: 'La entrada está vacía. Se esperaba al menos un token.' });
      return { ast, syntaxErrors: errors };
    }

    // ── Regla 1: Interjección aislada ─────────────────────────
    if (words.length === 1 && words[0].type === 'INTERJECCION') {
      ast.children.push({ type: 'INTERJECCION', token: words[0] });
      return { ast, syntaxErrors: errors };
    }

    // ── Verificar si hay verbo ────────────────────────────────
    const verbIdx = words.findIndex(t => VERB_TYPES.includes(t.type));
    if (verbIdx === -1 && words.length > 1) {
      errors.push({
        phase: 'Sintáctico', type: 'sintactico',
        word: words[0].word, line: words[0].line, position: words[0].position,
        description: `No se encontró un verbo en la oración. Una oración completa requiere un predicado verbal.`
      });
    }

    // ── Construir sujeto (tokens antes del verbo) ─────────────
    const subjectTokens = verbIdx > 0 ? words.slice(0, verbIdx) : [];
    if (subjectTokens.length > 0) {
      const sNode = buildNominalPhrase(subjectTokens, errors, 'SUJETO');
      ast.children.push(sNode);
    }

    // ── Construir predicado (verbo + complementos) ────────────
    if (verbIdx !== -1) {
      const predTokens  = words.slice(verbIdx);
      const predNode    = buildVerbPhrase(predTokens, errors);
      ast.children.push(predNode);
    }

    // ── Verificar puntuación final ────────────────────────────
    if (!hasFinal && words.length > 1) {
      errors.push({
        phase: 'Sintáctico', type: 'sintactico',
        word: tokens[tokens.length - 1]?.word || '—',
        line: tokens[tokens.length - 1]?.line || 1,
        position: tokens.length,
        description: `La oración no termina con signo de puntuación final (punto, signo de exclamación o interrogación).`
      });
    }

    // ── Detectar artículo/determinante sin sustantivo ─────────
    for (let i = 0; i < words.length - 1; i++) {
      if (DET_TYPES.includes(words[i].type)) {
        const next = words[i + 1];
        if (next && PUNCT_FINAL.includes(next.word)) {
          errors.push({
            phase: 'Sintáctico', type: 'sintactico',
            word: words[i].word, line: words[i].line, position: words[i].position,
            description: `Determinante "${words[i].word}" sin sustantivo que lo acompañe.`
          });
        }
      }
    }

    return { ast, syntaxErrors: errors };
  }

  function buildNominalPhrase(tokens, errors, role = 'SINTAGMA_NOMINAL') {
    const node = { type: role, children: [] };
    let i = 0;

    // Opcional: determinante
    if (i < tokens.length && (DET_TYPES.includes(tokens[i].type) || tokens[i].type === 'CONTRACCION')) {
      node.children.push({ type: 'DETERMINANTE', token: tokens[i] });
      i++;
    }

    // Opcional: pronombre
    if (i < tokens.length && PRON_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'PRONOMBRE', token: tokens[i] });
      i++;
    }

    // Adjetivos antepuestos
    while (i < tokens.length && ADJ_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'ADJETIVO', token: tokens[i] });
      i++;
    }

    // Núcleo nominal (sustantivo)
    if (i < tokens.length && NOUN_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'SUSTANTIVO', token: tokens[i] });
      i++;
    }

    // Adjetivos pospuestos
    while (i < tokens.length && ADJ_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'ADJETIVO', token: tokens[i] });
      i++;
    }

    return node;
  }

  function buildVerbPhrase(tokens, errors) {
    const node = { type: 'PREDICADO', children: [] };
    let i = 0;

    // Adverbios preverbales
    while (i < tokens.length && ADV_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'ADVERBIO', token: tokens[i] });
      i++;
    }

    // Verbo
    if (i < tokens.length && VERB_TYPES.includes(tokens[i].type)) {
      node.children.push({ type: 'VERBO', token: tokens[i] });
      i++;
    }

    // Complementos
    while (i < tokens.length) {
      const t = tokens[i];
      if (PREP_TYPES.includes(t.type)) {
        // Sintagma preposicional
        const prep = { type: 'SINT_PREP', children: [{ type: 'PREPOSICION', token: t }] };
        i++;
        const rest = tokens.slice(i, i + 3);
        const np   = buildNominalPhrase(rest, errors);
        prep.children.push(np);
        i += rest.length;
        node.children.push(prep);
      } else if (ADV_TYPES.includes(t.type)) {
        node.children.push({ type: 'ADVERBIO', token: t });
        i++;
      } else if (NOUN_TYPES.includes(t.type) || DET_TYPES.includes(t.type) || PRON_TYPES.includes(t.type)) {
        const rest = tokens.slice(i, i + 4);
        const np   = buildNominalPhrase(rest, errors);
        node.children.push(np);
        i += rest.length;
      } else if (CONJ_TYPES.includes(t.type)) {
        node.children.push({ type: 'CONJUNCION', token: t });
        i++;
      } else {
        i++;
      }
    }

    return node;
  }

  return { parse, BNF };

})();
