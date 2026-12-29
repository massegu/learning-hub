(function(root){
'use strict';
const ages=['early','junior','primary','middle','teen'];
const ruleDiscovery=typeof module!=='undefined'&&module.exports?require('./gliax-r194-rule-discovery'):root.GliaxR194RuleDiscovery;
const definitions={
 rules:{title:'Adivina la regla',primaryConstruct:'inductiveReasoning',secondaryLoads:['hypothesisTesting','workingMemory'],functionalPurpose:'Inferir una regla, contrastarla con ejemplos progresivos y aplicarla a un caso nuevo',printable:'interactive-only'},
 wait:{title:'Espera guiada',primaryConstruct:'guidedWaitPractice',secondaryLoads:['externalTimeCue'],functionalPurpose:'Practicar la espera con una señal temporal visible y acompañamiento profesional',printable:'interactive-only'},
 falling:{title:'Palabras en caída',primaryConstruct:'writtenTranscription',secondaryLoads:['visualTracking','typing'],functionalPurpose:'Practicar la transcripción escrita con palabras presentadas en pantalla',printable:'interactive-only'},
 words:{title:'La palabra que encaja',primaryConstruct:'lexicalSearch',secondaryLoads:['ruleMaintenance','inhibition'],functionalPurpose:'Buscar palabras precisas que cumplan las condiciones de un mensaje',printable:'fully-printable'},
 deduction:{title:'Descubre quién',primaryConstruct:'deductiveReasoning',secondaryLoads:['selectiveAttention','hypothesisUpdating'],functionalPurpose:'Descartar alternativas con pistas antes de tomar una decisión',printable:'fully-printable'},
 change:{title:'Cambio de plan',primaryConstruct:'planning',secondaryLoads:['updating','cognitiveFlexibility'],functionalPurpose:'Reorganizar acciones ante un imprevisto conservando el objetivo',printable:'fully-printable'},
 information:{title:'¿Qué necesitas saber?',primaryConstruct:'relevanceSelection',secondaryLoads:['decisionMaking','inhibition'],functionalPurpose:'Seleccionar los datos necesarios para resolver una decisión concreta',printable:'fully-printable'},
 contradiction:{title:'Encuentra la contradicción',primaryConstruct:'consistencyChecking',secondaryLoads:['readingComprehension','attention'],functionalPurpose:'Contrastar fuentes incompatibles antes de actuar',printable:'fully-printable'}
};
const quality=root.ContentQuality||(typeof require==='function'&&require('./content-quality'));
for(const [key,d] of Object.entries(definitions))quality.register('cognitive.'+key,d.functionalPurpose,'constraints');
const speedWordPurpose='Practicar la selección léxica por reglas como preparación sin cronómetro';
quality.register('cognitive.words_selection',speedWordPurpose,'constraints');
const T=text=>({type:'text',text}),L=(label,items)=>({type:'list',label,items});
const norm=s=>String(s??'').normalize('NFC').toLocaleLowerCase('es').replace(/[áéíóúü]/g,c=>({'á':'a','é':'e','í':'i','ó':'o','ú':'u','ü':'u'}[c])).replace(/[¿?¡!.,;:«»"'()[\]…\-–—]+/g,' ').replace(/\s+/g,' ').trim(); // Preserve ñ: it is a different letter.
const lexicon={
 animales:['gato','pato','rana','ratón','toro','oso','lobo','mono','conejo','gorila','paloma','jirafa','ballena','tortuga','canario','caballo'],
 alimentos:['pan','arroz','sopa','pera','pasta','tomate','patata','zanahoria','naranja','manzana','yogur','queso','leche','cacao','cereza','lenteja'],
 herramientas:['pala','sierra','martillo','taladro','regla','alicate','lima','tijera','destornillador','rastrillo'],
 acciones:['cantar','bailar','cocinar','caminar','ordenar','reparar','pintar','observar','medir','leer','escribir','revisar','limpiar','mezclar','construir','compartir']
};
function wordFits(word,task){const w=norm(word),c=task.constraints;if(task.accepted)return task.accepted.some(value=>norm(value)===w);return (lexicon[c.category]||[]).some(x=>norm(x)===w)&&(!c.contains||w.includes(c.contains))&&(!c.excludes||!w.includes(c.excludes))&&(!c.suffix||w.endsWith(c.suffix))&&(!c.starts||w.startsWith(c.starts))&&(!c.minLength||w.length>=c.minLength);}
function words(age,level,index){
 const rank=ages.indexOf(age),category=Object.keys(lexicon)[index],catalog=lexicon[category];
 const constraints={category};if(rank>0||level>1)constraints.contains=['a','a','a','a'][index];
 if(level===3||rank>=2&&level>=2)constraints.excludes=['r','n','s','i'][index];
 if(rank===1&&level===2){delete constraints.contains;constraints.starts='p';}
 if(rank>=2&&level===3){delete constraints.excludes;if(category==='acciones')constraints.suffix='ar';else constraints.minLength=[6,7,8][index];}
 const task={kind:'words',constraints,productionAllowed:rank>0,answer:[]};
 const valid=catalog.filter(w=>wordFits(w,task));
 const outsiders=Object.values(lexicon).flat().filter(w=>!wordFits(w,task));
 task.options=[valid[index%valid.length],...outsiders.filter(w=>catalog.includes(w)).slice(0,2)];
 for(const w of outsiders)if(task.options.length<4&&!task.options.includes(w))task.options.push(w);
 task.answer=[task.options[0]];
 const labels=['Debe ser de la categoría: '+category];if(constraints.contains)labels.push('Debe contener '+constraints.contains.toUpperCase());if(constraints.excludes)labels.push('No puede contener '+constraints.excludes.toUpperCase());if(constraints.suffix)labels.push('Debe terminar en -'+constraints.suffix);if(constraints.starts)labels.push('Debe empezar por '+constraints.starts.toUpperCase());if(constraints.minLength)labels.push('Debe tener al menos '+constraints.minLength+' letras');
 return {task,scenario:'lexical.'+category,q:rank===0?'Elige la palabra que cumple la regla.':'Busca una palabra que cumpla todas las condiciones.',stimulus:[L('Condiciones',labels),L('Opciones',task.options)],sample:task.answer[0],why:'Comprueba cada condición: '+labels.join('; ')+'.',difficulty:{constraints:labels.length,productionAllowed:rank>0}};
}
// Each cue names a functional decision. The final levels add an explicit
// competing requirement. Answers are curated examples, never shown in the task.
const lexicalContexts={
 primary:[
  ['En la cocina del taller',[
   ['Buscas un alimento que se pueda tomar con cuchara sin masticar.', ['sopa','yogur']],
   ['Buscas un ingrediente seco para cocer en agua. Debe ser de cereales.', ['arroz','pasta']],
   ['Buscas una fruta que puedas llevar entera como merienda. Su nombre empieza por M.', ['manzana']]]],
  ['Preparar una maqueta',[
   ['Buscas algo para medir el largo del cartón.', ['regla','cinta métrica']],
   ['Debes separar un trozo de cartón por una línea, sin hacer agujeros.', ['tijeras','cúter']],
   ['Vas a alisar el borde de una pieza rígida. No quieres acortarla cortando un trozo.', ['lima','lija']]]],
  ['La actividad del grupo',[
   ['Hay pintura en la mesa. ¿Qué acción la deja lista para otra persona?', ['limpiar']],
   ['Los pasos están mezclados y el equipo no sabe con cuál empezar. Nombra la acción necesaria.', ['ordenar','organizar']],
   ['Un trabajo ya está escrito. Antes de enviarlo debes encontrar posibles fallos, sin redactarlo de nuevo.', ['revisar','comprobar','verificar']]]],
  ['Visita a una reserva',[
   ['Buscas un animal que se desplace volando y pueda anidar en árboles.', ['paloma','canario']],
   ['Buscas un animal acuático que respire aire y alimente a sus crías con leche.', ['ballena','delfín']],
   ['Buscas un ave que pueda desplazarse nadando, pero que no pueda volar.', ['pingüino']]]]
 ],
 middle:[
  ['Mensaje de un grupo',[
   ['Un aviso dice «nos vemos luego». Escribe un verbo para la acción de pedir que la hora quede clara.', ['aclarar','precisar']],
   ['Dos personas han entendido horas distintas. Nombra la acción que sirve para verificar cuál es la hora definitiva con quien creó el aviso.', ['confirmar','comprobar','verificar']],
   ['Tienes la hora confirmada. Nombra la acción que modifica el aviso original sin enviar un segundo mensaje contradictorio.', ['actualizar','corregir','editar']]]],
  ['Diseño para una exposición',[
   ['Escoge una herramienta que permita doblar con la misma medida varias piezas. Primero hay que marcar la distancia.', ['regla','cinta métrica']],
   ['Ya hay un agujero. Escoge una herramienta para sujetar la pieza mientras otra persona trabaja, sin perforarla más.', ['pinza','alicate','sargento']],
   ['La pieza tiene una rebaba pequeña: escoge una herramienta manual que quite la rebaba sin abrir otro agujero.', ['lima','lija']]]],
  ['Seleccionar una evidencia',[
   ['Una publicación cita un dato. Necesitas comprobar de dónde salió. Escribe el nombre de lo que buscas.', ['fuente','referencia']],
   ['Un vídeo tiene voz poco clara. Quieres conservar las palabras en texto tal como se dijeron, sin resumir.', ['transcripción']],
   ['La página cambia tras publicarse. Quieres guardar una evidencia del estado visual exacto, que no cambie al recargarla.', ['captura','captura de pantalla']]]],
  ['Preparar un mensaje accesible',[
   ['Un anuncio es demasiado largo. Nombra la acción de dejar solo sus ideas principales.', ['resumir','sintetizar']],
   ['El mensaje contiene tecnicismos. Debes decir lo mismo con palabras más claras, sin perder pasos.', ['reformular','reescribir']],
   ['La autora pide mantener el texto original. Nombra la acción de añadir texto al vídeo para que el mensaje se entienda sin audio.', ['subtitular']]]]
 ],
 teen:[
  ['Preparar una cesión de material',[
   ['Antes de compartir una grabación con voces de otras personas, necesitas que acepten su uso. Escribe el nombre de lo que solicitas.', ['permiso','consentimiento','autorización']],
   ['Has recibido permiso para mostrar el vídeo en una sala. Necesitas otro permiso para difundirlo en internet. Escribe un término para esa difusión.', ['publicación','difusión']],
   ['Se debe impedir reconocer a las personas, incluso combinando los datos con otras fuentes. ¿Cómo se llama el proceso?', ['anonimización']]]],
  ['Gestionar un plazo',[
   ['El plazo termina hoy. Buscas ampliar el tiempo permitido, conservando la solicitud original.', ['prórroga','ampliación']],
   ['Ya te confirmaron la ampliación por escrito. Debes responder indicando que recibiste el aviso, sin solicitar otro cambio. Escribe el tipo de mensaje.', ['acuse de recibo','confirmación de recepción']],
   ['El plazo concedido es correcto, pero faltan documentos y la solicitud sigue abierta. Escribe el término administrativo para corregir esa carencia.', ['subsanación']]]],
  ['Revisar una afirmación pública',[
   ['Una publicación se apoya en un estudio. Escribe el término que identifica el origen del dato.', ['fuente','referencia']],
   ['Dos publicaciones citan el mismo estudio. Buscas evidencia de un origen diferente para comprobar el dato. Nombra lo que buscas.', ['fuente independiente','evidencia independiente']],
   ['Los datos muestran que dos variables cambian juntas, pero no prueban que una provoque la otra. Nombra esa relación.', ['correlación','asociación']]]],
  ['Editar un archivo compartido',[
   ['Un archivo se editó y quieres recuperar el contenido de ayer. Nombra el lugar de la aplicación donde buscarías.', ['historial','historial de versiones']],
   ['El original debe quedar intacto. Necesitas una versión que puedas editar sin compartir los cambios con el grupo.', ['copia','duplicado']],
   ['El archivo contiene datos que deben retirarse antes de compartirlo. Necesitas un documento que deje constancia de las modificaciones realizadas.', ['registro de cambios','historial de cambios','bitácora de cambios']]]]
 ]
};
const paperLexicalContexts={
 primary:[
  ['Material del huerto',[
   ['La tierra está seca. Buscas un recipiente con un pico perforado para repartir el agua sobre varias plantas.', ['regadera']],
   ['Hay que aflojar la tierra entre plantas sin cortar sus tallos. Nombra una herramienta de mano para remover la tierra.', ['azada','azadilla']],
   ['Quieres conservar la humedad del suelo sin volver a regar. Nombra el material que se coloca sobre la tierra para cubrirla.', ['mantillo','acolchado']]]],
  ['Recorrer el barrio',[
   ['Quieres orientarte en un barrio nuevo. Nombra el dibujo que muestra calles y plazas vistas desde arriba.', ['plano','mapa']],
   ['En el plano hay símbolos junto a las calles. Busca el nombre del recuadro que explica el significado de los símbolos.', ['leyenda']],
   ['Necesitas marcar por dónde caminarás y evitar las calles cortadas. Escribe el nombre del recorrido que has elegido.', ['ruta','itinerario','trayecto']]]]
 ],
 middle:[
  ['Publicar un informe del taller',[
   ['El equipo recibió tres propuestas. Necesita elegir una y dejar por escrito el motivo de la decisión. Nombra esa explicación.', ['justificación','fundamentación']],
   ['Antes de publicar, necesitas que alguien compruebe si la conclusión se sostiene con las pruebas. Nombra esa acción.', ['revisar','verificar','comprobar']],
   ['Dos textos llegan a conclusiones distintas con los mismos datos. Nombra la acción de examinarlos juntos para ver dónde discrepan.', ['contrastar','comparar']]]],
  ['Un material accesible',[
   ['Una persona no puede ver la foto del cartel. Nombra el texto que permite conocer lo esencial de la imagen.', ['descripción','texto alternativo']],
   ['En una hoja hay un concepto técnico que aparece varias veces. Nombra la sección que agrupa términos y los explica.', ['glosario']],
   ['Hay que explicar un procedimiento complejo en un diagrama que muestre decisiones y consecuencias. Nombra ese tipo de diagrama.', ['diagrama de flujo','flujograma']]]]
 ],
 teen:[
  ['Justificar una decisión de compra',[
   ['Dos propuestas tienen precios distintos y prestaciones comparables. Nombra el documento que presenta por adelantado cuánto costaría un servicio.', ['presupuesto','cotización']],
   ['Un proveedor afirma que cumple las condiciones, pero su documento omite la vigencia del precio. Nombra el acto formal de pedir que precise ese dato.', ['solicitud de aclaración','petición de aclaración']],
   ['La compra ya está aprobada por un máximo. El coste previsto supera ese límite y debes justificar el aumento antes de comprometer el gasto. Nombra la petición presupuestaria.', ['ampliación presupuestaria','solicitud de ampliación presupuestaria']]]],
  ['Comunicar los límites de un dato',[
   ['El informe se basa en entrevistas a un grupo pequeño y no permite describir a toda la población. Nombra el grupo que sí participó.', ['muestra']],
   ['Al contar los resultados, necesitas indicar que la medición puede diferir del valor real. Nombra esa falta de certeza de la medición.', ['incertidumbre']],
   ['Una conclusión solo es válida bajo las condiciones estudiadas. Escribe el término para extenderla a otros grupos sin haberlos estudiado.', ['generalización','extrapolación']]]]
 ]
};
function situatedWords(age,level,index){
 const [context,levels]=index<4?lexicalContexts[age][index]:paperLexicalContexts[age][index-4];
 const [cue,accepted]=levels[level-1];
 const task={kind:'words',constraints:{},context,cue,accepted,productionAllowed:true,answer:[accepted[0]],options:[]};
 return {task,scenario:'lexical.situated.'+index,q:'Escribe la palabra o expresión que encaja.',stimulus:[T(context),T(cue)],
  sample:accepted.join(' / '),why:'La respuesta debe expresar con precisión lo que pide la situación.',
  difficulty:{semanticContext:true,conditions:level,inference:age!=='primary'}};
}
const deductionSettings=[
 {id:'garden',goal:'Localiza a la persona que tiene tu turno en el taller del jardín.',attrs:[['gato','perro','conejo'],['camiseta','bufanda'],['jardín','taller']]},
 {id:'music',goal:'Descubre a quién debes entregar la entrada del ensayo.',attrs:[['guitarra','tambor','piano'],['ensayo','escenario'],['mañana','tarde']]},
 {id:'workshop',goal:'Busca el encargo que coincide con las pistas del taller.',attrs:[['cerámica','madera','costura'],['mesa norte','mesa sur'],['recoger','revisar']]},
 {id:'community',goal:'Identifica el turno de ayuda que te han asignado.',attrs:[['huerto','radio','teatro'],['lunes','martes'],['primera hora','última hora']]}
];
function deduction(age,level,index){
 const rank=ages.indexOf(age),s=deductionSettings[index],dimensions=rank===0?2:3;
 const all=s.attrs.slice(0,dimensions).reduce((rows,attr)=>rows.flatMap(row=>attr.map(v=>[...row,v])),[[]]);
 const count=rank===0?4:Math.min(all.length,[6,8,10,12][Math.min(3,rank-1)]+(level-1)*2),rows=all.slice(0,count);
 const targetIndex=(index+level*2)%rows.length,target=rows[targetIndex];
 // Build clues with real elimination. No clue is decorative; the conjunction has exactly one solution.
 let remaining=rows.map((_,i)=>i);const clues=[];
 const candidates=[];
 if(rank>=3&&level===3)candidates.push({op:'if',dimension:0,value:target[0],thenDimension:1,thenValue:target[1],text:'Si corresponde a «'+target[0]+'», también debe indicar «'+target[1]+'».'});
 for(let d=0;d<dimensions;d++){
  if(level>=2)for(const v of s.attrs[d])if(v!==target[d])candidates.push({dimension:d,op:'not',value:v,text:'No corresponde a «'+v+'».'});
  candidates.push({dimension:d,op:'is',value:target[d],text:'Tiene esta característica: '+target[d]+'.'});
 }
 for(const c of candidates){const next=remaining.filter(i=>c.op==='if'?rows[i][c.dimension]!==c.value||rows[i][c.thenDimension]===c.thenValue:c.op==='is'?rows[i][c.dimension]===c.value:rows[i][c.dimension]!==c.value);if(next.length<remaining.length&&next.length){clues.push(c);remaining=next;}if(remaining.length===1)break;}
 const task={kind:'deduction',candidates:rows.map((attrs,i)=>({id:'c'+i,attrs})),clues,answer:['c'+targetIndex]};
 return {task,scenario:'deduction.'+s.id,q:rank===0?'Lee las pistas y encuentra la tarjeta.':s.goal,stimulus:[...clues.map((c,i)=>T('Pista '+(i+1)+': '+c.text)),{type:'table',rows:[['Tarjeta',...Array.from({length:dimensions},(_,i)=>'Característica '+(i+1))],...rows.map((r,i)=>[String(i+1),...r])]}],sample:'Tarjeta '+(targetIndex+1)+': '+target.join(' · '),why:'Solo esta tarjeta cumple todas las pistas: '+target.join(' · ')+'.',difficulty:{candidates:count,attributes:dimensions,clues:clues.length,negativeClues:level>=2,conditionalClues:rank>=3&&level===3}};
}
const plans={
 young:[
 ['picnic','Preparar la merienda al aire libre','El patio está mojado. La sala cubierta está libre.',['Mirar el tiempo','Preparar la merienda','Comer en el patio','Recoger la mesa','Guardar el material'],'Comer en la sala cubierta',['Comer en el patio','Cancelar aunque la sala está libre'],'La sala cubierta permite merendar sin usar el patio mojado.'],
 ['craft','Terminar una figura para la clase','El pegamento se ha acabado. Hay cinta adhesiva para unir las piezas.',['Reunir las piezas','Comprobar la unión','Unir con pegamento','Revisar la figura','Guardar los sobrantes'],'Unir con cinta adhesiva',['Unir con pegamento','Pintar sin unir las piezas'],'La cinta permite unir las piezas sin el pegamento que falta.'],
 ['sport','Practicar pases con el grupo','La pista está ocupada. La zona señalada del gimnasio está libre para practicar.',['Reunir al grupo','Preparar los turnos','Practicar en la pista','Recoger el material','Cerrar la caja'],'Practicar en el gimnasio',['Practicar en la pista','Esperar sin comprobar otro lugar'],'El gimnasio libre mantiene la práctica y evita entrar en la pista ocupada.'],
 ['plant','Regar las plantas de clase','La regadera tiene una grieta. Hay una jarra pequeña que no pierde agua.',['Mirar la tierra','Preparar el agua','Regar con la regadera','Revisar la tierra','Secar la mesa'],'Regar con la jarra pequeña',['Regar con la regadera','Añadir agua a la mesa'],'La jarra permite regar sin perder el agua por la grieta.']
 ],
 older:[
 ['transport','Llegar al taller antes de las 17:00','El autobús habitual se cancela. El tren llega a las 16:40; la alternativa a pie llega a las 17:10.',['Confirmar el horario','Preparar la acreditación','Tomar el autobús','Llegar al taller','Registrar la entrada'],'Tomar el tren',['Ir a pie','Esperar el autobús cancelado'],'El tren llega antes del límite; a pie llegarías tarde.'],
 ['project','Entregar un trabajo en grupo','La sala de grabación cierra hoy. Se permite entregar audio grabado en casa; el envío vence a las 18:00.',['Revisar el guion','Asignar los turnos','Grabar en la sala','Comprobar el audio','Enviar antes de las 18:00'],'Grabar en casa',['Reservar la sala cerrada','Enviar el guion sin audio'],'Grabar en casa conserva el formato exigido y permite entregar hoy.'],
 ['appointment','Entregar una solicitud con firma','La impresora no funciona. Aceptan firma digital; el mostrador cierra antes de que abra la copistería.',['Revisar la solicitud','Comprobar los datos','Imprimir y firmar','Adjuntar la identificación','Enviar la solicitud'],'Firmar digitalmente',['Esperar a la copistería','Enviar sin firma'],'La firma digital cumple el requisito sin esperar a una tienda que abre tarde.'],
 ['event','Proyectar el vídeo de la muestra','No hay conexión. Se puede usar una copia local; el equipo no admite presentaciones sin vídeo.',['Comprobar el formato','Revisar el sonido','Reproducir desde internet','Presentar al público','Guardar el equipo'],'Reproducir la copia local',['Repetir la conexión sin copia','Cambiar por una presentación sin vídeo'],'La copia local mantiene el vídeo sin depender de la conexión.']
 ]
};
const earlyPlans=[
 ['picnic','Merendar sin mojarnos','El patio está mojado. La sala está libre.',['Preparar comida','Buscar un lugar','Comer en el patio','Recoger la mesa','Guardar la caja'],'Comer en la sala',['Comer en el patio','Ir al patio mojado'],'La sala permite merendar sin mojarnos.'],
 ['craft','Terminar una figura','No queda pegamento. Hay cinta para unir.',['Reunir las piezas','Preparar la mesa','Unir con pegamento','Revisar la figura','Guardar las piezas'],'Unir con cinta',['Unir con pegamento','Dejar las piezas sueltas'],'La cinta une las piezas.'],
 ['sport','Practicar pases','La pista está ocupada. El gimnasio está libre.',['Reunir al grupo','Acordar turnos','Usar la pista','Recoger el material','Guardar la caja'],'Usar el gimnasio',['Usar la pista','Entrar en la pista ocupada'],'El gimnasio está libre para practicar.'],
 ['plant','Regar la planta','La regadera pierde agua. La jarra no pierde.',['Mirar la tierra','Preparar agua','Usar la regadera','Revisar la tierra','Secar la mesa'],'Usar la jarra',['Usar la regadera','Mojar solo la mesa'],'La jarra permite regar sin perder agua.']
];
function change(age,level,index){
 const rank=ages.indexOf(age),s=rank===0?earlyPlans[index]:plans[rank>=3?'older':'young'][index],count=rank===0?level===1?2:3:level===1?3:level===2?4:5;
 // The affected action is always present, even in the short early-primary plan.
 const initial=count===2?[s[3][1],s[3][2]]:count===3?[s[3][0],s[3][2],s[3][4]]:count===4?[s[3][0],s[3][1],s[3][2],s[3][4]]:s[3].slice(0,count),position=initial.indexOf(s[3][2]),updated=initial.map(x=>x===s[3][2]?s[4]:x);
 const task={kind:'change',goal:s[1],initial,change:s[2],options:[s[4],...s[5]],replacement:s[4],replaceIndex:position,steps:updated,answer:updated,ordered:true,dependencies:updated.slice(1).map((_,i)=>[updated[i],updated[i+1]])};
 return {task,scenario:'plan.'+s[0],q:rank===0?'Cambia el paso que no puedes hacer.':'Adapta el plan sin perder el objetivo.',stimulus:rank===0?[L('Plan',initial),T(s[2]),L('Elige un cambio',task.options),T('Mantén el orden. Cambia el paso.')]:[L('Plan inicial',initial),T('Imprevisto: '+s[2]),L('Acciones posibles',task.options),T('Conserva el orden de los pasos que siguen siendo posibles. Sustituye solo la acción afectada por el imprevisto.')],sample:updated.join(' → '),why:s[6]+' Orden: '+updated.join(' → ')+'.',difficulty:{steps:count,changes:1,dependencies:level-1,competingAlternatives:rank>=3}};
}
function seededShuffle(items,seed){
 const out=items.slice();
 let s=(seed>>>0)||1;
 for(let i=out.length-1;i>0;i--){
  s=(Math.imul(s,1664525)+1013904223)>>>0;
  const j=s%(i+1);
  [out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
const informationCases={
 young:[
 ['lesson','Quieres ir al taller al salir de clase. Elige qué necesitas comprobar para saber si llegarás a tiempo.','Sales del colegio y quieres acudir a un taller cercano.',['A qué hora termina la clase','A qué hora empieza el taller','Cuánto se tarda en llegar desde clase'],['Cuánto dura el taller una vez que empieza','Qué otros días de la semana se repite el taller','Cuántas plazas tiene el aula del taller','Qué profesor dirigió el taller la semana pasada']],
 ['recipe','Vas a preparar una receta con tomates. Elige qué necesitas comprobar antes de empezar a cocinar.','Estás en la cocina revisando si puedes preparar el plato hoy.',['Cuántos tomates pide la receta','Cuántos tomates tienes disponibles ahora'],['Cuántos minutos tarda en cocinarse después','En qué plato se suele servir al terminar','Si ayer se preparó otra receta distinta','Qué ingrediente lleva el postre de mañana']],
 ['game','El grupo va a empezar un juego en el que cada persona necesita una ficha. Elige qué necesitas comprobar para saber si llegan para todos.','El grupo está sentado alrededor de la mesa preparado para jugar.',['Cuántas personas van a participar','Cuántas fichas hay disponibles para repartir'],['Cuántas rondas dura la partida completa','Si la caja de las fichas se guarda en la estantería','Quién ganó la partida de la semana pasada','Cuánto tiempo duró el último turno de prueba']],
 ['visit','Quieres entrar al taller sin una persona adulta. Elige qué necesitas comprobar para saber si te dejan pasar.','Estás en la puerta del centro antes de entrar a la actividad.',['La edad mínima para entrar sin acompañante','Cuántos años tienes tú ahora'],['Cuánto dura la actividad una vez dentro','A qué hora abrió el edificio esta mañana','Si el taller se repite el próximo sábado','Qué actividades se hicieron el mes pasado']],
 ['library','Quieres devolver hoy un libro en la biblioteca. Elige qué necesitas comprobar para saber si llegarás antes de que cierre.','Tienes el libro en la mochila y planeas acercarte esta tarde.',['A qué hora cierra hoy la biblioteca','A qué hora podrás llegar tú hoy'],['Cuántas semanas duró el préstamo en total','Si el libro tiene ilustraciones o capítulos largos','Cuántas mesas de lectura hay en la sala','Qué otro libro sacaste el mes anterior']],
 ['team','Tu equipo va a empezar un partido y cada jugador necesita un peto. Elige qué necesitas comprobar para saber si hay suficientes.','Los jugadores están reunidos junto al campo antes del inicio.',['Cuántas personas van a jugar en el equipo','Cuántos petos hay disponibles en la bolsa'],['Cuántos minutos dura cada parte del partido','Qué equipo ganó el amistoso del domingo pasado','En qué lado del campo se coloca la portería','Si el entrenador trajo el silbato de repuesto']],
 ['bus','Vas a subir al autobús y quieres pagar con tu tarjeta de transporte. Elige qué necesitas comprobar antes de subir.','Estás en la parada con tu tarjeta de transporte en la mano.',['Si la tarjeta tiene saldo o viajes disponibles','Si esta línea de autobús acepta ese tipo de tarjeta'],['Si hay asientos libres junto a la ventana','A qué hora pasó el autobús anterior','Cuánto duró tu último viaje de ayer','Qué puerta se usa normalmente para bajar']],
 ['class','Quieres terminar el experimento antes de la hora de salida. Elige qué necesitas comprobar para saber si te da tiempo.','El material del experimento está listo sobre tu mesa de clase.',['A qué hora es la salida','Cuánto tiempo tarda en completarse el experimento','Qué hora es en este momento'],['Cuántos pasos tuvo el experimento de la semana pasada','Qué título pondrás en la portada del informe','Cuántas personas hay en el grupo de al lado','Si el material se guarda después en el armario']]
 ],
 older:[
 ['travel','Quieres saber si llegarás al ensayo antes de que empiece. Elige los datos necesarios para decidir.','Debes desplazarte en transporte público hasta la sala de ensayo.',['A qué hora empieza el ensayo','A qué hora sale el transporte que vas a tomar','Cuánto dura el trayecto hasta la sala'],['A qué hora termina el ensayo','Hasta qué día del mes sigue vigente el abono','Cuántas paradas tuvo una línea alternativa ayer','Cuántas personas asistieron al ensayo anterior']],
 ['deadline','Quieres comprobar si podrás entregar el trabajo dentro del plazo. Elige qué datos necesitas para decidir.','Tienes pendiente preparar y subir un trabajo al portal.',['Cuándo cierra el plazo de entrega','A partir de qué hora puedes empezar a trabajar','Cuántas horas requiere completar la preparación'],['Cuántos días tarda después la corrección docente','Desde qué fecha se abrió el portal de entregas','Cuántas páginas tenía el trabajo del trimestre pasado','Qué formato opcional prefieren otros grupos']],
 ['access','Quieres confirmar si puedes asistir a la actividad sin acompañante. Elige qué datos son decisivos.','Vas a inscribirte en una actividad presencial del centro.',['La edad mínima exigida para asistir sin acompañante','Tu edad actual en la fecha de la actividad'],['La duración total de la sesión','La fecha en que se anunció el cartel','El número de sesiones previstas este trimestre','En qué planta del edificio se celebró el año pasado']],
 ['equipment','Quieres saber si podrás reproducir un vídeo en una sala sin conexión a internet. Elige qué datos necesitas comprobar.','Vas a presentar un vídeo durante una exposición.',['Dónde está guardado el archivo (en local o solo en la nube)','Si la sala dispone de conexión a internet'],['Cuánto dura el vídeo completo','Cuántos asistentes caben en la sala','Qué día se grabó originalmente el vídeo','Si la semana pasada se proyectó otra presentación']],
 ['venue','Quieres comprobar si la sala asignada sirve para impartir el taller. Elige qué datos son necesarios para decidir.','Revisas la asignación de espacios antes de comenzar.',['Qué equipamiento técnico exige el taller','De qué equipamiento dispone la sala asignada'],['En qué planta del edificio se encuentra la sala','Cuánto dura la pausa entre actividades','Cuántos talleres se celebraron ayer en el centro','A qué hora abre la cafetería cercana']],
 ['budget','El grupo quiere comprobar si puede comprar todo el material previsto. Elige qué datos hace falta contrastar.','El equipo revisa el pedido antes de confirmar la compra.',['De qué presupuesto dispone el grupo','Cuál es el coste total del material necesario'],['A qué hora abre la tienda por la mañana','En qué formato emite la factura el proveedor','Cuánto costó el pedido del trimestre anterior','Si la tienda ofrece bolsas reutilizables']],
 ['appointment','Quieres decidir si llegarás a la cita antes de que cierre el registro. Elige qué datos necesitas comprobar.','Tienes una cita presencial con control de acceso previo.',['A qué hora cierra el registro de entrada','Cuánto dura el desplazamiento hasta el lugar','A qué hora puedes salir como muy pronto'],['En qué planta se encuentra la sala de espera','Cuánto tiempo suele durar la cita una vez dentro','Qué día de la semana se inauguró el edificio','Cuántas citas atendieron la tarde anterior']],
 ['permissions','Debes decidir si se puede publicar la fotografía del grupo en la web del centro. Elige qué datos son decisivos.','Has tomado una foto grupal durante una actividad escolar.',['Si la imagen permite identificar a personas concretas','Si se cuenta con autorización confirmada para publicarla'],['A qué hora del día se tomó la fotografía','Cuánto ocupa el archivo en megabytes','Con qué modo automático disparó la cámara','Qué filtro de recorte usó el álbum del curso pasado']]
 ]
};
function information(age,level,index){
 const rank=ages.indexOf(age),poolCases=informationCases[rank>=3?'older':'young'],s=poolCases[index%poolCases.length];
 const needed=s[3],distractorCount=Math.min(s[4].length,level+1),distractors=s[4].slice(0,distractorCount);
 const tagged=[...needed.map(text=>({text,needed:true})),...distractors.map(text=>({text,needed:false}))];
 const shuffled=seededShuffle(tagged,(rank+1)*131+level*37+index*71+17);
 const facts=shuffled.map(x=>x.text);
 const answer=shuffled.map((x,i)=>x.needed?'f'+i:null).filter(Boolean);
 const source=rank>=3?(index%2===0?'Mensaje recibido':'Ficha de la actividad'):'Datos disponibles';
 const sourceGroups=rank>=3?[{title:index%2===0?'Aviso del centro':'Mensaje recibido',facts:facts.map((text,i)=>({id:'f'+i,text})).filter((_,i)=>i%2===0)},{title:index%2===0?'Ficha de la actividad':'Información del taller',facts:facts.map((text,i)=>({id:'f'+i,text})).filter((_,i)=>i%2===1)}]:null;
 return {task:{kind:'information',facts,answer,ordered:false,...(sourceGroups?{sourceGroups}:{})},scenario:'information.'+s[0],q:s[1],stimulus:[T(s[2]),L(source,facts)],sample:needed.join('; '),why:'Para decidir hace falta combinar: '+needed.join('; ')+'. Los demás datos no cambian esa decisión.',difficulty:{necessaryFacts:needed.length,distractors:distractors.length,sources:rank>=3?2:1,scenario:s[0]}};
}
const contradictions={
 young:[
 ['notice','Preparar el material del taller','Nota de clase','Hay que llevar un delantal','Lista de entrada','No se necesita delantal','El taller es en la sala 2','La sala 2 está en la planta baja'],
 ['schedule','Llegar a la función a la hora correcta','Cartel','La función empieza a las 17:00','Horario del mismo día','La función empieza a las 17:30','La función es el sábado','Se abre la puerta quince minutos antes'],
 ['map','Encontrar la entrada del huerto','Mensaje','Entra por la puerta norte','Plano de hoy','La puerta norte está cerrada','Hay una fuente junto al huerto','El huerto abre a las nueve'],
 ['recipe','Seguir la receta acordada','Tarjeta de receta','Añade dos vasos de agua','Instrucciones de la misma receta','Añade un vaso de agua','Usa el mismo vaso para medir','Remueve al terminar']
 ],
 older:[
 ['booking','Comprobar el lugar de la cita','Confirmación de reserva','Tu cita es en la sede norte','Calendario de la misma reserva','Tu cita es en la sede sur','La reserva es para el martes','Se solicita llegar diez minutos antes'],
 ['deadline','Confirmar el plazo de entrega','Correo del proyecto','El plazo termina el jueves a las 18:00','Portal de la misma entrega','El plazo termina el viernes a las 18:00','El archivo debe ser PDF','Se permite un archivo por grupo'],
 ['transport','Elegir el andén de salida','Anuncio de la estación','El tren de las 16:20 sale del andén 3','Pantalla del mismo tren','El tren de las 16:20 sale del andén 5','El viaje dura treinta minutos','El destino es la estación central'],
 ['receipt','Comprobar lo que se ha cobrado','Pedido confirmado','Se encargaron tres entradas','Recibo del mismo pedido','Se cobraron cuatro entradas','Todas las entradas tienen el mismo precio','La función es el domingo']
 ]
};
function contradiction(age,level,index){
 const rank=ages.indexOf(age);
 if(rank===0){
  const cases=[['merienda','Preparar la merienda','manzana','zanahoria'],['music','Preparar el ensayo','guitarra','tambor'],['garden','Preparar la caja del jardín','pala','martillo'],['art','Reunir el material de dibujo','lápiz','tijeras']],c=cases[index];
  const facts=['Objeto pedido: '+c[2],'Lugar: mesa de clase','Objeto preparado: '+c[3],'Lugar: mesa de clase',...(level>=2?['Momento: antes de empezar','Momento: antes de empezar']:[]),...(level===3?['Estado: caja abierta','Estado: caja abierta']:[])];
  const extras=level>=2?[{field:'Momento',value:'antes de empezar'}]:[];if(level===3)extras.push({field:'Estado',value:'caja abierta'});
  const rowsA=seededShuffle([{id:'f0',field:'Objeto pedido',value:c[2]},{id:'f1',field:'Lugar',value:'mesa de clase'},...extras.map((x,i)=>({id:'f'+(4+i*2),field:x.field,value:x.value}))],level*41+index*19+7);
  const rowsB=seededShuffle([{id:'f2',field:'Objeto preparado',value:c[3]},{id:'f3',field:'Lugar',value:'mesa de clase'},...extras.map((x,i)=>({id:'f'+(5+i*2),field:x.field,value:x.value}))],level*53+index*29+13);
  return {task:{kind:'contradiction',facts,sourceDocs:[{title:'Nota del encargo',rows:rowsA},{title:'Material preparado',rows:rowsB}],factIcons:{f0:c[2],f2:c[3]},answer:['f0','f2'],ordered:false},scenario:'contradiction.visual.'+c[0],q:'Compara la nota con el material preparado. Marca el dato que no coincide en cada cuadro.',stimulus:[T('Objetivo: '+c[1]),L('Nota del encargo',[c[2]]),{type:'list',label:'Imagen entregada',presentation:'cards',items:[c[3]]},L('Datos',facts)],sample:facts[0]+' ↔ '+facts[2],why:'La nota pide '+c[2]+', pero se ha preparado '+c[3]+'. Compara el mismo dato en los dos cuadros.',difficulty:{facts:facts.length,sources:2,conflictingFacts:2,visualComparison:true}};
 }
 const s=contradictions[rank>=3?'older':'young'][index],extraLabels={notice:['Lugar','Sala'],schedule:['Día','Apertura'],map:['Referencia cercana','Horario'],recipe:['Medida','Paso final'],booking:['Día','Antelación'],deadline:['Formato','Archivos'],transport:['Duración','Destino'],receipt:['Precio','Fecha']},common=[s[6],...(level>=2?[s[7]]:[]),...(level===3?['Referencia del caso: confirmada; no constan cambios posteriores.','Acceso al edificio: puerta principal.']:[])],fields=extraLabels[s[0]]||['Información adicional','Condición'];
 const facts=[s[3],...common,s[5],...common],split=common.length+1,field={notice:'Material',schedule:'Hora',map:'Entrada',recipe:'Cantidad de agua',booking:'Sede',deadline:'Plazo',transport:'Andén',receipt:'Cantidad'}[s[0]]||'Dato principal';
 const rowsA=seededShuffle([{id:'f0',field,value:s[3]},...common.map((value,i)=>({id:'f'+(i+1),field:level===3&&i>=2?i===2?'Versión del aviso':'Acceso al edificio':fields[i],value}))],(rank+1)*67+level*31+index*17+5);
 const rowsB=seededShuffle([{id:'f'+split,field,value:s[5]},...common.map((value,i)=>({id:'f'+(split+i+1),field:level===3&&i>=2?i===2?'Versión del aviso':'Acceso al edificio':fields[i],value}))],(rank+1)*89+level*43+index*23+11);
 const titles=level===3?[s[2]+' · cartel de avisos',s[4]+' · folleto informativo']:[s[2],s[4]];
 return {task:{kind:'contradiction',facts,sourceDocs:[{title:titles[0],rows:rowsA},{title:titles[1],rows:rowsB}],answer:['f0','f'+split],ordered:false},scenario:'contradiction.'+s[0],q:level===3?'Revisa los dos materiales del mismo caso. Localiza el dato que aparece distinto y marca los dos valores.':'Compara los dos cuadros. Busca el mismo dato en ambas fuentes y marca los valores que no coinciden.',stimulus:[L('Fuentes del mismo caso',facts)],sample:s[3]+' ↔ '+s[5],why:'Las dos fuentes se refieren al mismo caso, pero indican '+s[3]+' y '+s[5]+'. Los demás datos coinciden; no sabemos cuál está actualizado y hay que confirmarlo.',difficulty:{facts:facts.length,sources:2,conflictingFacts:2,distributedAcrossDocuments:level===3}};
}
const ruleSets=[
 {id:'animals',yes:['gato','perro','conejo'],no:['linterna','tijeras','regalo'],rule:'Pulsa al ver un animal. Si es un objeto, no pulses.'},
 {id:'tools',yes:['martillo','pala','llave inglesa'],no:['guitarra','tambor','piano'],rule:'Pulsa al ver una herramienta de reparación o jardín. Si es un instrumento musical, no pulses.'},
 {id:'travel',yes:['brújula','mapa','maleta'],no:['zanahoria','manzana','pan'],rule:'Pulsa al ver un objeto para orientarte o viajar. Si es un alimento, no pulses.'},
 {id:'music',yes:['guitarra','tambor','piano'],no:['tijeras','pala','linterna'],rule:'Pulsa al ver un instrumento musical. Con los demás objetos, no pulses.'},
 {id:'technology',yes:['cámara','teléfono','auriculares'],no:['agenda','recibo','maleta'],rule:'Pulsa al ver un dispositivo electrónico. Con el papel o el equipaje, espera.'},
 {id:'measurement',yes:['calculadora','brújula','regla'],no:['guitarra','tijeras','regalo'],rule:'Pulsa al ver algo que sirve para medir o para orientarte. Con los otros objetos, espera.'}
];
function rules(age,level,index){
 const task=ruleDiscovery.build(age,level,index);
 return {task,scenario:'inductive-rule.'+index,q:'Descubre la regla con los ejemplos.',
   stimulus:[],sample:'Actividad interactiva de descubrimiento progresivo.',
   why:'Compara ejemplos, revisa tu hipótesis y compruébala con un dibujo nuevo.',
   difficulty:{hypotheses:task.hypotheses.length,examples:task.examples.length,progressive:true}};
}
function waitPractice(age,level,index){const early=age==='early',intervalMs=early?[4000,6000,8000][level-1]:[5000,8000,12000][level-1],contexts=['La pantalla se está cargando.','La barra avanza mientras se guarda un archivo.','La aplicación está preparando una lista.','La pantalla muestra el tiempo que falta.'];return {task:{kind:'guidedWait',intervalMs,answer:['complete'],ordered:true,measurementVersion:1},scenario:'guided-wait.screen-load-'+(index%contexts.length),q:'Mira la barra y espera hasta que llegue al final.',stimulus:[T(contexts[index%contexts.length])],sample:'La espera terminó.',why:'La barra llega al final. Esta es una práctica guiada con apoyo visual.',difficulty:{intervalMs,level}};}
const transcriptionWords=[
 ['sol','luna','pala','rana','mesa','nube','pato','limón','ratón','árbol'],
 ['brisa','reloj','planta','ventana','camino','pincel','música','brújula','trébol','glaciar'],
 ['parque','cuaderno','chispa','sendero','cantera','archivo','biblioteca','lámpara','océano','catálogo'],
 ['bitácora','proyecto','contraste','biografía','precisión','calendario','diagnóstico','hipótesis','síntesis','técnica'],
 ['prototipo','contexto','acústica','itinerario','cronología','autonomía','verificación','logística','metáfora','térmico']
];
function falling(age,level,index){
 const source=transcriptionWords[ages.indexOf(age)],count=[4,6,8][level-1];
 const prompts=Array.from({length:count},(_,i)=>source[(i+index*2)%source.length]);
 const windowMs=[10500,9000,7800][level-1];
 return {
  task:{kind:'falling',prompts,windowMs,measurementVersion:1},
  scenario:'transcription.round-'+index,
  q:'Escribe cada palabra tal como aparece y confírmala.',
  stimulus:[T('Puedes pausar y practicar con palabras quietas.')],
  sample:'Actividad con presentación en pantalla.',
  why:'La transcripción comprueba si el texto coincide con la palabra que se mostró.',
  difficulty:{count,windowMs}
 };
}
const builders={rules,wait:waitPractice,words,deduction,change,information,contradiction,falling},cache=new Map();
function pool(age,domain,level=1,family=null,revision=1){
 if(!ages.includes(age)||![1,2,3].includes(level)||!['executive','language','middleLanguage','teenLanguage','attention','literacy','reading','middleReading','speedReasoning'].includes(domain))return [];
 const allowed=domain==='executive'?Object.keys(definitions).filter(kind=>!['words','contradiction','falling','wait'].includes(kind)):domain.includes('Language')||domain==='language'?(family==='falling'?['falling']:['words']):domain==='speedReasoning'?(family==='words'||family==='falling'?[family]:[]):['contradiction'];
 if(family&&!allowed.includes(family))return [];
 const advancedWords=revision>=2&&Boolean(lexicalContexts[age]);
 const key=[age,domain,level,family||'all',revision].join(':');if(cache.has(key))return structuredClone(cache.get(key));const out=[];
 for(const kind of family?[family]:allowed)for(let i=0;i<(kind==='rules'?6:kind==='wait'?4:kind==='information'?8:kind==='words'&&advancedWords&&revision===3?6:4);i++){
  const d=definitions[kind],advanced=kind==='words'&&advancedWords,b=(advanced?situatedWords:builders[kind])(age,level,i),id=[advanced?(i>=4?'cognitive-v3':'cognitive-v2'):'cognitive-v1',age,domain,level,kind,i].join(':');
  const speedWords=domain==='speedReasoning'&&kind==='words',semanticFamily=speedWords?'cognitive.words_selection':'cognitive.'+kind;
  out.push({id,contentKey:id,type:'cognitiveTask',mechanic:kind==='wait'?'guided_wait_v1':kind==='rules'?'rule_discovery_v1':'cognitive_'+kind,domain,level,q:b.q,topic:d.title,stimulus:b.stimulus,sample:b.sample,why:b.why,cognitiveTask:b.task,primaryConstruct:speedWords?'lexicalSelection':d.primaryConstruct,secondaryLoads:d.secondaryLoads,functionalPurpose:speedWords?speedWordPurpose:d.functionalPurpose,semanticFamily,scenarioFamily:b.scenario,qualityDescriptor:{semanticFamily,scenarioFamily:b.scenario},readingDemand:age==='early'?'low':kind==='rules'?'minimal':'medium',visualDemand:kind==='deduction'?'medium':'low',motorDemand:kind==='wait'?'none':kind==='rules'?'untimedSelection':kind==='falling'?'textEntry':'selection',printable:d.printable,ageRoute:age,difficultyProfile:{level,...b.difficulty},responseType:'cognitive'});
 }
 cache.set(key,out);return structuredClone(out);
}
function validate(item,age=item?.ageRoute){const parts=String(item?.contentKey||'').split(':'),canonical=pool(age,item?.domain,item?.level,parts[4],parts[0]==='cognitive-v3'?3:parts[0]==='cognitive-v2'?2:1).find(x=>x.contentKey===item.contentKey);if(!canonical)throw Error('Familia o edad no registrada.');const locale=root.LocaleContent||(typeof require==='function'&&require('./locale-content')),expected=item.localization?locale.localizeItem(canonical,item.localization.locale,item.domain):canonical;for(const field of Object.keys(canonical))if(JSON.stringify(item[field])!==JSON.stringify(expected[field]))throw Error('La actividad o su respuesta han cambiado: '+field);return true;}
function grade(item,response){validate(item);const t=item.cognitiveTask;if(t.kind==='falling')return false;if(!Array.isArray(response)||response.some(x=>typeof x!=='string'))return false;if(t.kind==='words')return response.length===1&&wordFits(response[0],t);const answer=t.answer;if(new Set(response).size!==response.length&&!t.ordered)return false;return JSON.stringify(t.ordered?response:[...response].sort())===JSON.stringify(t.ordered?answer:[...answer].sort());}
// Only classify semantic alternatives and counterexamples with a reviewed explanation.
const semanticReviews=[
 {cue:lexicalContexts.primary[1][1][0][0],accept:['cinta de medir','regla graduada','flexómetro'],
  explanation:'Tiene una escala para medir el largo del cartón.',
  reject:[[['tijeras','cúter','lija'],'Esta herramienta no permite medir el largo.']]},
 {cue:lexicalContexts.primary[3][1][0][0],accept:['gorrión','mirlo','jilguero'],
  explanation:'Es un ave que vuela y puede anidar en árboles.',
  reject:[[['pingüino','avestruz'],'Es un ave que no puede volar.'],[['pez','delfín','ballena'],'Es un animal acuático que no vuela ni anida en árboles.']]},
 {cue:lexicalContexts.primary[3][1][1][0],accept:['marsopa','manatí','foca','nutria marina'],
  explanation:'Es un mamífero acuático que respira aire y alimenta a sus crías con leche.',
  reject:[[['trucha','sardina','tiburón'],'Es un pez y no alimenta a sus crías con leche.']]}
];
function productionVerdict(item,word){
 validate(item);
 const task=item.cognitiveTask,w=norm(word),c=task.constraints;
 if(task.accepted){
  const review=semanticReviews.find(entry=>entry.cue===task.cue);
  if(wordFits(w,task)||review?.accept.some(value=>norm(value)===w))
   return {status:'correct',feedback:review?.explanation||'La palabra expresa lo que se necesita en esta situación.'};
  const counterexample=review?.reject.find(([words])=>words.some(value=>norm(value)===w));
  if(counterexample)return {status:'incorrect',feedback:counterexample[1]};
 }else{
  const category=Object.entries(lexicon).find(([,words])=>words.some(value=>norm(value)===w))?.[0];
  if(category){
   const labels={animales:'un animal',alimentos:'un alimento',herramientas:'una herramienta',acciones:'una acción'};
   if(category!==c.category)return {status:'incorrect',feedback:'La consigna pide '+labels[c.category]+'.'};
   const unmet=[
    [c.starts&&!w.startsWith(c.starts),'Debe empezar por «'+c.starts+'».'],
    [c.contains&&!w.includes(c.contains),'Debe contener «'+c.contains+'».'],
    [c.excludes&&w.includes(c.excludes),'No debe contener «'+c.excludes+'».'],
    [c.suffix&&!w.endsWith(c.suffix),'Debe terminar en «'+c.suffix+'».'],
    [c.minLength&&w.length<c.minLength,'Debe tener al menos '+c.minLength+' letras.']
   ].find(([missing])=>missing);
   return unmet?{status:'incorrect',feedback:unmet[1]}:{status:'correct',feedback:'Es '+labels[c.category]+' y cumple todas las condiciones.'};
  }
 }
 return {status:'unverifiable',feedback:'No puedo comprobar esta palabra automáticamente'};
}
const productionStatus=(item,word)=>productionVerdict(item,word).status;
function paperEligible(item){
 if(!item||item.interactiveOnly||item.audioMemory||item.roomSpeedTask||item.interactionTask||item.printable==='interactive-only')return false;
 if((item.sourceDomain||item.domain)==='english'&&item.requiresStimulus!==false&&!item.stimulus?.length&&!item.scenario&&!item.text)return false;
 if(item.type==='executed')return ['cancel','compare','plan','follow','serial','spatial'].includes(item.execution?.kind);
 return true;
}
function printable(item,age){
 validate(item,age);
 if(item.printable==='interactive-only')throw Error('Esta actividad requiere presentación temporal en pantalla.');
 const task=item.cognitiveTask;
 let {q:question,stimulus,sample:solution}=item;
 let options=[],administration='',responseType='written';
 if(task.kind==='words'){
  if(wordResponseMode(item)==='selection'){
   options=wordChoices(item);
   stimulus=stimulus.filter(block=>block.label!=='Opciones');
   question='Marca todas las palabras que cumplen las condiciones.';
   solution=options.filter(word=>wordFits(word,task)).join(' · ');
   responseType='choice';
  }else{
   stimulus=stimulus.filter(block=>block.label!=='Opciones');
   question='Escribe una palabra o expresión que cumpla las condiciones.';
   solution='Ejemplos aceptados · '+(task.accepted||Object.values(lexicon).flat().filter(word=>wordFits(word,task))).join(' · ');
   administration='Si propone otra respuesta, comprueba todas las condiciones antes de valorar.';
  }
 }
 if(task.kind==='deduction')question+=' Escribe el número de la tarjeta que cumple todas las pistas.';
 if(task.kind==='change')question+=' Escribe el plan corregido, paso a paso.';
 if(task.kind==='contradiction')question='Compara las dos fuentes. Escribe el dato que no coincide y el valor que aparece en cada una.';
 return {question,stimulus,options,tokens:[],writingRubric:[],responseType,solution,administration};
}
function wordResponseMode(item){
 validate(item);
 if(item.cognitiveTask.kind!=='words')throw Error('Se requiere una actividad de vocabulario.');
 return ['early','junior'].includes(item.ageRoute)&&item.level<=2?'selection':'written';
}
function wordChoices(item){
 if(wordResponseMode(item)!=='selection')return [];
 const task=item.cognitiveTask;
 const alternative=lexicon[task.constraints.category].find(w=>w!==task.answer[0]&&wordFits(w,task));
 return [...new Set([...task.options,...(alternative?[alternative]:[])])].sort((a,b)=>a.localeCompare(b,'es'));
}
function gradeWordSelection(item,response){
 const correct=wordChoices(item).filter(word=>wordFits(word,item.cognitiveTask));
 return correct.length>0&&Array.isArray(response)&&response.length===correct.length&&new Set(response).size===correct.length&&response.every(word=>correct.includes(word));
}
function matchesTranscription(prompt,value){
 const normalize=word=>String(word).trim().normalize('NFC').toLocaleLowerCase('es');
 return normalize(prompt)===normalize(value);
}
const api={pool,validate,grade,printable,productionStatus,productionVerdict,definitions,lexicon,wordFits,wordResponseMode,wordChoices,gradeWordSelection,matchesTranscription,paperEligible};root.CognitiveFamilies=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
