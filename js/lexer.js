/**
 * LinguaComp — Analizador Léxico (Lexer)
 * ========================================
 * Convierte una cadena de texto en un arreglo de tokens clasificados.
 * Cada token tiene: { word, type, subtype, position, line, lexeme }
 */

const Lexer = (() => {

  // ────────────────────────────────────────────────────────────
  //  DICCIONARIOS  (EN)
  // ────────────────────────────────────────────────────────────
  const EN = {
    // Artículos definidos
    definite_articles: ['the'],
    // Artículos indefinidos
    indefinite_articles: ['a', 'an'],
    // Posesivos
    possessives: ['my', 'your', 'his', 'her', 'its', 'our', 'their', "mine", "yours", "his", "hers", "ours", "theirs"],
    // Demostrativos
    demonstratives: ['this', 'that', 'these', 'those'],
    // Indefinidos
    indefinite_det: ['some', 'any', 'each', 'every', 'both', 'neither', 'either', 'all', 'few', 'many', 'much', 'several', 'enough', 'more', 'most', 'other', 'another'],
    // Numerales cardinales
    cardinal_numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'hundred', 'thousand', 'million'],
    // Numerales ordinales
    ordinal_numbers: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'],
    // Pronombres personales
    personal_pronouns: ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'us', 'them'],
    // Pronombres demostrativos
    demo_pronouns: ['this', 'that', 'these', 'those'],
    // Pronombres interrogativos
    interrogative_pronouns: ['who', 'whom', 'whose', 'which', 'what'],
    // Verbos comunes
    verbs: ['is','are','was','were','be','been','being','have','has','had','do','does','did','will','would','shall','should','may','might','must','can','could','go','goes','went','gone','run','runs','ran','walk','walks','walked','talk','talks','talked','say','says','said','think','thinks','thought','know','knows','knew','see','sees','saw','come','comes','came','get','gets','got','give','gives','gave','take','takes','took','look','looks','looked','want','wants','wanted','use','uses','used','find','finds','found','make','makes','made','like','likes','liked','help','helps','helped','play','plays','played','work','works','worked','live','lives','lived','feel','feels','felt','eat','eats','ate','drink','drinks','drank','read','reads','write','writes','wrote','buy','buys','bought','sell','sells','sold','love','loves','loved','need','needs','needed','bring','brings','brought','put','puts','start','starts','started','stop','stops','stopped','happen','happens','happened','show','shows','showed','hear','hears','heard','carry','carries','carried','call','calls','called','turn','turns','turned','move','moves','moved','sit','sits','sat','stand','stands','stood','leave','leaves','left','open','opens','opened','close','closes','closed','sleep','sleeps','slept','jump','jumps','jumped','fly','flies','flew','swim','swims','swam','study','studies','studied','learn','learns','learned','teach','teaches','taught','travel','travels','traveled','return','returns','returned'],
    // Adverbios de tiempo
    adv_time: ['now', 'then', 'today', 'yesterday', 'tomorrow', 'soon', 'already', 'still', 'yet', 'always', 'never', 'often', 'sometimes', 'usually', 'recently', 'later', 'before', 'after', 'early', 'late', 'finally', 'again', 'once', 'twice', 'daily', 'weekly'],
    // Adverbios de lugar
    adv_place: ['here', 'there', 'everywhere', 'nowhere', 'somewhere', 'anywhere', 'near', 'far', 'away', 'inside', 'outside', 'above', 'below', 'around', 'nearby', 'back', 'forward', 'home', 'abroad', 'upstairs', 'downstairs'],
    // Adverbios de cantidad
    adv_quantity: ['very', 'quite', 'rather', 'enough', 'too', 'almost', 'nearly', 'extremely', 'slightly', 'completely', 'totally', 'absolutely', 'partly', 'barely', 'hardly', 'just', 'only', 'even', 'so', 'less', 'least', 'more', 'most', 'approximately'],
    // Adverbios de modo
    adv_manner: ['quickly', 'slowly', 'carefully', 'happily', 'sadly', 'well', 'badly', 'easily', 'hard', 'fast', 'clearly', 'quietly', 'loudly', 'softly', 'nicely', 'correctly', 'suddenly', 'immediately', 'directly', 'properly', 'gently', 'roughly', 'freely', 'closely'],
    // Adverbios de afirmación
    adv_affirmation: ['yes', 'indeed', 'certainly', 'definitely', 'surely', 'truly', 'absolutely', 'exactly', 'right', 'correct', 'obviously', 'clearly', 'apparently'],
    // Adverbios de negación
    adv_negation: ['no', 'not', "n't", 'never', 'neither', 'nor', 'hardly', 'scarcely', 'barely'],
    // Adverbios de duda
    adv_doubt: ['maybe', 'perhaps', 'probably', 'possibly', 'seemingly', 'apparently', 'presumably'],
    // Preposiciones
    prepositions: ['in', 'on', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'into', 'onto', 'out', 'off', 'over', 'under', 'around', 'along', 'behind', 'beyond', 'near', 'within', 'without', 'across', 'toward', 'beside', 'among', 'past', 'inside', 'outside', 'upon'],
    // Conjunciones coordinantes copulativas
    conj_copulative: ['and', 'both', 'not only', 'but also'],
    // Conjunciones coordinantes adversativas
    conj_adversative: ['but', 'yet', 'however', 'nevertheless', 'still', 'although'],
    // Conjunciones coordinantes disyuntivas
    conj_disjunctive: ['or', 'nor', 'either', 'otherwise', 'else'],
    // Conjunciones coordinantes distributivas
    conj_distributive: ['whether', 'both'],
    // Conjunciones subordinantes condicionales
    conj_conditional: ['if', 'unless', 'provided', 'as long as', 'in case'],
    // Conjunciones subordinantes causales
    conj_causal: ['because', 'since', 'as', 'due to', 'owing to'],
    // Conjunciones subordinantes finales
    conj_final: ['so that', 'in order to', 'to'],
    // Conjunciones subordinantes comparativas
    conj_comparative: ['than', 'as'],
    // Conjunciones subordinantes concesivas
    conj_concessive: ['although', 'though', 'even though', 'despite', 'in spite of'],
    // Conjunciones subordinantes consecutivas
    conj_consecutive: ['so', 'therefore', 'thus', 'consequently', 'hence'],
    // Interjecciones
    interjections: ['oh', 'wow', 'hey', 'oops', 'ouch', 'ah', 'uh', 'hmm', 'yay', 'hurray', 'alas', 'bravo'],
    // Adjetivos calificativos
    adjectives: ['big', 'small', 'large', 'little', 'good', 'bad', 'great', 'new', 'old', 'young', 'high', 'low', 'long', 'short', 'hot', 'cold', 'warm', 'cool', 'fast', 'slow', 'hard', 'soft', 'easy', 'difficult', 'happy', 'sad', 'beautiful', 'ugly', 'smart', 'stupid', 'rich', 'poor', 'strong', 'weak', 'thin', 'fat', 'bright', 'dark', 'clean', 'dirty', 'funny', 'serious', 'important', 'free', 'full', 'empty', 'heavy', 'light', 'loud', 'quiet', 'nice', 'kind', 'mean', 'brave', 'tired', 'busy', 'ready', 'sure', 'true', 'false', 'open', 'closed', 'alive', 'dead', 'late', 'early', 'right', 'wrong', 'similar', 'different', 'popular', 'famous', 'normal', 'strange', 'simple', 'complex', 'safe', 'dangerous', 'lucky', 'careful', 'red', 'blue', 'green', 'yellow', 'white', 'black', 'purple', 'orange', 'pink', 'brown', 'gray', 'golden', 'silver'],
    // Sustantivos comunes
    nouns: ['dog', 'cat', 'house', 'car', 'man', 'woman', 'child', 'boy', 'girl', 'person', 'people', 'family', 'friend', 'student', 'teacher', 'doctor', 'animal', 'bird', 'fish', 'tree', 'flower', 'water', 'fire', 'earth', 'air', 'sky', 'sun', 'moon', 'star', 'day', 'night', 'time', 'year', 'month', 'week', 'hour', 'minute', 'second', 'city', 'country', 'world', 'school', 'work', 'home', 'room', 'door', 'window', 'book', 'paper', 'pen', 'phone', 'computer', 'food', 'water', 'milk', 'bread', 'coffee', 'tea', 'apple', 'banana', 'money', 'heart', 'mind', 'body', 'hand', 'eye', 'face', 'head', 'voice', 'life', 'love', 'truth', 'way', 'place', 'thing', 'part', 'fact', 'idea', 'word', 'name', 'number', 'story', 'game', 'music', 'sport', 'park', 'street', 'road', 'bridge', 'river', 'mountain', 'forest', 'garden', 'table', 'chair', 'bed', 'box', 'bag', 'key', 'letter', 'picture', 'color', 'light', 'sound', 'point', 'problem', 'answer', 'question', 'reason', 'result', 'process', 'system', 'program', 'language', 'sentence', 'word', 'letter', 'class', 'group', 'team', 'king', 'queen', 'horse', 'cow', 'chicken', 'pig', 'sheep', 'rabbit', 'mouse', 'lion', 'tiger', 'elephant', 'truck', 'bus', 'train', 'plane', 'ship', 'boat']
  };

  // ────────────────────────────────────────────────────────────
  //  DICCIONARIOS  (ES)
  // ────────────────────────────────────────────────────────────
  const ES = {
    definite_articles: ['el', 'la', 'los', 'las', 'lo'],
    indefinite_articles: ['un', 'una', 'unos', 'unas'],
    possessives: ['mi', 'tu', 'su', 'nuestro', 'nuestra', 'nuestros', 'nuestras', 'vuestro', 'vuestra', 'vuestros', 'vuestras', 'mis', 'tus', 'sus', 'mío', 'tuyo', 'suyo'],
    demonstratives: ['este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella', 'aquellos', 'aquellas'],
    indefinite_det: ['algún', 'alguno', 'alguna', 'algunos', 'algunas', 'ningún', 'ninguno', 'ninguna', 'todo', 'toda', 'todos', 'todas', 'cada', 'varios', 'varias', 'cierto', 'cierta', 'poco', 'poca', 'pocos', 'pocas', 'mucho', 'mucha', 'muchos', 'muchas', 'otro', 'otra', 'otros', 'otras', 'ambos', 'cualquier', 'cualquiera'],
    cardinal_numbers: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'cien', 'mil', 'millón'],
    ordinal_numbers: ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'],
    personal_pronouns: ['yo', 'tú', 'él', 'ella', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'usted', 'ustedes', 'me', 'te', 'se', 'le', 'lo', 'la', 'les', 'nos', 'os'],
    demo_pronouns: ['este', 'esta', 'esto', 'ese', 'esa', 'eso', 'aquel', 'aquello'],
    interrogative_pronouns: ['quién', 'quiénes', 'qué', 'cuál', 'cuáles', 'cuánto', 'cuánta', 'cuántos', 'cuántas'],
    verbs: ['ser','estar','tener','hacer','ir','poder','saber','querer','llegar','pasar','deber','poner','parecer','quedar','creer','hablar','llevar','dejar','seguir','encontrar','llamar','venir','pensar','salir','volver','tomar','conocer','vivir','sentir','tratar','mirar','contar','empezar','esperar','buscar','existir','entrar','trabajar','escribir','perder','producir','ocurrir','entender','pedir','recibir','recordar','terminar','permitir','aparecer','conseguir','comenzar','servir','sacar','necesitar','mantener','resultar','leer','caer','cambiar','presentar','crear','abrir','considerar','oír','puede','queda','tienen','dan','van','son','está','tiene','hace','dice','viene','sale','parece','quiere','sabe','puede','debe','juega','corre','camina','come','bebe','duerme','escribe','lee','estudia','trabaja','vive','siente','ama','necesita','ayuda','mueve','compra','vende','trae','lleva'],
    adv_time: ['ahora', 'entonces', 'hoy', 'ayer', 'mañana', 'pronto', 'ya', 'todavía', 'siempre', 'nunca', 'a veces', 'normalmente', 'recientemente', 'después', 'antes', 'temprano', 'tarde', 'finalmente', 'otra vez', 'una vez', 'diariamente', 'semanalmente', 'últimamente'],
    adv_place: ['aquí', 'allí', 'allá', 'acá', 'ahí', 'en todas partes', 'en ningún lugar', 'en algún lugar', 'cerca', 'lejos', 'arriba', 'abajo', 'afuera', 'dentro', 'alrededor', 'detrás', 'delante', 'enfrente', 'abajo', 'arriba'],
    adv_quantity: ['muy', 'bastante', 'demasiado', 'casi', 'apenas', 'completamente', 'totalmente', 'absolutamente', 'parcialmente', 'extremadamente', 'ligeramente', 'solo', 'incluso', 'tan', 'menos', 'más', 'aproximadamente'],
    adv_manner: ['rápidamente', 'lentamente', 'cuidadosamente', 'felizmente', 'tristemente', 'bien', 'mal', 'fácilmente', 'claramente', 'tranquilamente', 'suavemente', 'amablemente', 'correctamente', 'directamente', 'libremente'],
    adv_affirmation: ['sí', 'ciertamente', 'definitivamente', 'seguramente', 'verdaderamente', 'absolutamente', 'exactamente', 'claro', 'obvio', 'obviamente'],
    adv_negation: ['no', 'nunca', 'jamás', 'tampoco', 'ni'],
    adv_doubt: ['quizá', 'quizás', 'tal vez', 'posiblemente', 'probablemente', 'acaso'],
    prepositions: ['en', 'de', 'a', 'con', 'por', 'para', 'sin', 'sobre', 'entre', 'tras', 'ante', 'bajo', 'desde', 'hasta', 'hacia', 'según', 'mediante', 'durante', 'contra', 'frente', 'junto'],
    conj_copulative: ['y', 'e', 'ni'],
    conj_adversative: ['pero', 'sino', 'mas', 'aunque', 'sin embargo', 'no obstante'],
    conj_disjunctive: ['o', 'u', 'o bien', 'bien'],
    conj_conditional: ['si', 'siempre que', 'con tal que', 'a menos que'],
    conj_causal: ['porque', 'pues', 'ya que', 'puesto que', 'dado que', 'como'],
    conj_final: ['para que', 'a fin de que', 'con el fin de'],
    conj_comparative: ['que', 'como', 'tanto como'],
    conj_concessive: ['aunque', 'a pesar de', 'si bien', 'por más que'],
    conj_consecutive: ['así que', 'por tanto', 'por eso', 'entonces', 'por consiguiente'],
    conj_distributive: ['ya', 'ora', 'sea', 'bien'],
    interjections: ['oh', 'ay', 'oye', 'hola', 'adiós', 'bravo', 'vaya', 'uf', 'eh', 'caramba', 'caray'],
    adjectives: ['grande', 'pequeño', 'pequeña', 'bueno', 'buena', 'malo', 'mala', 'nuevo', 'nueva', 'viejo', 'vieja', 'joven', 'alto', 'alta', 'bajo', 'baja', 'largo', 'larga', 'corto', 'corta', 'rápido', 'rápida', 'lento', 'lenta', 'fuerte', 'débil', 'feliz', 'triste', 'bonito', 'bonita', 'feo', 'fea', 'listo', 'lista', 'rico', 'rica', 'pobre', 'limpio', 'limpia', 'sucio', 'sucia', 'lleno', 'llena', 'vacío', 'vacía', 'pesado', 'pesada', 'ligero', 'ligera', 'importante', 'interesante', 'difícil', 'fácil', 'peligroso', 'peligrosa', 'seguro', 'segura', 'rojo', 'roja', 'azul', 'verde', 'amarillo', 'amarilla', 'blanco', 'blanca', 'negro', 'negra', 'morado', 'morada', 'naranja', 'rosado', 'rosada', 'marrón', 'gris', 'dorado', 'plateado', 'caliente', 'frío', 'fría', 'cálido', 'cálida'],
    contractions: ['al', 'del'],
    nouns: ['perro', 'gato', 'casa', 'carro', 'coche', 'hombre', 'mujer', 'niño', 'niña', 'persona', 'gente', 'familia', 'amigo', 'amiga', 'estudiante', 'maestro', 'maestra', 'doctor', 'animal', 'pájaro', 'pez', 'árbol', 'flor', 'agua', 'fuego', 'tierra', 'aire', 'cielo', 'sol', 'luna', 'estrella', 'día', 'noche', 'tiempo', 'año', 'mes', 'semana', 'hora', 'minuto', 'segundo', 'ciudad', 'país', 'mundo', 'escuela', 'trabajo', 'hogar', 'habitación', 'puerta', 'ventana', 'libro', 'papel', 'bolígrafo', 'teléfono', 'computadora', 'comida', 'leche', 'pan', 'café', 'té', 'manzana', 'plátano', 'dinero', 'corazón', 'mente', 'cuerpo', 'mano', 'ojo', 'cara', 'cabeza', 'voz', 'vida', 'amor', 'verdad', 'camino', 'lugar', 'cosa', 'parte', 'hecho', 'idea', 'palabra', 'nombre', 'número', 'historia', 'juego', 'música', 'deporte', 'parque', 'calle', 'carretera', 'puente', 'río', 'montaña', 'bosque', 'jardín', 'mesa', 'silla', 'cama', 'caja', 'bolsa', 'llave', 'carta', 'imagen', 'color', 'luz', 'sonido', 'problema', 'respuesta', 'pregunta', 'razón', 'resultado', 'proceso', 'sistema', 'programa', 'idioma', 'oración', 'clase', 'grupo', 'equipo', 'caballo', 'vaca', 'pollo', 'cerdo', 'oveja', 'conejo', 'ratón', 'león', 'tigre', 'elefante', 'camión', 'autobús', 'tren', 'avión', 'barco', 'bote']
  };

  // ────────────────────────────────────────────────────────────
  //  FUNCIONES DE CLASIFICACIÓN
  // ────────────────────────────────────────────────────────────

  /**
   * Reglas de expresiones regulares para patrones léxicos
   */
  const REGEX_PATTERNS = {
    number:      /^\d+(\.\d+)?$/,
    ordinal_en:  /^\d+(st|nd|rd|th)$/i,
    ordinal_es:  /^\d+[ºª]$/,
    email:       /^[\w.+-]+@[\w-]+\.[\w.]+$/,
    url:         /^https?:\/\//i,
    contraction: /^(al|del)$/i,                          // contracciones españolas
    punct:       /^[.,;:!?¿¡()\[\]{}"'\-–—\/\\@#%&*+=<>|~`^]$/,
    word:        /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ']+$/,
    whitespace:  /^\s+$/
  };

  function classifyEN(w) {
    const lw = w.toLowerCase();
    if (EN.definite_articles.includes(lw))       return { type: 'ARTICULO',      subtype: 'Definido' };
    if (EN.indefinite_articles.includes(lw))     return { type: 'ARTICULO',      subtype: 'Indefinido' };
    if (EN.possessives.includes(lw))             return { type: 'DETERMINANTE',  subtype: 'Posesivo' };
    if (EN.demonstratives.includes(lw))          return { type: 'DETERMINANTE',  subtype: 'Demostrativo' };
    if (EN.interrogative_pronouns.includes(lw))  return { type: 'PRONOMBRE',     subtype: 'Interrogativo' };
    if (EN.personal_pronouns.includes(lw))       return { type: 'PRONOMBRE',     subtype: 'Personal' };
    if (EN.cardinal_numbers.includes(lw))        return { type: 'DETERMINANTE',  subtype: 'Numeral cardinal' };
    if (EN.ordinal_numbers.includes(lw))         return { type: 'DETERMINANTE',  subtype: 'Numeral ordinal' };
    if (EN.indefinite_det.includes(lw))          return { type: 'DETERMINANTE',  subtype: 'Indefinido' };
    if (EN.verbs.includes(lw))                   return { type: 'VERBO',         subtype: 'Conjugado' };
    if (EN.adv_time.includes(lw))                return { type: 'ADVERBIO',      subtype: 'Tiempo' };
    if (EN.adv_place.includes(lw))               return { type: 'ADVERBIO',      subtype: 'Lugar' };
    if (EN.adv_quantity.includes(lw))            return { type: 'ADVERBIO',      subtype: 'Cantidad' };
    if (EN.adv_manner.includes(lw))              return { type: 'ADVERBIO',      subtype: 'Modo' };
    if (EN.adv_affirmation.includes(lw))         return { type: 'ADVERBIO',      subtype: 'Afirmación' };
    if (EN.adv_negation.includes(lw))            return { type: 'ADVERBIO',      subtype: 'Negación' };
    if (EN.adv_doubt.includes(lw))               return { type: 'ADVERBIO',      subtype: 'Duda' };
    if (EN.prepositions.includes(lw))            return { type: 'PREPOSICION',   subtype: '—' };
    if (EN.conj_copulative.includes(lw))         return { type: 'CONJUNCION',    subtype: 'Coord. copulativa' };
    if (EN.conj_adversative.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Coord. adversativa' };
    if (EN.conj_disjunctive.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Coord. disyuntiva' };
    if (EN.conj_conditional.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. condicional' };
    if (EN.conj_causal.includes(lw))             return { type: 'CONJUNCION',    subtype: 'Sub. causal' };
    if (EN.conj_final.includes(lw))              return { type: 'CONJUNCION',    subtype: 'Sub. final' };
    if (EN.conj_comparative.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. comparativa' };
    if (EN.conj_concessive.includes(lw))         return { type: 'CONJUNCION',    subtype: 'Sub. concesiva' };
    if (EN.conj_consecutive.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. consecutiva' };
    if (EN.interjections.includes(lw))           return { type: 'INTERJECCION',  subtype: '—' };
    if (EN.adjectives.includes(lw))              return { type: 'ADJETIVO',      subtype: 'Calificativo' };
    if (EN.nouns.includes(lw))                   return { type: 'SUSTANTIVO',    subtype: 'Común' };
    if (REGEX_PATTERNS.number.test(w))           return { type: 'DETERMINANTE',  subtype: 'Numeral cardinal' };
    if (REGEX_PATTERNS.ordinal_en.test(w))       return { type: 'DETERMINANTE',  subtype: 'Numeral ordinal' };
    return { type: 'DESCONOCIDO', subtype: 'No identificado' };
  }

  function classifyES(w) {
    const lw = w.toLowerCase();
    if (ES.contractions.includes(lw))            return { type: 'CONTRACCION',   subtype: 'Contracción' };
    if (ES.definite_articles.includes(lw))       return { type: 'ARTICULO',      subtype: 'Definido' };
    if (ES.indefinite_articles.includes(lw))     return { type: 'ARTICULO',      subtype: 'Indefinido' };
    if (ES.possessives.includes(lw))             return { type: 'DETERMINANTE',  subtype: 'Posesivo' };
    if (ES.demonstratives.includes(lw))          return { type: 'DETERMINANTE',  subtype: 'Demostrativo' };
    if (ES.interrogative_pronouns.includes(lw))  return { type: 'PRONOMBRE',     subtype: 'Interrogativo' };
    if (ES.personal_pronouns.includes(lw))       return { type: 'PRONOMBRE',     subtype: 'Personal' };
    if (ES.cardinal_numbers.includes(lw))        return { type: 'DETERMINANTE',  subtype: 'Numeral cardinal' };
    if (ES.ordinal_numbers.includes(lw))         return { type: 'DETERMINANTE',  subtype: 'Numeral ordinal' };
    if (ES.indefinite_det.includes(lw))          return { type: 'DETERMINANTE',  subtype: 'Indefinido' };
    if (ES.verbs.includes(lw))                   return { type: 'VERBO',         subtype: 'Conjugado' };
    if (ES.adv_time.includes(lw))                return { type: 'ADVERBIO',      subtype: 'Tiempo' };
    if (ES.adv_place.includes(lw))               return { type: 'ADVERBIO',      subtype: 'Lugar' };
    if (ES.adv_quantity.includes(lw))            return { type: 'ADVERBIO',      subtype: 'Cantidad' };
    if (ES.adv_manner.includes(lw))              return { type: 'ADVERBIO',      subtype: 'Modo' };
    if (ES.adv_affirmation.includes(lw))         return { type: 'ADVERBIO',      subtype: 'Afirmación' };
    if (ES.adv_negation.includes(lw))            return { type: 'ADVERBIO',      subtype: 'Negación' };
    if (ES.adv_doubt.includes(lw))               return { type: 'ADVERBIO',      subtype: 'Duda' };
    if (ES.prepositions.includes(lw))            return { type: 'PREPOSICION',   subtype: '—' };
    if (ES.conj_copulative.includes(lw))         return { type: 'CONJUNCION',    subtype: 'Coord. copulativa' };
    if (ES.conj_adversative.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Coord. adversativa' };
    if (ES.conj_disjunctive.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Coord. disyuntiva' };
    if (ES.conj_conditional.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. condicional' };
    if (ES.conj_causal.includes(lw))             return { type: 'CONJUNCION',    subtype: 'Sub. causal' };
    if (ES.conj_final.includes(lw))              return { type: 'CONJUNCION',    subtype: 'Sub. final' };
    if (ES.conj_comparative.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. comparativa' };
    if (ES.conj_concessive.includes(lw))         return { type: 'CONJUNCION',    subtype: 'Sub. concesiva' };
    if (ES.conj_consecutive.includes(lw))        return { type: 'CONJUNCION',    subtype: 'Sub. consecutiva' };
    if (ES.conj_distributive.includes(lw))       return { type: 'CONJUNCION',    subtype: 'Coord. distributiva' };
    if (ES.interjections.includes(lw))           return { type: 'INTERJECCION',  subtype: '—' };
    if (ES.adjectives.includes(lw))              return { type: 'ADJETIVO',      subtype: 'Calificativo' };
    if (ES.nouns.includes(lw))                   return { type: 'SUSTANTIVO',    subtype: 'Común' };
    if (REGEX_PATTERNS.number.test(w))           return { type: 'DETERMINANTE',  subtype: 'Numeral cardinal' };
    if (REGEX_PATTERNS.ordinal_es.test(w))       return { type: 'DETERMINANTE',  subtype: 'Numeral ordinal' };
    return { type: 'DESCONOCIDO', subtype: 'No identificado' };
  }

  // ────────────────────────────────────────────────────────────
  //  TOKENIZADOR PRINCIPAL
  // ────────────────────────────────────────────────────────────

  /**
   * Tokeniza el texto de entrada.
   * @param {string} text   - texto de entrada
   * @param {string} lang   - 'en' | 'es'
   * @returns {Array}       - arreglo de objetos token
   */
  function tokenize(text, lang = 'en') {
    const tokens = [];
    const errors = [];
    const lines = text.split('\n');

    lines.forEach((line, lineIndex) => {
      // Dividir la línea en palabras y signos de puntuación
      const raw = line.match(/[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ']+|[\d]+(?:[.,]\d+)?|[^\s\w]/g) || [];
      let colPos = 0;

      raw.forEach((rawWord, idx) => {
        const word = rawWord;
        const lw   = word.toLowerCase();

        // Signos de puntuación
        if (REGEX_PATTERNS.punct.test(word)) {
          tokens.push({
            word,
            lexeme:    word,
            type:      'PUNTUACION',
            subtype:   getPunctSubtype(word),
            line:      lineIndex + 1,
            position:  idx + 1,
            lang
          });
          return;
        }

        // Números
        if (REGEX_PATTERNS.number.test(word)) {
          tokens.push({
            word,
            lexeme:    word,
            type:      'DETERMINANTE',
            subtype:   'Numeral cardinal',
            line:      lineIndex + 1,
            position:  idx + 1,
            lang
          });
          return;
        }

        // Clasificar según idioma
        let classification;
        if (lang === 'en') {
          classification = classifyEN(word);
        } else {
          classification = classifyES(word);
        }

        const token = {
          word,
          lexeme:    word.toLowerCase(),
          type:      classification.type,
          subtype:   classification.subtype,
          line:      lineIndex + 1,
          position:  idx + 1,
          lang
        };
        tokens.push(token);

        // Error léxico si la palabra no fue reconocida
        if (classification.type === 'DESCONOCIDO') {
          errors.push({
            phase:       'Léxico',
            type:        'lexico',
            word,
            line:        lineIndex + 1,
            position:    idx + 1,
            description: `Palabra "${word}" no reconocida en el diccionario ${lang === 'en' ? 'inglés' : 'español'}. Puede ser un nombre propio, un término técnico o un error de escritura.`
          });
        }

        // Detectar si hay caracteres no permitidos en palabras
        if (word.match(/[0-9]/) && word.match(/[a-zA-Z]/)) {
          errors.push({
            phase:       'Léxico',
            type:        'lexico',
            word,
            line:        lineIndex + 1,
            position:    idx + 1,
            description: `Token mixto "${word}": mezcla de dígitos y letras no está permitida.`
          });
        }
      });
    });

    return { tokens, lexErrors: errors };
  }

  function getPunctSubtype(p) {
    if (['.', '!', '?', '¿', '¡'].includes(p)) return 'Final de oración';
    if ([',', ';', ':'].includes(p))            return 'Separador';
    if (['(', ')', '[', ']', '{', '}'].includes(p)) return 'Paréntesis';
    if (['"', "'"].includes(p))                 return 'Comilla';
    if (['-', '–', '—'].includes(p))            return 'Guión';
    return 'Signo';
  }

  // Exponer las listas para uso externo (traductor)
  return { tokenize, EN, ES, REGEX_PATTERNS };

})();
