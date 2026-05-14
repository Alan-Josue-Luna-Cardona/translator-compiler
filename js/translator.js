/**
 * LinguaComp — Módulo de Traducción (Síntesis)
 * ==============================================
 * Traduce palabra por palabra usando diccionarios bilingües.
 * Solo se activa si no hay errores léxicos ni sintácticos graves.
 */

const Translator = (() => {

  // ── Diccionario EN → ES ──────────────────────────────────────
  const EN_TO_ES = {
    // Artículos
    'the':'el','a':'un','an':'un',
    // Pronombres personales
    'i':'yo','you':'tú','he':'él','she':'ella','it':'',
    'we':'nosotros','they':'ellos','me':'me','him':'le',
    'us':'nos','them':'les',
    // Demostrativos / Posesivos
    'my':'mi','your':'tu','his':'su','her':'su','our':'nuestro','their':'su',
    'this':'este','that':'ese','these':'estos','those':'esos',
    // Indefinidos
    'some':'algunos','any':'cualquier','each':'cada','every':'cada',
    'all':'todo','many':'muchos','few':'pocos','much':'mucho','several':'varios',
    'another':'otro','other':'otro',
    // Números
    'one':'uno','two':'dos','three':'tres','four':'cuatro','five':'cinco',
    'six':'seis','seven':'siete','eight':'ocho','nine':'nueve','ten':'diez',
    'first':'primero','second':'segundo','third':'tercero',
    // Verbos
    'is':'es','are':'son','was':'era','were':'eran',
    'be':'ser','been':'sido','being':'siendo',
    'have':'tener','has':'tiene','had':'tenía',
    'do':'hacer','does':'hace','did':'hizo',
    'will':'','would':'','shall':'','should':'debería',
    'can':'puede','could':'podría','may':'puede','might':'podría','must':'debe',
    'go':'ir','goes':'va','went':'fue','gone':'ido',
    'run':'correr','runs':'corre','ran':'corrió',
    'walk':'caminar','walks':'camina','walked':'caminó',
    'talk':'hablar','talks':'habla','talked':'habló',
    'say':'decir','says':'dice','said':'dijo',
    'think':'pensar','thinks':'piensa','thought':'pensó',
    'know':'saber','knows':'sabe','knew':'supo',
    'see':'ver','sees':'ve','saw':'vio',
    'come':'venir','comes':'viene','came':'vino',
    'get':'obtener','gets':'obtiene','got':'obtuvo',
    'give':'dar','gives':'da','gave':'dio',
    'take':'tomar','takes':'toma','took':'tomó',
    'look':'mirar','looks':'mira','looked':'miró',
    'want':'querer','wants':'quiere','wanted':'quería',
    'use':'usar','uses':'usa','used':'usó',
    'find':'encontrar','finds':'encuentra','found':'encontró',
    'make':'hacer','makes':'hace','made':'hizo',
    'like':'gustar','likes':'gusta','liked':'gustó',
    'help':'ayudar','helps':'ayuda','helped':'ayudó',
    'play':'jugar','plays':'juega','played':'jugó',
    'work':'trabajar','works':'trabaja','worked':'trabajó',
    'live':'vivir','lives':'vive','lived':'vivió',
    'feel':'sentir','feels':'siente','felt':'sintió',
    'eat':'comer','eats':'come','ate':'comió',
    'drink':'beber','drinks':'bebe','drank':'bebió',
    'read':'leer','reads':'lee','write':'escribir','writes':'escribe','wrote':'escribió',
    'love':'amar','loves':'ama','loved':'amó',
    'need':'necesitar','needs':'necesita','needed':'necesitaba',
    'bring':'traer','brings':'trae','brought':'trajo',
    'start':'empezar','starts':'empieza','started':'empezó',
    'stop':'parar','stops':'para','stopped':'paró',
    'show':'mostrar','shows':'muestra','showed':'mostró',
    'hear':'oír','hears':'oye','heard':'oyó',
    'call':'llamar','calls':'llama','called':'llamó',
    'sleep':'dormir','sleeps':'duerme','slept':'durmió',
    'jump':'saltar','jumps':'salta','jumped':'saltó',
    'fly':'volar','flies':'vuela','flew':'voló',
    'swim':'nadar','swims':'nada','swam':'nadó',
    'study':'estudiar','studies':'estudia','studied':'estudió',
    'learn':'aprender','learns':'aprende','learned':'aprendió',
    'teach':'enseñar','teaches':'enseña','taught':'enseñó',
    'travel':'viajar','travels':'viaja','traveled':'viajó',
    'return':'regresar','returns':'regresa','returned':'regresó',
    // Adjetivos
    'big':'grande','small':'pequeño','large':'grande','little':'pequeño',
    'good':'bueno','bad':'malo','great':'excelente','new':'nuevo','old':'viejo',
    'young':'joven','high':'alto','low':'bajo','long':'largo','short':'corto',
    'hot':'caliente','cold':'frío','warm':'cálido','cool':'fresco',
    'fast':'rápido','slow':'lento','hard':'duro','soft':'suave',
    'easy':'fácil','difficult':'difícil',
    'happy':'feliz','sad':'triste','beautiful':'hermoso','ugly':'feo',
    'smart':'inteligente','rich':'rico','poor':'pobre',
    'strong':'fuerte','weak':'débil','thin':'delgado','fat':'gordo',
    'bright':'brillante','dark':'oscuro','clean':'limpio','dirty':'sucio',
    'funny':'gracioso','serious':'serio','important':'importante',
    'full':'lleno','empty':'vacío','heavy':'pesado','light':'ligero',
    'loud':'ruidoso','quiet':'tranquilo','nice':'agradable','kind':'amable',
    'brave':'valiente','tired':'cansado','busy':'ocupado','ready':'listo',
    'true':'verdadero','false':'falso','right':'correcto','wrong':'incorrecto',
    'popular':'popular','famous':'famoso','normal':'normal','strange':'extraño',
    'simple':'simple','complex':'complejo','safe':'seguro','dangerous':'peligroso',
    'lucky':'afortunado','careful':'cuidadoso',
    'red':'rojo','blue':'azul','green':'verde','yellow':'amarillo',
    'white':'blanco','black':'negro','purple':'morado','orange':'naranja',
    'pink':'rosado','brown':'marrón','gray':'gris','golden':'dorado','silver':'plateado',
    // Adverbios
    'quickly':'rápidamente','slowly':'lentamente','carefully':'cuidadosamente',
    'happily':'felizmente','sadly':'tristemente','well':'bien','badly':'mal',
    'easily':'fácilmente','clearly':'claramente','quietly':'tranquilamente',
    'loudly':'ruidosamente','now':'ahora','then':'entonces','today':'hoy',
    'yesterday':'ayer','tomorrow':'mañana','soon':'pronto','already':'ya',
    'still':'todavía','yet':'aún','always':'siempre','never':'nunca',
    'often':'a menudo','sometimes':'a veces','usually':'normalmente',
    'recently':'recientemente','later':'después','before':'antes','after':'después',
    'early':'temprano','late':'tarde','finally':'finalmente','again':'otra vez',
    'here':'aquí','there':'allí','everywhere':'en todas partes','nowhere':'en ningún lugar',
    'near':'cerca','far':'lejos','away':'lejos','inside':'adentro','outside':'afuera',
    'above':'arriba','below':'abajo','around':'alrededor','very':'muy',
    'quite':'bastante','too':'demasiado','almost':'casi','nearly':'casi',
    'extremely':'extremadamente','completely':'completamente','totally':'totalmente',
    'just':'solo','only':'solo','even':'incluso','so':'tan','yes':'sí','no':'no',
    'not':'no','maybe':'quizás','perhaps':'tal vez','probably':'probablemente',
    // Preposiciones
    'in':'en','on':'en','at':'en','by':'por','for':'para','with':'con',
    'about':'sobre','against':'contra','between':'entre','through':'a través de',
    'during':'durante','to':'a','from':'de','up':'arriba','down':'abajo',
    'into':'dentro de','over':'sobre','under':'debajo','across':'a través de',
    'without':'sin','among':'entre','beside':'junto a','near':'cerca de',
    'behind':'detrás de','beyond':'más allá de',
    // Conjunciones
    'and':'y','but':'pero','or':'o','nor':'ni','so':'así que',
    'because':'porque','since':'ya que','if':'si','although':'aunque',
    'though':'aunque','while':'mientras','when':'cuando','where':'donde',
    'than':'que','as':'como','that':'que',
    // Sustantivos
    'dog':'perro','cat':'gato','house':'casa','car':'carro','man':'hombre',
    'woman':'mujer','child':'niño','boy':'niño','girl':'niña',
    'person':'persona','people':'gente','family':'familia','friend':'amigo',
    'student':'estudiante','teacher':'maestro','doctor':'doctor',
    'animal':'animal','bird':'pájaro','fish':'pez','tree':'árbol','flower':'flor',
    'water':'agua','fire':'fuego','earth':'tierra','air':'aire',
    'sky':'cielo','sun':'sol','moon':'luna','star':'estrella',
    'day':'día','night':'noche','time':'tiempo','year':'año','month':'mes',
    'week':'semana','hour':'hora','minute':'minuto','second':'segundo',
    'city':'ciudad','country':'país','world':'mundo','school':'escuela',
    'work':'trabajo','home':'hogar','room':'habitación','door':'puerta',
    'window':'ventana','book':'libro','paper':'papel','pen':'bolígrafo',
    'phone':'teléfono','computer':'computadora','food':'comida',
    'milk':'leche','bread':'pan','coffee':'café','tea':'té',
    'apple':'manzana','banana':'plátano','money':'dinero',
    'heart':'corazón','mind':'mente','body':'cuerpo','hand':'mano',
    'eye':'ojo','face':'cara','head':'cabeza','voice':'voz',
    'life':'vida','love':'amor','truth':'verdad','way':'camino',
    'place':'lugar','thing':'cosa','part':'parte','fact':'hecho',
    'idea':'idea','word':'palabra','name':'nombre','number':'número',
    'story':'historia','game':'juego','music':'música','sport':'deporte',
    'park':'parque','street':'calle','road':'carretera',
    'river':'río','mountain':'montaña','forest':'bosque','garden':'jardín',
    'table':'mesa','chair':'silla','bed':'cama','box':'caja','bag':'bolsa',
    'key':'llave','letter':'carta','picture':'imagen','color':'color',
    'light':'luz','sound':'sonido','problem':'problema','answer':'respuesta',
    'question':'pregunta','reason':'razón','result':'resultado',
    'horse':'caballo','cow':'vaca','chicken':'pollo','pig':'cerdo',
    'sheep':'oveja','rabbit':'conejo','mouse':'ratón','lion':'león',
    'tiger':'tigre','elephant':'elefante',
    'truck':'camión','bus':'autobús','train':'tren','plane':'avión',
    'ship':'barco','boat':'bote','bridge':'puente',
    'language':'idioma','sentence':'oración','class':'clase',
    'group':'grupo','team':'equipo','king':'rey','queen':'reina',
    // Interjecciones
    'oh':'oh','wow':'vaya','hey':'oye','oops':'ups','ouch':'ay',
    'ah':'ah','yay':'yupi','hurray':'viva','alas':'ay','bravo':'bravo',
    // Puntuación — se mantienen igual
    '.':'.','!':'!','?':'?','¿':'¿','¡':'¡',',':',',';':';',':':':'
  };

  // ── Diccionario ES → EN ─────────────────────────────────────
  const ES_TO_EN = {};
  // Generar inverso automáticamente (con excepciones manuales)
  for (const [en, es] of Object.entries(EN_TO_ES)) {
    if (es && !ES_TO_EN[es]) ES_TO_EN[es] = en;
  }
  // Correcciones manuales
  Object.assign(ES_TO_EN, {
    'el':'the','la':'the','los':'the','las':'the',
    'un':'a','una':'a','unos':'some','unas':'some',
    'yo':'I','tú':'you','él':'he','ella':'she','nosotros':'we',
    'ellos':'they','usted':'you','ustedes':'you',
    'mi':'my','tu':'your','su':'his','nuestro':'our',
    'este':'this','esta':'this','estos':'these','estas':'these',
    'ese':'that','esa':'that','esos':'those','esas':'those',
    'y':'and','pero':'but','o':'or','ni':'nor','si':'if',
    'porque':'because','aunque':'although','cuando':'when','donde':'where',
    'es':'is','son':'are','era':'was','eran':'were','fue':'was','fueron':'were',
    'tiene':'has','tienen':'have','tenía':'had',
    'hace':'does','hizo':'did',
    'en':'in','de':'of','a':'to','con':'with','por':'for','para':'for',
    'sin':'without','sobre':'on','entre':'between','desde':'from',
    'hasta':'until','hacia':'toward','según':'according to',
    'al':'to the','del':'of the',
    'muy':'very','también':'also','aquí':'here','allí':'there',
    'ahora':'now','hoy':'today','ayer':'yesterday','mañana':'tomorrow',
    'siempre':'always','nunca':'never','ya':'already','todavía':'still',
    'solo':'only','quizás':'maybe','tal vez':'perhaps',
    'carro':'car','casa':'house','perro':'dog','gato':'cat',
    'libro':'book','escuela':'school','maestro':'teacher',
    'ciudad':'city','agua':'water','comida':'food','tiempo':'time',
    'mundo':'world','vida':'life','amor':'love','día':'day','noche':'night'
  });

  /**
   * Traduce un arreglo de tokens al idioma destino.
   * @param {Array}  tokens - tokens clasificados
   * @param {string} dir    - 'en-es' | 'es-en'
   * @returns {string} traducción
   */
  function translate(tokens, dir = 'en-es') {
    const dict = dir === 'en-es' ? EN_TO_ES : ES_TO_EN;
    const parts = [];

    tokens.forEach((t, i) => {
      const lw  = t.word.toLowerCase();
      let trans = dict[lw] ?? dict[t.word] ?? t.word;

      // Omitir traducciones vacías (pronombres neutros, auxiliares en algunos casos)
      if (trans === '' || trans === undefined) trans = t.word;

      // Capitalizar inicio de oración
      const prev = parts[parts.length - 1];
      const prevWasFinal = prev && /[.!?¡¿]/.test(prev);
      if (i === 0 || prevWasFinal) {
        trans = capitalize(trans);
      }

      // Puntuación: no añadir espacio antes
      if (t.type === 'PUNTUACION') {
        parts.push(trans);
      } else {
        if (parts.length > 0 && !/[¿¡]/.test(parts[parts.length - 1])) {
          parts.push(' ');
        }
        parts.push(trans);
      }
    });

    let result = parts.join('').trim();
    // Corregir espacios dobles
    result = result.replace(/\s{2,}/g, ' ');
    // Corregir espacio antes de puntuación
    result = result.replace(/\s([.,;:!?])/g, '$1');
    return result;
  }

  function capitalize(str) {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return { translate, EN_TO_ES, ES_TO_EN };

})();
