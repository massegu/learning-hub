(function (root) {
  'use strict';

  /**
   * GLIAX MVP-RD01 — P2 Lote 1 (37 Category B structured IN exercises: M1, M3, M4, M6).
   * Source of truth: GLIAX_P2B_R3_CIERRE_DOCUMENTAL.zip (Matrices A & C).
   *
   * IMPORTANT: All 37 exercises are staged (catalogStatus: 'staged') and remain
   * strictly EXCLUDED from the active ordinary catalog until explicitly activated.
   */

  const ITEMS = Object.freeze([
  {
    "id": "IN193-B3-01",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "early",
    "ageLabel": "6–7 · Explora",
    "ageIdentity": "explora",
    "level": 1,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "recipient-identity (identificación del destinatario)",
      "secondary": "atención selectiva a atributos pertinentes",
      "operation": "I"
    },
    "presentation": {
      "prompt": "En la mesa hay un sobre cerrado. Eva y Teo esperan un recado de casa. Marca lo que necesitas mirar antes de dárselo a uno de los dos.",
      "visibleInit": "Sobre cerrado sin destinatario a la vista; Eva y Teo esperando.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El nombre escrito en el sobre"
        },
        {
          "id": "B",
          "label": "El color del sobre"
        },
        {
          "id": "C",
          "label": "Quién llegó primero a la mesa"
        },
        {
          "id": "D",
          "label": "El tamaño del papel de dentro"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "rasgo superficial",
        "C": "orden de llegada irrelevante",
        "D": "no identifica destinatario y exigiría abrirlo"
      }
    },
    "feedback": {
      "correct": "¡Bien! El nombre escrito en el sobre dice para quién es.",
      "partial": "Has marcado el nombre, pero lo otro no dice para quién es el sobre.",
      "incorrect": "El color, el tamaño o quién llegó antes no dicen para quién es el sobre.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-03",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "early",
    "ageLabel": "6–7 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M3",
    "phases": 1,
    "construct": {
      "primary": "matching-code (correspondencia por código visual)",
      "secondary": "identificación de clave oculta",
      "operation": "I"
    },
    "presentation": {
      "prompt": "Una caja tiene una estrella y otra tiene una luna. Tu compañera sujeta tu tarjeta boca abajo y tú no la ves. ¿Qué le preguntas para elegir tu caja a la primera?",
      "visibleInit": "Dos cajas etiquetadas (estrella / luna) y tarjeta boca abajo.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Qué dibujo hay en mi tarjeta"
        },
        {
          "id": "B",
          "label": "Cuál de las dos cajas pesa más"
        },
        {
          "id": "C",
          "label": "Si la tarjeta es de cartón o de papel"
        },
        {
          "id": "D",
          "label": "En qué caja hay más piezas dentro"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "peso no vincula tarjeta con caja",
        "C": "material irrelevante",
        "D": "cantidad no identifica el código"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! El dibujo de tu tarjeta te dice qué caja es la tuya.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "El peso, el material o cuántas piezas hay no dicen qué caja coincide con tu tarjeta.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-04",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "early",
    "ageLabel": "6–7 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "route-branch-destination (inferencia por complemento binario)",
      "secondary": "reconocimiento de estrategias equivalentes",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Al final del pasillo hay dos puertas cerradas y sin cartel: una lleva al patio y la otra al comedor. Quieres ir al patio sin equivocarte. Marca lo que te ayudaría a elegir bien.",
      "visibleInit": "Dos puertas cerradas idénticas sin cartel; 2 destinos conocidos (patio y comedor).",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "A dónde lleva la puerta de la izquierda"
        },
        {
          "id": "B",
          "label": "A dónde lleva la puerta de la derecha"
        },
        {
          "id": "C",
          "label": "Qué puerta tiene el pomo más brillante"
        },
        {
          "id": "D",
          "label": "A qué hora empieza el comedor"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "C": "rasgo estético irrelevante",
        "D": "horario no ubica la puerta"
      }
    },
    "feedback": {
      "correct": "¡Bien pensado! Como solo hay dos puertas y dos sitios, saber a dónde va cualquiera de ellas basta.",
      "partial": "Has marcado un dato útil, pero el pomo o la hora no ayudan a elegir puerta.",
      "incorrect": "El pomo o la hora del comedor no dicen qué puerta lleva al patio.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-03",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "early",
    "ageLabel": "6–7 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M3",
    "phases": 1,
    "construct": {
      "primary": "signal-already-fired (estado de evento disparador)",
      "secondary": "control inhibitorio ante regla condicional",
      "operation": "I"
    },
    "presentation": {
      "prompt": "La norma dice: «Solo se entra al aula después de que suene la campana». Acabas de llegar al pasillo y no sabes qué ha pasado antes. ¿Qué compruebas antes de abrir la puerta?",
      "visibleInit": "Regla condicional de entrada; llegada tardía sin audición previa.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Si la campana ya ha sonado"
        },
        {
          "id": "B",
          "label": "Si la puerta tiene llave"
        },
        {
          "id": "C",
          "label": "Si tus amigos llevan la mochila puesta"
        },
        {
          "id": "D",
          "label": "Cuántas mesas hay dentro del aula"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "estado físico de la puerta no indica la señal",
        "C": "indicio indirecto no fiable",
        "D": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Eso es! Solo puedes entrar si la campana ya ha sonado.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Eso no te confirma si la campana ya sonó antes de que llegaras.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-06",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "early",
    "ageLabel": "6–7 · Explora",
    "ageIdentity": "explora",
    "level": 3,
    "modality": "M4",
    "phases": 1,
    "construct": {
      "primary": "prior-position-reference (referencia a estado previo)",
      "secondary": "razonamiento temporal sin carga de recuerdo",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Regla del juego: «Empieza quien estaba justo detrás de Ada antes de cambiar de sitio». Ahora todos se han movido y ves que Bruno está detrás de Ada. ¿Qué necesitas saber para elegir a quien empieza?",
      "visibleInit": "Tarjeta «Antes» permanentemente tapada («?»); tarjeta «Ahora» visible (Ada → Bruno → Sara) con flecha de sentido.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Quién estaba detrás de Ada antes de cambiar de sitio"
        },
        {
          "id": "B",
          "label": "Quién está ahora delante de Bruno"
        },
        {
          "id": "C",
          "label": "Cuántos niños hay en el corro"
        },
        {
          "id": "D",
          "label": "Quién cambió de sitio más rápido"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "posición actual no sirve",
        "C": "total no identifica la persona",
        "D": "velocidad irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! La regla habla de cómo estaban colocados antes del cambio, no ahora.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Mirar cómo están ahora no basta porque todos cambiaron de sitio.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-06",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 1,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "permission-for-recipient (alcance del permiso por destinatario)",
      "secondary": "distinción de audiencias (privada vs. grupal)",
      "operation": "I"
    },
    "presentation": {
      "prompt": "Tu equipo ha terminado un mural con dibujos de Lara. Lara dio permiso para enseñárselo a la profesora, pero ahora queréis mandar una foto al chat de toda la clase. Marca lo que debes confirmar antes de enviarla.",
      "visibleInit": "Permiso existente limitado a la profesora; nueva audiencia: chat de toda la clase.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "Si Lara autoriza que toda la clase vea su dibujo en el chat"
        },
        {
          "id": "B",
          "label": "Si a la profesora le gustó el mural"
        },
        {
          "id": "C",
          "label": "Si la foto se ve nítida"
        },
        {
          "id": "D",
          "label": "Si el chat tiene muchos mensajes hoy"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "el permiso a la profesora no autoriza compartirlo en el chat",
        "C": "calidad técnica irrelevante para el consentimiento",
        "D": "actividad del chat irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Bien! Dar permiso para enseñarlo a la profesora no es lo mismo que autorizar enviarlo al chat de toda la clase.",
      "partial": "Has marcado el permiso clave, pero el otro dato no autoriza compartirlo en el chat.",
      "incorrect": "Que le gustara a la profesora o que la foto sea nítida no sustituye el permiso de Lara para el chat.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-08",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 1,
    "modality": "M4",
    "phases": 2,
    "construct": {
      "primary": "source-attribution (atribución de fuente/destinatario)",
      "secondary": "aplicación selectiva de instrucciones",
      "operation": "R"
    },
    "presentation": {
      "prompt": "En el tablón se han mezclado dos avisos de 3.º A y 3.º B, y la clase destinataria está tapada. Un aviso pide cartulina azul y otro pide tijeras. Tú eres de 3.º B. ¿Qué campo necesitas comprobar primero?",
      "visibleInit": "Dos notas en el tablón con cabecera «Clase: [oculto]»; textos «Traer cartulina azul» y «Traer tijeras».",
      "revealedLater": "Fase 2: Aviso 1 = 3.º A (cartulina azul); Aviso 2 = 3.º B (tijeras)."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "A qué clase va dirigido cada aviso"
        },
        {
          "id": "B",
          "label": "El color exacto de la cartulina"
        },
        {
          "id": "C",
          "label": "Si la hoja está sujeta con chincheta o celo"
        },
        {
          "id": "D",
          "label": "Cuántas palabras tiene cada aviso"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "ya visible y no atribuye clase",
        "C": "formato irrelevante",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Como eres de 3.º B, ¿qué debes meter en tu mochila?",
        "revealedData": "Fase 2: Aviso 1 = 3.º A (cartulina azul); Aviso 2 = 3.º B (tijeras).",
        "options": [
          {
            "id": "P2_1",
            "label": "Tijeras"
          },
          {
            "id": "P2_2",
            "label": "Cartulina azul"
          },
          {
            "id": "P2_3",
            "label": "Las dos cosas"
          },
          {
            "id": "P2_4",
            "label": "Nada"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "3.º B -> Aviso 2 -> Tijeras"
      }
    },
    "feedback": {
      "correct": "¡Exacto! Primero compruebas qué aviso es de 3.º B y después llevas solo lo que pide tu clase (tijeras).",
      "partial": "Has comprobado el campo correcto; fíjate bien en qué material corresponde a 3.º B.",
      "incorrect": "Sin comprobar a qué clase va cada aviso puedes meter en la mochila el material de otra clase.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-09",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 1,
    "modality": "M3",
    "phases": 1,
    "construct": {
      "primary": "shared-item-invariant (continuidad del objeto desplazado)",
      "secondary": "actualización de ubicación espacial",
      "operation": "I"
    },
    "presentation": {
      "prompt": "La clase anterior guardó la lupa dentro de la bandeja verde, junto a la ventana. Nadie ha sacado la lupa de esa bandeja, pero en el recreo han cambiado de sitio todas las bandejas. ¿Qué dato te sirve para encontrarla ahora?",
      "visibleInit": "Continuidad explícita del objeto dentro de la bandeja verde; reubicación global de bandejas.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Dónde está colocada ahora la bandeja verde"
        },
        {
          "id": "B",
          "label": "Qué clase usó la lupa antes del recreo"
        },
        {
          "id": "C",
          "label": "En qué estante estaba la bandeja antes del recreo"
        },
        {
          "id": "D",
          "label": "Cuántas bandejas hay en total en el aula"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "usuario previo irrelevante",
        "C": "posición obsoleta tras moverlas",
        "D": "conteo global irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Bien! Como la lupa sigue dentro de la bandeja verde, solo necesitas saber dónde está esa bandeja ahora.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Las bandejas se movieron en el recreo: saber dónde estaban antes ya no sirve.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-07",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M4",
    "phases": 1,
    "construct": {
      "primary": "current-vs-old-version (precedencia de versión vigente)",
      "secondary": "comparación de dos fuentes temporales",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Tienes dos notas de la excursión de mañana. La nota 1 dice: «Salimos desde el patio». La nota 2 dice: «Salimos desde la puerta grande». En tu colegio, cuando hay dos notas, vale la más nueva. Las notas no tienen la fecha a la vista y la profe ya se ha ido. ¿Qué necesitas saber para elegir el lugar?",
      "visibleInit": "Dos notas contradictorias de la misma excursión sin fecha visible; regla «vale la más nueva».",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Qué día se escribió cada una de las dos notas"
        },
        {
          "id": "B",
          "label": "Qué día se escribió la nota 1"
        },
        {
          "id": "C",
          "label": "Qué nota tiene más palabras"
        },
        {
          "id": "D",
          "label": "De qué color es el papel de cada nota"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [
        [
          "B"
        ]
      ],
      "distractors": {
        "B": "una sola fecha no permite comparar cuál es más nueva",
        "C": "sesgo de longitud",
        "D": "formato irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Bien! Con el día de las dos notas sabes cuál es la más nueva y esa es la que vale.",
      "partial": "Te acercas: con la fecha de una sola nota todavía no puedes saber cuál es la más nueva.",
      "incorrect": "Las palabras o el color del papel no dicen qué nota es la más nueva.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-08",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "compare-stock-and-demand (comparación de existencias y demanda)",
      "secondary": "reconocimiento de conjuntos alternativos suficientes",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Tienes 12 cartulinas para un taller y quieres saber si llegan para todo el grupo. Cada persona usará el mismo número de cartulinas. Marca la información que te permitiría saberlo.",
      "visibleInit": "Stock fijo = 12 cartulinas; reparto homogéneo por persona.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas personas vienen al taller"
        },
        {
          "id": "B",
          "label": "Cuántas cartulinas necesita cada persona"
        },
        {
          "id": "C",
          "label": "El total de cartulinas que hacen falta en el taller"
        },
        {
          "id": "D",
          "label": "De qué colores son las 12 cartulinas"
        },
        {
          "id": "E",
          "label": "Quién repartió las cartulinas ayer"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B"
        ],
        [
          "C"
        ],
        [
          "A",
          "B",
          "C"
        ]
      ],
      "partialSets": [
        [
          "A"
        ],
        [
          "B"
        ]
      ],
      "distractors": {
        "D": "color irrelevante para cantidad",
        "E": "pasado irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Tanto con personas y cartulinas por persona como con el total que hace falta puedes comprobar si 12 llegan.",
      "partial": "Con solo uno de esos datos aún no puedes calcular el total de cartulinas que hacen falta.",
      "incorrect": "El color o quién repartió ayer no dicen si 12 cartulinas alcanzan.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-10",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "alternating-pattern-phase (fase de alternancia binaria)",
      "secondary": "inferencia de siguiente estado",
      "operation": "O"
    },
    "presentation": {
      "prompt": "En el taller siempre se alternan un turno de lectura y uno de dibujo, nunca dos iguales seguidos. Acabas de llegar. ¿Qué dato te permite saber qué toca ahora?",
      "visibleInit": "Regla estricta Lectura ↔ Dibujo sin repeticiones.",
      "revealedLater": "Fase 2: «Turno recién terminado: Lectura»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Qué actividad acaba de terminar"
        },
        {
          "id": "B",
          "label": "Cuántos minutos dura cada turno"
        },
        {
          "id": "C",
          "label": "Si a la clase le gusta más leer o dibujar"
        },
        {
          "id": "D",
          "label": "Cuántas mesas hay en el taller"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "duración no indica fase",
        "C": "gustos no alteran la regla",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Si acaba de terminar Lectura, ¿qué toca ahora?",
        "revealedData": "Fase 2: «Turno recién terminado: Lectura».",
        "options": [
          {
            "id": "P2_1",
            "label": "Dibujo"
          },
          {
            "id": "P2_2",
            "label": "Lectura"
          },
          {
            "id": "P2_3",
            "label": "No se puede saber"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "alt(Lectura) = Dibujo"
      }
    },
    "feedback": {
      "correct": "¡Eso es! Sabiendo que acaba de terminar Lectura, ahora toca Dibujo.",
      "partial": "Has elegido bien el dato; recuerda que nunca se repiten dos turnos iguales seguidos.",
      "incorrect": "Para saber qué toca en una alternancia necesitas saber qué actividad acaba de terminar.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-11",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 2,
    "modality": "M4",
    "phases": 1,
    "construct": {
      "primary": "same-object-or-copy (identidad frente a copia)",
      "secondary": "comparación por identificador único",
      "operation": "I"
    },
    "presentation": {
      "prompt": "Las listas del equipo Rojo y del equipo Azul muestran el mismo dibujo de una tarjeta de préstamo. Cada tarjeta del centro tiene un número único. ¿Qué comparas para saber si comparten una misma tarjeta o son dos tarjetas distintas?",
      "visibleInit": "Dos listas con idéntico icono de tarjeta; condición de número único por ejemplar.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "El número de identificación de cada tarjeta"
        },
        {
          "id": "B",
          "label": "El tamaño del dibujo en cada lista"
        },
        {
          "id": "C",
          "label": "En qué puesto aparece en cada lista"
        },
        {
          "id": "D",
          "label": "El nombre del equipo que la anotó"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "formato visual",
        "C": "posición de lista irrelevante",
        "D": "dos equipos distintos pueden compartir la misma tarjeta"
      }
    },
    "feedback": {
      "correct": "¡Bien! Dos tarjetas distintas pueden tener el mismo dibujo, pero el número único dice si es la misma o son dos.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "El tamaño del dibujo, la posición o el nombre del equipo no distinguen una tarjeta compartida de dos copias.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-09",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 3,
    "modality": "M6",
    "phases": 1,
    "construct": {
      "primary": "new-condition-eligibility (disyunción con un término fallido)",
      "secondary": "evaluación de elegibilidad por alternativa",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Para participar en la gincana hay que cumplir al menos una de estas condiciones: haberse apuntado antes o pertenecer al equipo azul. Sabes que Santi no se apuntó antes. ¿Qué debes comprobar ahora?",
      "visibleInit": "Regla OR explícita; primera rama descartada (✗); segunda rama sin comprobar (?).",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Si Santi pertenece al equipo azul"
        },
        {
          "id": "B",
          "label": "Si Santi puede apuntarse la semana próxima"
        },
        {
          "id": "C",
          "label": "Si los demás del equipo azul ya se apuntaron"
        },
        {
          "id": "D",
          "label": "Nada: como no se apuntó, ya no puede jugar"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "otra fecha",
        "C": "otros jugadores no deciden por Santi",
        "D": "trampa AND (confunde «o» con «y»)"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Como basta cumplir una de las dos condiciones, todavía puede jugar si pertenece al equipo azul.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "La regla dice «al menos una»: fallar la primera condición no lo descarta si cumple la segunda.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-13",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "junior",
    "ageLabel": "8–10 · Explora",
    "ageIdentity": "explora",
    "level": 3,
    "modality": "M1",
    "phases": 2,
    "construct": {
      "primary": "minimum-two-charge-cycles (autonomía acumulada frente a capacidad)",
      "secondary": "comprobación cuantitativa de suficiencia",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Vas a usar una batería para dos sesiones seguidas de robótica, sin cargarla entre medias. Empieza cargada del todo y la primera sesión dura 40 minutos. Marca los datos imprescindibles para saber si aguantará.",
      "visibleInit": "Batería al 100 %; Sesión 1 = 40 min; Sesión 2 = ?; Autonomía total = ?.",
      "revealedLater": "Fase 2: Sesión 2 = 35 min; Autonomía = 70 min."
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "Cuánto dura la segunda sesión"
        },
        {
          "id": "B",
          "label": "Cuántos minutos funciona la batería cargada del todo"
        },
        {
          "id": "C",
          "label": "Cuánto tarda en cargarse en casa"
        },
        {
          "id": "D",
          "label": "Cuántos robots hay en el taller"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [
        [
          "A"
        ],
        [
          "B"
        ]
      ],
      "distractors": {
        "C": "tiempo de recarga en casa ≠ autonomía",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Con 40 min + 35 min y una autonomía de 70 min, ¿aguantará la batería?",
        "revealedData": "Fase 2: Sesión 2 = 35 min; Autonomía = 70 min.",
        "options": [
          {
            "id": "P2_1",
            "label": "Sí, sobran 5 minutos"
          },
          {
            "id": "P2_2",
            "label": "No, faltan 5 minutos"
          },
          {
            "id": "P2_3",
            "label": "Justo al minuto"
          },
          {
            "id": "P2_4",
            "label": "No se puede saber"
          }
        ],
        "acceptedIds": [
          "P2_2"
        ],
        "check": "40 + 35 = 75 > 70 -> falta 5 min"
      }
    },
    "feedback": {
      "correct": "¡Exacto! 40 + 35 = 75 minutos, que supera los 70 minutos de autonomía: faltan 5 minutos.",
      "partial": "Te falta un dato (o vuelve a sumar las dos sesiones frente a los 70 minutos).",
      "incorrect": "Necesitas lo que dura la segunda sesión y lo que aguanta la batería; el tiempo de carga en casa no sirve.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-11",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 1,
    "modality": "M4",
    "phases": 1,
    "construct": {
      "primary": "comparison-unit (unidad de medida ausente)",
      "secondary": "inhibición de comparación numérica bruta",
      "operation": "I"
    },
    "presentation": {
      "prompt": "En la tienda de deportes ves dos etiquetas sin unidad: Cuerda A «8» y Cuerda B «100». Quieres saber cuál es más larga antes de comprar. ¿Qué información falta para poder compararlas?",
      "visibleInit": "Etiqueta A: «8» · Etiqueta B: «100» sin símbolo de unidad.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "En qué unidad de longitud está medida cada cuerda"
        },
        {
          "id": "B",
          "label": "Qué grosor tiene cada cuerda"
        },
        {
          "id": "C",
          "label": "No falta nada: 100 es mayor que 8"
        },
        {
          "id": "D",
          "label": "De qué material están fabricadas"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "otra magnitud",
        "C": "sesgo numérico bruto (8 m > 100 cm)",
        "D": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Exacto! Sin la unidad (por ejemplo, 8 m frente a 100 cm) el número solo puede engañar.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Comparar 8 y 100 sin conocer sus unidades puede llevar al resultado contrario (8 m es más largo que 100 cm).",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-16",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 1,
    "modality": "M3",
    "phases": 1,
    "construct": {
      "primary": "relevant-score-definition (criterio de dato puntuable)",
      "secondary": "filtrado de registros heterogéneos",
      "operation": "I"
    },
    "presentation": {
      "prompt": "En el juego de encestar del patio, cada canasta del partido vale 1 punto. En la pizarra, el equipo Verde tiene 14 marcas y el Naranja, 11. El árbitro avisa de que también se apuntaron los tiros de calentamiento. ¿Qué dato necesitas para saber quién va ganando?",
      "visibleInit": "Tabla Verde = 14 marcas, Naranja = 11 marcas; regla explícita «cada canasta del partido vale 1 punto».",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas marcas de cada equipo son canastas del partido"
        },
        {
          "id": "B",
          "label": "Cuántas marcas tiene cada equipo en total"
        },
        {
          "id": "C",
          "label": "Cuántas marcas de calentamiento tiene el equipo Verde"
        },
        {
          "id": "D",
          "label": "Cuántos jugadores hay en el banquillo"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "ya visible y mezcla ensayos",
        "C": "dato de un solo equipo es insuficiente",
        "D": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Bien! Como cada canasta del partido vale 1 punto, necesitas saber cuántas marcas de cada equipo corresponden al partido.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "El total mezcla calentamiento con partido, y conocer solo al equipo Verde no permite comparar.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-13",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 2,
    "modality": "M3",
    "phases": 2,
    "construct": {
      "primary": "divisibility-missing-divisor (divisor faltante en reparto exacto)",
      "secondary": "comprobación de divisibilidad",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Tienes 18 semillas y un paquete de sobres. Quieres usar todos los sobres del paquete, poner la misma cantidad de semillas en cada uno y que no sobre ninguna. ¿Qué dato necesitas saber?",
      "visibleInit": "18 semillas; paquete cerrado con número fijo de sobres; restricción «usar todos los sobres».",
      "revealedLater": "Fase 2: «El paquete tiene 6 sobres»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántos sobres hay en el paquete"
        },
        {
          "id": "B",
          "label": "Cuántas semillas te gustaría poner en cada sobre"
        },
        {
          "id": "C",
          "label": "De qué tamaño es cada semilla"
        },
        {
          "id": "D",
          "label": "Cuántos días tardan en germinar"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "insuficiente cuando el número de sobres está fijado (falso positivo corregido en R2)",
        "C": "irrelevante",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Con 18 semillas y 6 sobres, ¿se puede repartir sin que sobre ninguna?",
        "revealedData": "Fase 2: «El paquete tiene 6 sobres».",
        "options": [
          {
            "id": "P2_1",
            "label": "Sí: 3 semillas por sobre (6 × 3 = 18)"
          },
          {
            "id": "P2_2",
            "label": "No: sobran 2 semillas"
          },
          {
            "id": "P2_3",
            "label": "Sí: 4 semillas por sobre"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "18 % 6 === 0, 18 / 6 = 3"
      }
    },
    "feedback": {
      "correct": "¡Exacto! Como hay que usar todos los sobres del paquete, necesitas saber cuántos son; 6 divide a 18 (3 semillas por sobre).",
      "partial": "Has identificado el dato correcto; comprueba si 18 se divide exactamente entre 6.",
      "incorrect": "Elegir cuántas semillas quieres por sobre no basta si el número de sobres del paquete ya viene fijado.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-17",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 2,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "unknown-baseline-delta (línea base desconocida con variación)",
      "secondary": "reconocimiento de vías equivalentes (indirecta vs. directa)",
      "operation": "O"
    },
    "presentation": {
      "prompt": "El sensor del invernadero marca «+4 °C en la última hora», pero la pantalla principal se apagó. Hay que abrir la ventana si ahora supera los 24 °C. Marca los datos que, por sí solos, te permitirían decidir.",
      "visibleInit": "Delta = +4 °C; umbral = > 24 °C; temperatura actual y temperatura hace 1 h desconocidas.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "La temperatura que había hace una hora"
        },
        {
          "id": "B",
          "label": "La temperatura actual medida con otro termómetro"
        },
        {
          "id": "C",
          "label": "La temperatura máxima de la semana pasada"
        },
        {
          "id": "D",
          "label": "Cuántas ventanas tiene el invernadero"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "C": "dato pasado no determina hoy",
        "D": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Tanto sumar 4 °C a la temperatura de hace una hora como medir la temperatura actual resuelven la decisión.",
      "partial": "Has marcado un dato suficiente, pero el otro no permite conocer la temperatura actual.",
      "incorrect": "La máxima de la semana pasada o el número de ventanas no dicen si ahora supera los 24 °C.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-14",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 3,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "compare-after-shared-cost (comparación con coste base compartido)",
      "secondary": "equivalencia entre comparar diferencial o total",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Dos papelerías online cobran exactamente 14 € por los materiales de tu maqueta y no tienen otros recargos salvo los gastos de envío, que aún no has visto. Marca los datos que, por sí solos, permiten saber dónde pagarás menos en total.",
      "visibleInit": "Precio base idéntico (14 €) en ambas tiendas; sin otros recargos; envío desconocido.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "Los gastos de envío de las dos tiendas"
        },
        {
          "id": "B",
          "label": "El precio total final en cada tienda"
        },
        {
          "id": "C",
          "label": "El número de productos que vende cada tienda"
        },
        {
          "id": "D",
          "label": "Si las dos tiendas aceptan devoluciones en 30 días"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "C": "catálogo irrelevante",
        "D": "política de devolución no cambia el precio"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Como el precio base es igual en las dos tiendas, basta comparar los gastos de envío o el precio final.",
      "partial": "Has marcado un dato que sirve, pero el otro no influye en cuánto pagarás.",
      "incorrect": "El tamaño del catálogo o las devoluciones no indican en qué tienda pagarás menos.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-15",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 3,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "quantity-after-removals (balance neto tras altas y bajas)",
      "secondary": "cálculo de saldo final",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Al empezar la semana había 20 participantes en el torneo de ajedrez. El martes se apuntaron 2 más y el miércoles hubo varias bajas sin anotar. ¿Qué dato necesitas para saber cuántos siguen inscritos hoy?",
      "visibleInit": "Inicio = 20; Altas = +2; Bajas = ?.",
      "revealedLater": "Fase 2: «Bajas = 5»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas personas se dieron de baja el miércoles"
        },
        {
          "id": "B",
          "label": "El nombre de las 2 personas nuevas"
        },
        {
          "id": "C",
          "label": "Cuántas partidas se jugaron la semana pasada"
        },
        {
          "id": "D",
          "label": "Cuántos tableros hay en el club"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "nombres no cambian recuento",
        "C": "irrelevante",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Con 20 iniciales, 2 altas y 5 bajas, ¿cuántos siguen inscritos?",
        "revealedData": "Fase 2: «Bajas = 5».",
        "options": [
          {
            "id": "P2_1",
            "label": "15"
          },
          {
            "id": "P2_2",
            "label": "17"
          },
          {
            "id": "P2_3",
            "label": "23"
          },
          {
            "id": "P2_4",
            "label": "27"
          }
        ],
        "acceptedIds": [
          "P2_2"
        ],
        "check": "20 + 2 - 5 = 17"
      }
    },
    "feedback": {
      "correct": "¡Correcto! 20 + 2 − 5 = 17 participantes inscritos hoy.",
      "partial": "Has identificado el dato faltante; revisa la operación 20 + 2 − 5.",
      "incorrect": "El estado actual depende del número de bajas, la única variación sin contar.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-21",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "primary",
    "ageLabel": "11–12 · Desafía",
    "ageIdentity": "desafia",
    "level": 3,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "infer-correct-branch-from-exception (regla con excepción condicional)",
      "secondary": "ejecución de rama condicional",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Llevas una caja grande de libros. La norma dice: «Las cajas grandes entran por la rampa; solo si la rampa está cerrada se usa la puerta lateral». Desde el patio no ves la rampa. ¿Qué dato decide qué acceso debes tomar?",
      "visibleInit": "Regla con excepción; estado de la rampa desconocido.",
      "revealedLater": "Fase 2: «Rampa: Cerrada por obras»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Si la rampa está abierta o cerrada en este momento"
        },
        {
          "id": "B",
          "label": "Si la puerta lateral es más ancha que la rampa"
        },
        {
          "id": "C",
          "label": "Cuántos libros caben en una caja pequeña"
        },
        {
          "id": "D",
          "label": "Qué acceso usan quienes no llevan caja"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "no cambia la norma",
        "C": "otra categoría de caja",
        "D": "otro caso"
      },
      "phase2": {
        "prompt": "Como llevas una caja grande y la rampa está cerrada, ¿por dónde entras?",
        "revealedData": "Fase 2: «Rampa: Cerrada por obras».",
        "options": [
          {
            "id": "P2_1",
            "label": "Por la puerta lateral"
          },
          {
            "id": "P2_2",
            "label": "Esperar frente a la rampa cerrada"
          },
          {
            "id": "P2_3",
            "label": "Por la puerta principal"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "rampa cerrada -> excepcion -> puerta lateral"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Al confirmarse que la rampa está cerrada se activa la excepción y corresponde la puerta lateral.",
      "partial": "Has comprobado la condición correcta; ahora aplica la excepción de la norma.",
      "incorrect": "La excepción solo se activa si la rampa está cerrada, así que eso es lo primero que debes comprobar.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-16",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M4",
    "phases": 2,
    "construct": {
      "primary": "entity-match-identifier (vinculación de entidad por identificador)",
      "secondary": "secuencia temporal de estados tras confirmar identidad",
      "operation": "R"
    },
    "presentation": {
      "prompt": "En el taller hay tres impresoras 3D del mismo modelo. Hoy se escribieron dos partes: uno dice «Impresora operativa» y otro «Impresora averiada». Antes de concluir que se contradicen, ¿qué dato necesitas primero?",
      "visibleInit": "Dos partes fechados hoy sin número de inventario ni hora visible; 3 impresoras del mismo modelo.",
      "revealedLater": "Fase 2: ambos partes muestran «Inventario: Impresora #2» (siguen sin hora visible)."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "El número de inventario de la impresora en cada parte"
        },
        {
          "id": "B",
          "label": "El modelo de impresora de cada parte"
        },
        {
          "id": "C",
          "label": "La hora a la que se escribió cada parte"
        },
        {
          "id": "D",
          "label": "El color de filamento que usa cada impresora"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "las tres son del mismo modelo",
        "C": "se necesita después (Fase 2), no antes de saber si es la misma máquina",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Confirmado que ambos partes son de la Impresora #2, ¿qué dato determina cuál refleja el estado actual?",
        "revealedData": "Fase 2: ambos partes muestran «Inventario: Impresora #2» (siguen sin hora visible).",
        "options": [
          {
            "id": "P2_1",
            "label": "La hora exacta en que se escribió cada parte"
          },
          {
            "id": "P2_2",
            "label": "El color del filamento"
          },
          {
            "id": "P2_3",
            "label": "Quién limpió el taller ayer"
          },
          {
            "id": "P2_4",
            "label": "El número de piezas impresas la semana pasada"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "same entity -> latest timestamp gives current state"
      }
    },
    "feedback": {
      "correct": "¡Excelente! Primero confirmas que hablan de la misma impresora (#2) y después miras la hora de cada parte para saber el último estado.",
      "partial": "Has resuelto la identidad de la impresora; ahora ordena ambos partes por su hora de emisión.",
      "incorrect": "Antes de ordenar por hora hay que comprobar si ambos partes se refieren a la misma impresora física.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-22",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M4",
    "phases": 2,
    "construct": {
      "primary": "which-measurement-label (identificación de variable por etiqueta)",
      "secondary": "aplicación comparativa tras recuperar etiquetas",
      "operation": "O"
    },
    "presentation": {
      "prompt": "En un experimento de física quedaron anotados dos resultados sin etiqueta: «9» y «12». Uno mide segundos y el otro mide número de piezas, pero el encabezado se borró. Para comparar tiempos con otra prueba, ¿qué necesitas recuperar?",
      "visibleInit": "Dos valores numéricos sin encabezado; dos magnitudes conocidas (segundos / piezas).",
      "revealedLater": "Fase 2: «9 segundos · 12 piezas»; referencia externa = 11 segundos."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Qué variable corresponde a cada una de las dos cifras"
        },
        {
          "id": "B",
          "label": "La media aritmética entre 9 y 12"
        },
        {
          "id": "C",
          "label": "Quién escribió los números en la hoja"
        },
        {
          "id": "D",
          "label": "Si 12 es mayor que 9"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "mezcla magnitudes distintas",
        "C": "irrelevante",
        "D": "trivial sin magnitud"
      },
      "phase2": {
        "prompt": "Con 9 segundos frente a 11 segundos en la otra prueba, ¿cuál fue más rápida?",
        "revealedData": "Fase 2: «9 segundos · 12 piezas»; referencia externa = 11 segundos.",
        "options": [
          {
            "id": "P2_1",
            "label": "La primera prueba (9 s < 11 s)"
          },
          {
            "id": "P2_2",
            "label": "La segunda prueba (11 s < 12)"
          },
          {
            "id": "P2_3",
            "label": "Fueron igual de rápidas"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "9 s < 11 s -> primera prueba mas rapida"
      }
    },
    "feedback": {
      "correct": "¡Correcto! Al recuperar las etiquetas evitas mezclar piezas con segundos y ves que 9 s es más rápido que 11 s.",
      "partial": "Has recuperado bien las etiquetas; recuerda que en tiempo, menor cifra significa más rápido (9 s < 11 s).",
      "incorrect": "Sin saber qué cifra mide segundos no puedes comparar tiempos ni operar con ambas cifras.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-23",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M3",
    "phases": 2,
    "construct": {
      "primary": "scope-of-rate-period (denominador temporal de una tasa)",
      "secondary": "conversión de recuento a tasa semanal y comparación",
      "operation": "O"
    },
    "presentation": {
      "prompt": "El aula de música publica «18 reservas por semana». El laboratorio de informática muestra «72 reservas registradas», sin indicar el periodo. ¿Qué dato necesitas para comparar el ritmo semanal de uso?",
      "visibleInit": "Música = 18/semana; Informática = 72 en periodo desconocido.",
      "revealedLater": "Fase 2: «Periodo de informática: 6 semanas»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas semanas abarca el registro de 72 reservas"
        },
        {
          "id": "B",
          "label": "Cuántas sillas tiene cada sala"
        },
        {
          "id": "C",
          "label": "No falta nada: informática se usa cuatro veces más"
        },
        {
          "id": "D",
          "label": "En qué planta del instituto está cada sala"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "aforo ≠ ritmo de reservas",
        "C": "sesgo de recuento bruto sin periodo",
        "D": "irrelevante"
      },
      "phase2": {
        "prompt": "Informática suma 72 reservas en 6 semanas y Música tiene 18 por semana. ¿Cuál se usa más por semana?",
        "revealedData": "Fase 2: «Periodo de informática: 6 semanas».",
        "options": [
          {
            "id": "P2_1",
            "label": "El aula de música (18/sem frente a 12/sem)"
          },
          {
            "id": "P2_2",
            "label": "El laboratorio de informática (72 frente a 18)"
          },
          {
            "id": "P2_3",
            "label": "Tienen exactamente el mismo ritmo"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "72 / 6 = 12 < 18 -> musica"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! 72 reservas en 6 semanas son 12 por semana, menos que las 18 del aula de música.",
      "partial": "Has identificado el periodo; ahora divide 72 entre 6 semanas y compara con 18.",
      "incorrect": "Un recuento acumulado no puede compararse con una tasa semanal sin conocer cuántas semanas abarca.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-17",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 2,
    "modality": "M1",
    "phases": 2,
    "construct": {
      "primary": "divide-by-denominator (denominadores para comparar proporciones)",
      "secondary": "cálculo de porcentajes de ocupación",
      "operation": "O"
    },
    "presentation": {
      "prompt": "El club de debate tuvo 10 asistentes y el club de cine tuvo 15. Quieres saber cuál llenó un mayor porcentaje de sus plazas, no cuál tuvo más gente en bruto. Marca los datos imprescindibles.",
      "visibleInit": "Asistentes: Debate = 10, Cine = 15; aforos desconocidos.",
      "revealedLater": "Fase 2: «Debate: 12 plazas · Cine: 30 plazas»."
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El número total de plazas disponibles en el club de debate"
        },
        {
          "id": "B",
          "label": "El número total de plazas disponibles en el club de cine"
        },
        {
          "id": "C",
          "label": "Cuántos socios se apuntaron el trimestre anterior"
        },
        {
          "id": "D",
          "label": "Qué día de la semana se reúne cada club"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [
        [
          "A"
        ],
        [
          "B"
        ]
      ],
      "distractors": {
        "C": "trimestre pasado irrelevante",
        "D": "horario irrelevante"
      },
      "phase2": {
        "prompt": "Debate: 10 de 12 plazas · Cine: 15 de 30 plazas. ¿Qué club tuvo mayor porcentaje de ocupación?",
        "revealedData": "Fase 2: «Debate: 12 plazas · Cine: 30 plazas».",
        "options": [
          {
            "id": "P2_1",
            "label": "Debate (83,3 % frente a 50 %)"
          },
          {
            "id": "P2_2",
            "label": "Cine (15 asistentes frente a 10)"
          },
          {
            "id": "P2_3",
            "label": "Igual ocupación"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "10/12 = 0.8333 > 15/30 = 0.50 -> Debate"
      }
    },
    "feedback": {
      "correct": "¡Exacto! Con ambos aforos ves que Debate ocupó 10/12 (83,3 %) y Cine 15/30 (50 %).",
      "partial": "Necesitas el aforo de los dos clubes para calcular y comparar ambos porcentajes.",
      "incorrect": "Sin el total de plazas de cada club no se puede calcular el porcentaje de ocupación.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-24",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 2,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "tie-break-rule (regla de desempate ausente)",
      "secondary": "aplicación de norma consultada",
      "operation": "R"
    },
    "presentation": {
      "prompt": "En la liga escolar de robótica, los equipos Delta y Nova empatan a 24 puntos en la tabla que decide quién elige mesa primero. El acta no explica cómo se resuelven los empates. ¿Qué debes consultar?",
      "visibleInit": "Empate Delta 24 – Nova 24; ausencia de cláusula de desempate en el acta.",
      "revealedLater": "Fase 2: «Regla de desempate: menor tiempo acumulado. Delta = 4:10 · Nova = 3:55»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "La regla oficial de desempate del reglamento"
        },
        {
          "id": "B",
          "label": "Aplicar automáticamente el orden alfabético (Delta)"
        },
        {
          "id": "C",
          "label": "Quién ganó el torneo del año pasado"
        },
        {
          "id": "D",
          "label": "Qué equipo tiene más integrantes"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "criterio arbitrario no previsto",
        "C": "pasado irrelevante",
        "D": "no previsto en norma"
      },
      "phase2": {
        "prompt": "Según la regla del menor tiempo acumulado (Delta 4:10 · Nova 3:55), ¿quién elige mesa primero?",
        "revealedData": "Fase 2: «Regla de desempate: menor tiempo acumulado. Delta = 4:10 · Nova = 3:55».",
        "options": [
          {
            "id": "P2_1",
            "label": "Nova (3:55 < 4:10)"
          },
          {
            "id": "P2_2",
            "label": "Delta (orden alfabético)"
          },
          {
            "id": "P2_3",
            "label": "Delta (4:10 > 3:55)"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "235 s < 250 s -> Nova"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Sin norma no se puede improvisar un desempate; al aplicar el menor tiempo acumulado gana Nova (3:55).",
      "partial": "Has consultado la fuente correcta; aplica ahora el criterio de menor tiempo (3:55 frente a 4:10).",
      "incorrect": "El orden alfabético o el ganador del año pasado solo sirven si el reglamento los fija expresamente.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-26",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 2,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "prior-rule-vs-default-state (estado tras alternancias desde estado inicial)",
      "secondary": "equivalencia entre recuento exacto y paridad",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Un sintetizador arranca siempre en modo Básico. Cada pulsación del botón «Modo» alterna entre Básico y Avanzado. Nadie lo ha reiniciado, pero la pantalla está tapada. Marca los datos que, por sí solos, permiten deducir en qué modo está ahora.",
      "visibleInit": "Estado inicial conocido (Básico); regla de alternancia por pulsación; sin reinicios.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas veces se ha pulsado el botón desde el arranque"
        },
        {
          "id": "B",
          "label": "Si el número de pulsaciones ha sido par o impar"
        },
        {
          "id": "C",
          "label": "Cuánto tiempo lleva encendido el sintetizador"
        },
        {
          "id": "D",
          "label": "Con qué fuerza se pulsó el botón la última vez"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "C": "el tiempo no cambia el estado",
        "D": "fuerza irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Conocer el número exacto de pulsaciones o simplemente saber si es par (Básico) o impar (Avanzado) basta.",
      "partial": "Has marcado un dato suficiente, pero el otro no influye en el modo actual.",
      "incorrect": "Ni el tiempo encendido ni la fuerza de pulsación alteran el modo: depende solo de la paridad de pulsaciones.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-20",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "interval-endpoint-inclusion (inclusión de extremo de intervalo)",
      "secondary": "aplicación de regla de frontera explícita",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Las bases del concurso indican «Plazo de entrega: hasta las 18:00». Tu archivo quedó registrado exactamente a las 18:00:00, pero las bases no aclaran si esa hora exacta entra en plazo. ¿Qué debes confirmar?",
      "visibleInit": "Límite «hasta las 18:00»; marca de entrega = 18:00:00.",
      "revealedLater": "Fase 2: «Regla oficial: ≤ 18:00:00 (inclusive)»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Si el límite de las 18:00 es inclusivo (≤ 18:00:00) o estricto (< 18:00:00)"
        },
        {
          "id": "B",
          "label": "Cuánto pesa el archivo entregado en megabytes"
        },
        {
          "id": "C",
          "label": "A qué hora enviaron su archivo los demás participantes"
        },
        {
          "id": "D",
          "label": "Si se admiten entregas a las 18:05 con justificante"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "irrelevante",
        "C": "otros participantes no fijan la norma",
        "D": "otro supuesto fuera de 18:00"
      },
      "phase2": {
        "prompt": "Con la regla «≤ 18:00:00 (inclusive)» y tu registro a las 18:00:00, ¿tu entrega entra en plazo?",
        "revealedData": "Fase 2: «Regla oficial: ≤ 18:00:00 (inclusive)».",
        "options": [
          {
            "id": "P2_1",
            "label": "Sí, entra dentro del plazo"
          },
          {
            "id": "P2_2",
            "label": "No, queda fuera de plazo"
          },
          {
            "id": "P2_3",
            "label": "Sigue siendo ambiguo"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "18:00:00 <= 18:00:00 -> true"
      }
    },
    "feedback": {
      "correct": "¡Preciso! En el punto exacto de frontera (18:00:00) todo depende de si el intervalo es cerrado (≤) o abierto (<); al ser inclusivo, entra.",
      "partial": "Has identificado la ambigüedad de frontera; aplica ahora el criterio «≤ 18:00:00 inclusive».",
      "incorrect": "El tamaño del archivo o lo que hicieron otros no aclara si las 18:00:00 están incluidas en el plazo.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-27",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M4",
    "phases": 2,
    "construct": {
      "primary": "event-order-over-receipt (orden de evento frente a orden de recepción)",
      "secondary": "reconstrucción de último estado real",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Tras una caída de wifi llegan a la vez al servidor (11:05) dos avisos del mismo ticket: uno dice «Abierto» y otro «Cerrado». ¿Qué dato permite reconstruir el último estado real?",
      "visibleInit": "Registro 1: Abierto (recibido 11:05) · Registro 2: Cerrado (recibido 11:05).",
      "revealedLater": "Fase 2: «Origen: Abierto 10:42 · Cerrado 10:58»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "La hora real en que se produjo cada cambio en origen antes de la caída"
        },
        {
          "id": "B",
          "label": "El tamaño en bytes de cada aviso en el servidor"
        },
        {
          "id": "C",
          "label": "Qué aviso aparece primero por orden alfabético"
        },
        {
          "id": "D",
          "label": "Cuántos minutos duró la caída del wifi"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "metadato irrelevante",
        "C": "orden de pantalla arbitrario",
        "D": "duración de caída no ordena eventos"
      },
      "phase2": {
        "prompt": "Con «Abierto 10:42» y «Cerrado 10:58», ¿cuál es el estado real del ticket?",
        "revealedData": "Fase 2: «Origen: Abierto 10:42 · Cerrado 10:58».",
        "options": [
          {
            "id": "P2_1",
            "label": "Cerrado"
          },
          {
            "id": "P2_2",
            "label": "Abierto"
          },
          {
            "id": "P2_3",
            "label": "No puede saberse porque llegaron juntos"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "10:58 > 10:42 -> Cerrado"
      }
    },
    "feedback": {
      "correct": "¡Excelente! Tras una sincronización en bloque, solo la hora de origen (event time) ordena los cambios: 10:58 es posterior a 10:42 (Cerrado).",
      "partial": "Has pedido la marca temporal correcta; compara 10:42 con 10:58 para determinar el estado final.",
      "incorrect": "Cuando dos avisos llegan juntos al servidor, solo su hora de creación en origen reconstruye cuál ocurrió después.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-28",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "middle",
    "ageLabel": "13–15 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M6",
    "phases": 2,
    "construct": {
      "primary": "bundle-threshold-per-person (umbral por subgrupo frente a total agregado)",
      "secondary": "comprobación de hipótesis de reparto",
      "operation": "R"
    },
    "presentation": {
      "prompt": "El museo ofrece tarifa de grupo solo si al menos 8 personas entran en el mismo turno. Hay 11 alumnos repartidos entre mañana y tarde, pero solo sabes el total (11). ¿Qué dato necesitas para comprobar si podéis aplicar la tarifa?",
      "visibleInit": "Regla ≥ 8 en un mismo turno; total = 11 sin desglose.",
      "revealedLater": "Fase 2: «Mañana: 6 personas · Tarde: 5 personas»."
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Cuántas personas están apuntadas en cada turno"
        },
        {
          "id": "B",
          "label": "No falta nada: como 11 es mayor que 8, siempre aplica"
        },
        {
          "id": "C",
          "label": "Cuánto dura la visita guiada de cada turno"
        },
        {
          "id": "D",
          "label": "Si los 11 alumnos van en el mismo autobús"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "falacia de agregación (ignora partición)",
        "C": "irrelevante",
        "D": "transporte ≠ turno de entrada"
      },
      "phase2": {
        "prompt": "Con 6 personas en el turno de mañana y 5 en el de tarde (umbral ≥ 8 por turno), ¿aplica la tarifa de grupo?",
        "revealedData": "Fase 2: «Mañana: 6 personas · Tarde: 5 personas».",
        "options": [
          {
            "id": "P2_1",
            "label": "No, ningún turno llega a 8"
          },
          {
            "id": "P2_2",
            "label": "Sí, porque 6 + 5 = 11 ≥ 8"
          },
          {
            "id": "P2_3",
            "label": "Sí, solo en el turno de mañana"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "max(6, 5) = 6 < 8 -> No"
      }
    },
    "feedback": {
      "correct": "¡Muy bien! Aunque en total sois 11, el reparto 6 + 5 deja ambos turnos por debajo del umbral de 8.",
      "partial": "Has pedido el desglose correcto; comprueba si alguno de los dos turnos alcanza 8.",
      "incorrect": "Superar 8 en el total agregado no basta: hace falta que al menos 8 entren en el mismo turno.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-21",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M3",
    "phases": 1,
    "construct": {
      "primary": "availability-window-overlap (continuidad de ventana temporal)",
      "secondary": "inhibición de suma de huecos fragmentados",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Necesitas reservar la Sala B durante 45 minutos seguidos esta tarde. Ya tienes autorización para usarla, pero solo te dijeron que «quedan 60 minutos libres repartidos durante la tarde». ¿Qué información necesitas consultar?",
      "visibleInit": "Requisito: 45 min continuos; dato disponible: 60 min agregados/fragmentados.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Los tramos horarios concretos que están libres en la Sala B"
        },
        {
          "id": "B",
          "label": "No hace falta consultar nada: 60 minutos superan los 45 que necesitas"
        },
        {
          "id": "C",
          "label": "Cuántas sillas y enchufes tiene la Sala B"
        },
        {
          "id": "D",
          "label": "Qué grupos ensayaron ayer en la Sala B"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "falacia de agregación (ej. tres huecos de 20 min no sirven)",
        "C": "equipamiento irrelevante",
        "D": "pasado irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Exacto! 60 minutos repartidos en varios huecos cortos (por ejemplo, tres de 20 min) no garantizan un bloque continuo de 45 min.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Sumar minutos sueltos no asegura que exista un único bloque ininterrumpido de 45 minutos.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-29",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M6",
    "phases": 1,
    "construct": {
      "primary": "directionality-of-policy (direccionalidad de implicación lógica)",
      "secondary": "control de la falacia de afirmación del consecuente",
      "operation": "R"
    },
    "presentation": {
      "prompt": "La normativa establece: «Todo equipo acreditado puede reservar el estudio», pero también existen pases puntuales para equipos no acreditados. En la agenda ves que el equipo Kairo tiene reserva hoy. ¿Qué compruebas para saber si Kairo está acreditado?",
      "visibleInit": "Implicación A → B con vía alternativa C → B; observado B (reserva).",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "single_select",
      "options": [
        {
          "id": "A",
          "label": "Si el equipo Kairo figura en el registro de equipos acreditados"
        },
        {
          "id": "B",
          "label": "No hace falta comprobar nada: si tiene reserva, está acreditado"
        },
        {
          "id": "C",
          "label": "A qué hora exacta reservó el estudio el equipo Kairo"
        },
        {
          "id": "D",
          "label": "Quién gestionó la agenda la semana pasada"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "B": "inversión indebida de la implicación (B → A)",
        "C": "irrelevante",
        "D": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Riguroso! Que «acreditado → puede reservar» sea cierto no implica que «reservó → acreditado» si existen pases puntuales.",
      "partial": "Has señalado una parte útil, pero todavía falta información para completar la decisión.",
      "incorrect": "Tener reserva no prueba acreditación cuando existen otras vías para reservar; hay que consultar el registro de acreditados.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-30",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 1,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "availability-of-alternative-cost-class (comprobación de clase tarifaria)",
      "secondary": "reconocimiento de fuentes documentales equivalentes",
      "operation": "I"
    },
    "presentation": {
      "prompt": "El alquiler de la pista cuesta 40 € en tarifa general o 15 € si se tramitó mediante el programa juvenil municipal. El justificante bancario solo muestra el nombre de la pista y la fecha, sin indicar modalidad. Marca qué documentación permite verificar qué tarifa corresponde.",
      "visibleInit": "Dos tarifas (40 € / 15 €); justificante bancario sin modalidad.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El resguardo de inscripción de la reserva dentro del programa juvenil municipal"
        },
        {
          "id": "B",
          "label": "La ficha de modalidad de reserva registrada en el sistema del centro"
        },
        {
          "id": "C",
          "label": "La distancia desde la pista hasta el ayuntamiento"
        },
        {
          "id": "D",
          "label": "Cuántas personas jugarán en la pista ese día"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [],
      "distractors": {
        "C": "geografía irrelevante",
        "D": "asistentes no cambian tarifa de pista"
      }
    },
    "feedback": {
      "correct": "¡Correcto! Tanto el resguardo del programa juvenil como la ficha de modalidad del sistema acreditan la tarifa aplicable.",
      "partial": "Has señalado un documento pertinente, pero el otro dato no acredita la modalidad tarifaria.",
      "incorrect": "La distancia o el número de jugadores no determinan si la reserva se tramitó por el programa juvenil.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B9-32",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 2,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "missing-membership-for-conditional-vote (elegibilidad histórica con posibles bajas y reingresos)",
      "secondary": "control de estados no monótonos en el tiempo",
      "operation": "R"
    },
    "presentation": {
      "prompt": "En la asamblea estudiantil, un voto solo cuenta si la persona pertenecía al comité el 10 de mayo (apertura de la consulta). En el listado actual (20 de mayo) figura Alex, pero las personas pueden darse de baja y volver a entrar. Marca qué datos permiten verificar con seguridad si el voto de Alex cuenta.",
      "visibleInit": "Regla: miembro el 10 de mayo; listado actual 20 de mayo incluye a Alex; bajas y reingresos posibles.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El historial completo de altas y bajas de Alex en el comité"
        },
        {
          "id": "B",
          "label": "El censo oficial de miembros del comité a fecha 10 de mayo"
        },
        {
          "id": "C",
          "label": "Solo la fecha de la primera vez que Alex entró en el comité"
        },
        {
          "id": "D",
          "label": "Si Alex votó a favor o en contra en la consulta"
        }
      ],
      "acceptedSets": [
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [
        [
          "C"
        ]
      ],
      "distractors": {
        "C": "insuficiente si pudo darse de baja antes del 10 y reingresar después",
        "D": "sentido del voto irrelevante para elegibilidad"
      }
    },
    "feedback": {
      "correct": "¡Riguroso! Al haber posibles bajas y reingresos, necesitas el historial completo de altas y bajas o directamente el censo del 10 de mayo.",
      "partial": "Cuidado: saber solo cuándo entró por primera vez no basta si pudo causar baja antes del 10 de mayo y reingresar después.",
      "incorrect": "El sentido del voto no decide si era miembro el 10 de mayo, y la primera fecha de alta sola no descarta bajas intermedias.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN15",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M1",
    "phases": 2,
    "construct": {
      "primary": "reasoned-decision (decisión multicriterio con verificación de restricciones)",
      "secondary": "revisión de alternativas frente a criterios personales",
      "operation": "R"
    },
    "presentation": {
      "prompt": "Lucía busca un curso de edición de vídeo con tres condiciones: nivel principiante, presupuesto máximo de 80 € y que no sea los martes por la tarde (tiene entrenamiento). Marca únicamente la información imprescindible para comprobar si un curso cumple sus condiciones.",
      "visibleInit": "3 restricciones explícitas (principiante, ≤ 80 €, libre martes tarde).",
      "revealedLater": "Fase 2: Curso 1 = 75 €, principiante, martes 18:00; Curso 2 = 80 €, principiante, jueves 18:00."
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El temario y el nivel requerido"
        },
        {
          "id": "B",
          "label": "El precio total del curso"
        },
        {
          "id": "C",
          "label": "Los días y horarios de clase"
        },
        {
          "id": "D",
          "label": "Las valoraciones y estrellas de antiguos alumnos"
        },
        {
          "id": "E",
          "label": "El diseño visual de la web de la academia"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B",
          "C"
        ]
      ],
      "partialSets": [
        [
          "A",
          "B"
        ],
        [
          "A",
          "C"
        ],
        [
          "B",
          "C"
        ],
        [
          "A"
        ],
        [
          "B"
        ],
        [
          "C"
        ]
      ],
      "distractors": {
        "D": "información complementaria, no condición excluyente",
        "E": "superficial"
      },
      "phase2": {
        "prompt": "Aplicando las tres condiciones de Lucía (principiante, ≤ 80 €, no martes tarde), ¿qué curso cumple?",
        "revealedData": "Fase 2: Curso 1 = 75 €, principiante, martes 18:00; Curso 2 = 80 €, principiante, jueves 18:00.",
        "options": [
          {
            "id": "P2_1",
            "label": "Curso 2 (80 €, principiante, jueves 18:00)"
          },
          {
            "id": "P2_2",
            "label": "Curso 1 (es 5 € más barato)"
          },
          {
            "id": "P2_3",
            "label": "Ninguno de los dos cumple"
          }
        ],
        "acceptedIds": [
          "P2_1"
        ],
        "check": "Curso 1 falla martes; Curso 2 cumple 80<=80, principiante, jueves"
      }
    },
    "feedback": {
      "correct": "¡Excelente! Comprobaste los tres criterios imprescindibles y descartaste el Curso 1 pese a ser más barato porque coincide con el martes tarde.",
      "partial": "Te falta comprobar alguno de los tres criterios (nivel, precio o horario), o marcaste un dato complementario.",
      "incorrect": "Las valoraciones o el diseño de la web no verifican si el curso cumple las tres condiciones de Lucía.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  },
  {
    "id": "IN193-B3-23",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M4",
    "phases": 1,
    "construct": {
      "primary": "rounding-resolution (resolución e intervalos de redondeo)",
      "secondary": "distinción entre redondeo/truncamiento e incertidumbre instrumental",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Dos equipos midieron la misma pieza: uno obtuvo 8,0 cm y otro 8,1 cm. Suponed que ambos instrumentos están bien calibrados y sin error instrumental sistemático, de modo que la única diferencia posible viene de cómo muestra cada pantalla la cifra. Queréis saber si existe una longitud real compatible con ambas lecturas por redondeo. Marca lo que necesitáis conocer.",
      "visibleInit": "Lecturas 8,0 cm y 8,1 cm; calibración correcta y ausencia de error instrumental supuestas explícitamente para aislar el redondeo.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "La resolución de cada instrumento (hasta qué cifra muestra)"
        },
        {
          "id": "B",
          "label": "Si cada instrumento redondea al más próximo o trunca, y cómo resuelve los empates"
        },
        {
          "id": "C",
          "label": "Qué equipo entregó antes el informe"
        },
        {
          "id": "D",
          "label": "La media aritmética de las dos lecturas (8,05 cm)"
        },
        {
          "id": "E",
          "label": "La temperatura del laboratorio al día siguiente"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [
        [
          "A"
        ],
        [
          "B"
        ]
      ],
      "distractors": {
        "C": "irrelevante",
        "D": "la media no determina si los intervalos de redondeo se solapan",
        "E": "posterior e irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Riguroso! Aislada la incertidumbre instrumental, necesitas resolución y regla de redondeo/truncamiento de ambos instrumentos para construir sus intervalos reales y comprobar si se solapan.",
      "partial": "Con uno solo de esos datos no puedes construir el intervalo completo de cada lectura: necesitas resolución y regla.",
      "incorrect": "Ni la media (8,05 cm) ni el orden de entrega permiten saber si existe un valor real compatible con ambas lecturas.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    },
    "roundingModel": {
      "idealQuantizationOnly": true,
      "instrumentalUncertaintyExcluded": true,
      "note": "Aislada la incertidumbre instrumental (calibración sin sesgo), la compatibilidad depende conjuntamente de resolución y regla de redondeo/truncamiento."
    }
  },
  {
    "id": "IN193-B3-24",
    "family": "IN",
    "area": "executive",
    "operationalFamily": "investigate",
    "category": "B",
    "lote": 1,
    "catalogStatus": "staged",
    "ageBand": "teen",
    "ageLabel": "16–18 · Resuelve",
    "ageIdentity": "resuelve",
    "level": 3,
    "modality": "M1",
    "phases": 1,
    "construct": {
      "primary": "conditional-cancellation-cost (costes futuros evitables frente a costes hundidos)",
      "secondary": "inhibición de la falacia del coste hundido",
      "operation": "O"
    },
    "presentation": {
      "prompt": "Habéis reservado un albergue y ya pagasteis una señal no reembolsable de 50 €. Quedan menos de 48 horas, así que la cancelación gratuita ya no aplica. Queréis saber si económicamente sale más barato cancelar ahora o mantener la reserva. Marca los datos imprescindibles.",
      "visibleInit": "Señal pagada no reembolsable = 50 € (coste hundido); plazo < 48 h confirmado.",
      "revealedLater": null
    },
    "answerModel": {
      "mode": "multi_select",
      "options": [
        {
          "id": "A",
          "label": "El importe pendiente que aún tendríais que pagar si mantenéis la reserva"
        },
        {
          "id": "B",
          "label": "La penalización adicional (o importe recuperable) si canceláis a menos de 48 horas"
        },
        {
          "id": "C",
          "label": "Los 50 € de señal no reembolsable que ya pagasteis"
        },
        {
          "id": "D",
          "label": "Comprobar otra vez si faltan más de 48 horas"
        },
        {
          "id": "E",
          "label": "Cuántas habitaciones libres le quedan al albergue"
        }
      ],
      "acceptedSets": [
        [
          "A",
          "B"
        ]
      ],
      "partialSets": [
        [
          "A"
        ],
        [
          "B"
        ]
      ],
      "distractors": {
        "C": "coste hundido (se pierde en ambos escenarios, no altera la comparación)",
        "D": "condición ya confirmada",
        "E": "irrelevante"
      }
    },
    "feedback": {
      "correct": "¡Excelente! Solo comparas los costes futuros evitables (lo que falta por pagar vs. penalización por cancelar); la señal no reembolsable ya está pagada en ambos casos.",
      "partial": "Te falta uno de los dos costes futuros, o incluiste la señal no reembolsable (coste hundido).",
      "incorrect": "La señal no reembolsable se pierde tanto si canceláis como si mantenéis; debéis comparar los pagos futuros de cada opción.",
      "unverifiable": "No se ha podido verificar esta respuesta con los datos disponibles. Puedes intentarlo de nuevo."
    }
  }
]);

  const BY_ID = Object.freeze(Object.fromEntries(ITEMS.map(item => [item.id, item])));

  function hashSeed(seed) {
    let h = 2166136261 >>> 0;
    const str = String(seed || 'gliax-lote1');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function shuffleOptions(options, seed) {
    const arr = options.map(o => ({ id: o.id, label: o.label }));
    let state = hashSeed(seed);
    for (let i = arr.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function normalizeSelection(raw) {
    if (raw === null || raw === undefined) return null;
    if (Array.isArray(raw)) return [...new Set(raw.map(v => String(v)))].sort();
    if (typeof raw === 'string' && raw.trim() !== '') return [raw.trim()];
    return null;
  }

  function setsEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function isSubset(sub, sup) {
    return sub.every(el => sup.includes(el));
  }

  /**
   * Idealized quantization interval helper for IN193-B3-23.
   * Explicitly models display quantization (resolution + rounding/truncation rule),
   * keeping it distinct from instrumental calibration uncertainty.
   */
  function quantizationInterval(reading, resolution, rule) {
    if (typeof reading !== 'number' || typeof resolution !== 'number' || resolution <= 0) {
      return null;
    }
    if (rule === 'round_half_up') {
      const half = resolution / 2;
      return { min: Number((reading - half).toFixed(6)), max: Number((reading + half).toFixed(6)), minInclusive: true, maxInclusive: false };
    }
    if (rule === 'truncate') {
      return { min: Number(reading.toFixed(6)), max: Number((reading + resolution).toFixed(6)), minInclusive: true, maxInclusive: false };
    }
    return null;
  }

  function intervalsOverlap(a, b) {
    if (!a || !b) return null;
    const low = Math.max(a.min, b.min);
    const high = Math.min(a.max, b.max);
    if (low < high) return true;
    if (low > high) return false;
    const lowInc = (a.min === low ? a.minInclusive : true) && (b.min === low ? b.minInclusive : true);
    const highInc = (a.max === high ? a.maxInclusive : true) && (b.max === high ? b.maxInclusive : true);
    return Boolean(lowInc && highInc);
  }

  function gradePhase1(item, rawSelection) {
    if (!item?.answerModel?.options?.length || !item?.answerModel?.acceptedSets?.length) {
      return { status: 'unverifiable', feedback: item?.feedback?.unverifiable || 'No verificable.' };
    }
    const sel = normalizeSelection(rawSelection);
    if (!sel || sel.length === 0) {
      return { status: 'unverifiable', feedback: 'Elige al menos una opción antes de comprobar.' };
    }
    const knownIds = new Set(item.answerModel.options.map(o => o.id));
    if (sel.some(id => !knownIds.has(id))) {
      return { status: 'unverifiable', feedback: item.feedback.unverifiable };
    }

    const acceptedSorted = item.answerModel.acceptedSets.map(s => [...s].sort());
    const partialSorted = (item.answerModel.partialSets || []).map(s => [...s].sort());
    const distractorIds = new Set(Object.keys(item.answerModel.distractors || {}));

    // 1. Exact match with any accepted sufficient set (no distractors)
    for (const acc of acceptedSorted) {
      if (setsEqual(sel, acc)) {
        return { status: 'correct', feedback: item.feedback.correct, matchedSet: acc };
      }
    }

    // 2. Explicit partial set match
    for (const part of partialSorted) {
      if (setsEqual(sel, part)) {
        return { status: 'partial', feedback: item.feedback.partial };
      }
    }

    // 3. Strict non-empty subset of any accepted set (missing required data, no distractors)
    const hasDistractor = sel.some(id => distractorIds.has(id));
    if (!hasDistractor && acceptedSorted.some(acc => sel.length < acc.length && isSubset(sel, acc))) {
      return { status: 'partial', feedback: item.feedback.partial };
    }

    // 4. Contains a complete accepted set PLUS one or more distractors (only in multi-select / multi-alternative)
    if (hasDistractor && acceptedSorted.some(acc => isSubset(acc, sel))) {
      return { status: 'partial', feedback: item.feedback.partial };
    }

    // 5. Otherwise incorrect
    return { status: 'incorrect', feedback: item.feedback.incorrect };
  }

  function grade(itemOrId, response) {
    const item = typeof itemOrId === 'string' ? BY_ID[itemOrId] : itemOrId;
    if (!item) {
      return { status: 'unverifiable', phase1Status: 'unverifiable', phase2Status: null, revealPhase2: false, feedback: 'Ejercicio no encontrado.' };
    }

    const isObj = response && typeof response === 'object' && !Array.isArray(response);
    const p1Raw = isObj ? response.phase1 : response;
    const p1 = gradePhase1(item, p1Raw);

    if (item.phases === 1) {
      return {
        status: p1.status,
        phase1Status: p1.status,
        phase2Status: null,
        revealPhase2: false,
        matchedSet: p1.matchedSet || null,
        feedback: p1.feedback
      };
    }

    // 2-phase item: Phase 2 MUST NOT be revealed unless Phase 1 is complete
    if (p1.status !== 'correct') {
      return {
        status: p1.status,
        phase1Status: p1.status,
        phase2Status: 'locked',
        revealPhase2: false,
        feedback: p1.feedback
      };
    }

    const p2Model = item.answerModel.phase2;
    if (!p2Model?.options?.length || !p2Model?.acceptedIds?.length) {
      return {
        status: 'unverifiable',
        phase1Status: 'correct',
        phase2Status: 'unverifiable',
        revealPhase2: true,
        feedback: item.feedback.unverifiable
      };
    }

    const p2Raw = isObj ? response.phase2 : undefined;
    if (p2Raw === undefined || p2Raw === null || p2Raw === '') {
      return {
        status: 'phase1_complete',
        phase1Status: 'correct',
        phase2Status: 'pending',
        revealPhase2: true,
        matchedSet: p1.matchedSet || null,
        feedback: 'Dato correcto. Ahora aplica la información revelada para completar la Fase 2.'
      };
    }

    const knownP2 = new Set(p2Model.options.map(o => o.id));
    const p2Val = String(p2Raw).trim();
    if (!knownP2.has(p2Val)) {
      return {
        status: 'unverifiable',
        phase1Status: 'correct',
        phase2Status: 'unverifiable',
        revealPhase2: true,
        feedback: item.feedback.unverifiable
      };
    }

    if (p2Model.acceptedIds.includes(p2Val)) {
      return {
        status: 'correct',
        phase1Status: 'correct',
        phase2Status: 'correct',
        revealPhase2: true,
        matchedSet: p1.matchedSet || null,
        feedback: item.feedback.correct
      };
    }

    return {
      status: 'partial',
      phase1Status: 'correct',
      phase2Status: 'incorrect',
      revealPhase2: true,
      matchedSet: p1.matchedSet || null,
      feedback: item.feedback.partial
    };
  }

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function mount(itemOrId, ui, opts = {}) {
    const item = typeof itemOrId === 'string' ? BY_ID[itemOrId] : itemOrId;
    if (!item || !ui?.area || !ui?.visual) {
      throw new Error('GliaxP2InLote1.mount requires a valid Lote 1 item and { area, visual, prompt, feedback }.');
    }

    const seed = opts.seed || item.id;
    const { area, visual, prompt, feedback } = ui;
    let phase1Locked = false;
    let phase1Selection = null;
    let phase2Container = null;

    function clearAndRender() {
      phase1Locked = false;
      phase1Selection = null;
      phase2Container = null;
      visual.replaceChildren();
      area.replaceChildren();
      if (prompt) {
        prompt.textContent = item.presentation.prompt;
        prompt.tabIndex = -1;
      }
      if (feedback) {
        feedback.textContent = '';
        feedback.className = 'feedback';
        feedback.setAttribute('role', 'status');
        delete feedback.dataset.status;
      }

      area.dataset.case = item.id;
      area.dataset.lote = '1';
      area.dataset.modality = item.modality;
      area.dataset.phases = String(item.phases);
      area.dataset.phaseState = 'phase1';

      // Initial visible context ONLY (never Phase 2 revealed data)
      const ctxCard = el('div', '', 'r192-context p2-lote1-context');
      ctxCard.setAttribute('role', 'region');
      ctxCard.setAttribute('aria-label', 'Información inicial disponible');
      ctxCard.append(el('p', item.presentation.visibleInit, 'p2-lote1-visible-init'));
      visual.append(ctxCard);

      const isMulti = item.answerModel.mode === 'multi_select';
      const shuffled = shuffleOptions(item.answerModel.options, seed + ':p1');
      const fieldset = el('fieldset', '', 'r192-choices p2-lote1-p1');
      fieldset.append(el('legend', isMulti ? 'Marca la información necesaria' : 'Elige la opción adecuada'));

      const inputs = shuffled.map((opt) => {
        const label = el('label', '', 'r192-choice p2-lote1-choice');
        const input = el('input');
        input.type = isMulti ? 'checkbox' : 'radio';
        input.name = isMulti ? ('p2-l1-' + item.id + '-' + opt.id) : ('p2-l1-' + item.id);
        input.value = opt.id;
        input.dataset.optionId = opt.id;
        label.append(input, el('span', opt.label));
        fieldset.append(label);
        return input;
      });

      const validation = el('p', '', 'r192-validation');
      validation.setAttribute('role', 'status');

      const submitBtn = el('button', 'Comprobar', 'primary-btn p2-lote1-submit');
      submitBtn.type = 'button';

      const resetBtn = el('button', 'Reiniciar', 'secondary-btn p2-lote1-reset');
      resetBtn.type = 'button';
      resetBtn.hidden = true;

      submitBtn.addEventListener('click', () => {
        if (phase1Locked) return;
        const selected = inputs.filter(i => i.checked).map(i => i.value);
        if (selected.length === 0) {
          validation.textContent = 'Elige al menos una opción antes de comprobar.';
          inputs[0]?.focus();
          return;
        }
        validation.textContent = '';
        const res = grade(item, { phase1: isMulti ? selected : selected[0] });
        if (feedback) {
          feedback.textContent = res.feedback;
          feedback.dataset.status = res.status;
          feedback.className = 'feedback ' + ({ correct: 'ok', incorrect: 'bad' }[res.status] || 'practice');
        }
        resetBtn.hidden = false;
        opts.onResult?.(res);

        if (item.phases === 2 && res.revealPhase2) {
          phase1Locked = true;
          phase1Selection = isMulti ? selected : selected[0];
          inputs.forEach(i => { i.disabled = true; });
          submitBtn.disabled = true;
          area.dataset.phaseState = 'phase2';
          mountPhase2();
        } else if (item.phases === 1 && res.status === 'correct') {
          phase1Locked = true;
          inputs.forEach(i => { i.disabled = true; });
          submitBtn.disabled = true;
          area.dataset.phaseState = 'complete';
        }
      });

      resetBtn.addEventListener('click', () => {
        clearAndRender();
        if (prompt) prompt.focus();
      });

      area.append(fieldset, submitBtn, resetBtn, validation);
    }

    function mountPhase2() {
      const p2 = item.answerModel.phase2;
      if (!p2) return;
      phase2Container = el('div', '', 'p2-lote1-phase2');
      const heading = el('h4', 'Fase 2 — Aplica el dato revelado', 'p2-lote1-p2-heading');
      heading.tabIndex = -1;
      const revealed = el('p', p2.revealedData, 'p2-lote1-revealed');
      const p2Prompt = el('p', p2.prompt, 'p2-lote1-p2-prompt');

      const shuffledP2 = shuffleOptions(p2.options, seed + ':p2');
      const fieldset = el('fieldset', '', 'r192-choices p2-lote1-p2-choices');
      fieldset.append(el('legend', 'Tu conclusión'));

      const p2Inputs = shuffledP2.map((opt) => {
        const label = el('label', '', 'r192-choice p2-lote1-choice');
        const input = el('input');
        input.type = 'radio';
        input.name = 'p2-l1-f2-' + item.id;
        input.value = opt.id;
        input.dataset.optionId = opt.id;
        label.append(input, el('span', opt.label));
        fieldset.append(label);
        return input;
      });

      const p2Validation = el('p', '', 'r192-validation');
      p2Validation.setAttribute('role', 'status');

      const p2Submit = el('button', 'Comprobar Fase 2', 'primary-btn p2-lote1-p2-submit');
      p2Submit.type = 'button';

      p2Submit.addEventListener('click', () => {
        const chosen = p2Inputs.find(i => i.checked)?.value;
        if (!chosen) {
          p2Validation.textContent = 'Elige una respuesta en la Fase 2 antes de comprobar.';
          p2Inputs[0]?.focus();
          return;
        }
        p2Validation.textContent = '';
        const res = grade(item, { phase1: phase1Selection, phase2: chosen });
        if (feedback) {
          feedback.textContent = res.feedback;
          feedback.dataset.status = res.status;
          feedback.className = 'feedback ' + ({ correct: 'ok', incorrect: 'bad' }[res.status] || 'practice');
        }
        if (res.status === 'correct') {
          p2Inputs.forEach(i => { i.disabled = true; });
          p2Submit.disabled = true;
          area.dataset.phaseState = 'complete';
        }
        opts.onResult?.(res);
      });

      phase2Container.append(heading, revealed, p2Prompt, fieldset, p2Submit, p2Validation);
      area.append(phase2Container);
      heading.focus();
    }

    clearAndRender();
    return {
      reset: clearAndRender,
      unmount: () => {
        area.replaceChildren();
        visual.replaceChildren();
        delete area.dataset.case;
        delete area.dataset.lote;
        delete area.dataset.modality;
        delete area.dataset.phases;
        delete area.dataset.phaseState;
      }
    };
  }

  const api = {
    LOTE: 1,
    CATALOG_STATUS: 'staged',
    ITEMS,
    BY_ID,
    getById: id => BY_ID[id] || null,
    ids: () => ITEMS.map(i => i.id),
    shuffleOptions,
    grade,
    mount,
    quantizationInterval,
    intervalsOverlap
  };

  root.GliaxP2InLote1 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
