export const mockFindMissingWordExercise = [
  {
    id: "es-cloze-greetings", groupId: "es-beginner-greetings", title: "Una nueva amiga",
    text: "Es por la mañana. Al entrar en clase, digo: «Buenos {{0}}». Una chica se acerca y me pregunta: «¿Cómo te {{1}}?». Le digo mi nombre. Al salir, nos despedimos: «¡Hasta {{2}}!». Ahora tengo una nueva amiga.",
    gaps: [
      { answer: "días", options: ["noches", "días"] },
      { answer: "llamas", options: ["llamas", "comes"] },
      { answer: "mañana", options: ["agua", "mañana"] },
    ],
  },
  {
    id: "es-cloze-food", groupId: "es-beginner-food", title: "En la cafetería",
    text: "Entro en una cafetería con mi hermana. Tengo sed y pido un vaso de {{0}}. Mi hermana tiene hambre y quiere un bocadillo de {{1}}. Cuando terminamos de comer, llamo al camarero: «La {{2}}, por favor». Pagamos y volvemos a casa.",
    gaps: [
      { answer: "agua", options: ["agua", "pan"] },
      { answer: "queso", options: ["agua", "queso"] },
      { answer: "cuenta", options: ["cuenta", "silla"] },
    ],
  },
  {
    id: "es-cloze-travel", groupId: "es-medium-travel", title: "Un viaje a Sevilla",
    text: "Mañana voy a Sevilla en tren. Primero consulto el {{0}} para saber a qué hora sale. Después compro un {{1}} de ida y vuelta. Al llegar a la estación, busco el {{2}} desde el que sale mi tren. En Sevilla me alojo en un hotel donde ya tengo una {{3}} a mi nombre.",
    gaps: [
      { answer: "horario", options: ["equipaje", "horario", "destino"] },
      { answer: "billete", options: ["billete", "andén", "asiento"] },
      { answer: "andén", options: ["pasaporte", "alojamiento", "andén"] },
      { answer: "reserva", options: ["salida", "reserva", "llegada"] },
    ],
  },
  {
    id: "es-cloze-routine", groupId: "es-medium-routine", title: "Un día de trabajo",
    text: "Cada mañana me {{0}} a las siete y me ducho. Antes de salir de casa, {{1}} café con tostadas. Trabajo hasta las cinco y después hago la {{2}} en el supermercado. Por la noche estoy cansado, así que me {{3}} temprano para dormir ocho horas.",
    gaps: [
      { answer: "levanto", options: ["acuesto", "duermo", "levanto"] },
      { answer: "desayuno", options: ["ceno", "desayuno", "almuerzo"] },
      { answer: "compra", options: ["compra", "ducha", "siesta"] },
      { answer: "acuesto", options: ["despierto", "levanto", "acuesto"] },
    ],
  },
  {
    id: "es-cloze-opinions", groupId: "es-hard-opinions", title: "Una ciudad para todos",
    text: "En la reunión del barrio hablamos del tráfico. No creo que ampliar las carreteras {{0}} la mejor solución. Es necesario que el ayuntamiento {{1}} el transporte público. Aunque algunos vecinos {{2}} en coche todos los días, muchos preferirían el autobús si fuera más frecuente. Por eso, propongo que se {{3}} nuevas líneas. Buscamos una solución que {{4}} la contaminación sin aislar a nadie. En definitiva, es fundamental que todos {{5}} participar en el debate.",
    gaps: [
      { answer: "sea", options: ["es", "será", "sea", "sería"] },
      { answer: "mejore", options: ["mejore", "mejora", "mejorará", "mejoraría"] },
      { answer: "viajan", options: ["viajar", "viajando", "viajado", "viajan"] },
      { answer: "creen", options: ["crean", "creen", "crearon", "crearían"] },
      { answer: "reduzca", options: ["reduce", "reducirá", "reduzca", "reducía"] },
      { answer: "podamos", options: ["podamos", "podemos", "podremos", "podíamos"] },
    ],
  },
  {
    id: "es-cloze-hypotheticals", groupId: "es-hard-hypotheticals", title: "Un año en el extranjero",
    text: "Si {{0}} la oportunidad de vivir un año en otro país, elegiría Argentina. Me gustaría que mi hermana me {{1}} durante las vacaciones. Antes de mudarme, buscaría un trabajo que me {{2}} conocer a la gente del lugar. Si ya hubiera ahorrado suficiente dinero, {{3}} comprado el billete ayer. Ojalá todo {{4}} bien cuando llegue el momento. Mientras tanto, seguiré estudiando para que el idioma no {{5}} un obstáculo.",
    gaps: [
      { answer: "tuviera", options: ["tendré", "tengo", "tuve", "tuviera"] },
      { answer: "visitara", options: ["visita", "visitara", "visitará", "visitaría"] },
      { answer: "permitiera", options: ["permitiera", "permite", "permitirá", "permitía"] },
      { answer: "habría", options: ["habré", "había", "habría", "haya"] },
      { answer: "salga", options: ["sale", "salió", "saldría", "salga"] },
      { answer: "sea", options: ["será", "sea", "es", "era"] },
    ],
  },
].map((item) => ({ ...item, sourceLanguage: "de", targetLanguage: "es" }));
