// Phrase book: everyday Latin American Spanish (Mexican where usage differs), grouped by situation.
// Original content. English appears only in the phrase book and on phrase practice prompts.
import { slug } from './a1.ts';

export interface Phrase {
  id: string; // file-safe, from the Spanish text
  es: string;
  en: string;
  note?: string; // usage note (region, formality)
  situation: string; // situation id
}

export interface Situation {
  id: string;
  title: string;
  es: string;
  phrases: Phrase[];
}

type Row = [es: string, en: string, note?: string];

const DATA: [id: string, title: string, es: string, rows: Row[]][] = [
  ['greetings', 'Greetings and goodbyes', 'Saludos y despedidas', [
    ['Buenos días.', 'Good morning.', 'Until about noon.'],
    ['Buenas tardes.', 'Good afternoon.', 'From noon until dark.'],
    ['Buenas noches.', 'Good evening. / Good night.', 'Both hello and goodbye after dark.'],
    ['¡Hola! ¿Qué tal?', "Hi! How's it going?"],
    ['¿Cómo está usted?', 'How are you? (formal)', 'Use usted with older people, strangers and at work.'],
    ['¿Cómo estás?', 'How are you? (informal)'],
    ['Bien, gracias. ¿Y tú?', 'Fine, thanks. And you?'],
    ['Más o menos.', 'So-so.'],
    ['¿Qué onda?', "What's up?", 'Casual, Mexico.'],
    ['Mucho gusto.', 'Nice to meet you.'],
    ['Igualmente.', 'Likewise.'],
    ['Bienvenido.', 'Welcome.', 'Bienvenida to a woman, bienvenidos to a group.'],
    ['¡Hasta luego!', 'See you later!'],
    ['Nos vemos mañana.', 'See you tomorrow.'],
    ['¡Que te vaya bien!', 'Have a good one! (May it go well for you.)'],
    ['¡Cuídate!', 'Take care!'],
  ]],
  ['meeting', 'Meeting people', 'Conocer gente', [
    ['¿Cómo te llamas?', "What's your name?"],
    ['Me llamo Ana.', 'My name is Ana.'],
    ['¿De dónde eres?', 'Where are you from?'],
    ['Soy de Estados Unidos.', "I'm from the United States."],
    ['¿A qué te dedicas?', 'What do you do (for work)?'],
    ['Trabajo en una oficina.', 'I work in an office.'],
    ['Estoy aprendiendo español.', "I'm learning Spanish."],
    ['¿Hablas inglés?', 'Do you speak English?'],
    ['¿Vives por aquí?', 'Do you live around here?'],
    ['¿Cuánto tiempo llevas aquí?', 'How long have you been here?'],
    ['Me encanta esta ciudad.', 'I love this city.'],
    ['¿Tienes hijos?', 'Do you have children?'],
    ['¿Me pasas tu número?', 'Can you give me your number?', 'Pasar (to pass) is the everyday way to ask for something.'],
    ['Fue un placer.', 'It was a pleasure.'],
  ]],
  ['courtesy', 'Politeness', 'Cortesía', [
    ['Por favor.', 'Please.'],
    ['Muchas gracias.', 'Thank you very much.'],
    ['De nada.', "You're welcome."],
    ['No hay de qué.', "Don't mention it."],
    ['Con permiso.', 'Excuse me.', 'To get past someone, or to leave the table or a room.'],
    ['Disculpe.', 'Excuse me. / Sorry.', 'To get attention or apologize, formal.'],
    ['Perdón.', 'Sorry.'],
    ['Lo siento mucho.', "I'm very sorry."],
    ['No se preocupe.', "Don't worry. (formal)"],
    ['¡Provecho!', 'Enjoy your meal!', 'Said to people eating, even strangers in a restaurant.'],
    ['¡Salud!', 'Bless you! / Cheers!'],
    ['¿Me regala un vaso de agua?', 'Could I have a glass of water?', 'Regalar (to give) makes a polite request in Colombia and Central America; you still pay.'],
    ['Con mucho gusto.', 'With pleasure.'],
    ['¿Le puedo ayudar?', 'Can I help you?'],
    ['¡Qué amable!', 'How kind!'],
    ['¡Felicidades!', 'Congratulations! / Happy birthday!'],
  ]],
  ['language', 'Getting by in Spanish', 'Entender y hacerse entender', [
    ['No entiendo.', "I don't understand."],
    ['¿Puede repetir, por favor?', 'Can you repeat that, please?'],
    ['Más despacio, por favor.', 'More slowly, please.'],
    ['¿Qué significa esto?', 'What does this mean?'],
    ['¿Cómo se dice esto en español?', 'How do you say this in Spanish?'],
    ['¿Cómo se escribe?', 'How is it spelled?'],
    ['Hablo un poco de español.', 'I speak a little Spanish.'],
    ['¿Me lo puede escribir?', 'Can you write it down for me?'],
    ['¿Lo dije bien?', 'Did I say that right?'],
    ['Perdón, ¿qué dijiste?', 'Sorry, what did you say?'],
    ['No sé cómo se dice.', "I don't know how to say it."],
  ]],
  ['restaurant', 'Café and restaurant', 'En el café y el restaurante', [
    ['Una mesa para dos, por favor.', 'A table for two, please.'],
    ['¿Me trae la carta, por favor?', 'Could you bring me the menu, please?'],
    ['¿Qué me recomienda?', 'What do you recommend?'],
    ['Quiero unos tacos al pastor.', "I'd like some tacos al pastor."],
    ['Para mí, un café con leche.', 'For me, a coffee with milk.'],
    ['¿Pica mucho?', 'Is it very spicy?'],
    ['Sin picante, por favor.', 'Not spicy, please.'],
    ['Soy vegetariano.', "I'm vegetarian.", 'Vegetariana for a woman.'],
    ['¿Me trae otra cerveza?', 'Could you bring me another beer?'],
    ['Está riquísimo.', "It's delicious."],
    ['La cuenta, por favor.', 'The check, please.'],
    ['¿Está incluida la propina?', 'Is the tip included?'],
    ['Para llevar, por favor.', 'To go, please.'],
    ['¿Dónde está el baño?', "Where's the restroom?"],
  ]],
  ['shopping', 'Shopping and paying', 'De compras', [
    ['¿Cuánto cuesta?', 'How much does it cost?'],
    ['¿Cuánto es?', 'How much is it (in total)?'],
    ['Solo estoy viendo, gracias.', "I'm just looking, thanks."],
    ['¿Tiene otra talla?', 'Do you have another size?'],
    ['¿Me lo puedo probar?', 'Can I try it on?'],
    ['Me lo llevo.', "I'll take it."],
    ['¿Aceptan tarjeta?', 'Do you take cards?'],
    ['Voy a pagar en efectivo.', "I'm going to pay in cash."],
    ['¿Me da una bolsa?', 'Can I have a bag?'],
    ['Está muy caro.', "It's very expensive."],
    ['¿Me hace un descuento?', 'Can you give me a discount?'],
    ['¿Tiene cambio?', 'Do you have change?'],
    ['¿Me da un recibo?', 'Can I have a receipt?'],
    ['¿A qué hora cierran?', 'What time do you close?'],
  ]],
  ['directions', 'Directions and transport', 'Direcciones y transporte', [
    ['¿Dónde está la estación del metro?', "Where's the subway station?"],
    ['¿Cómo llego al centro?', 'How do I get downtown?'],
    ['¿Está lejos?', 'Is it far?'],
    ['Está a dos cuadras.', "It's two blocks away."],
    ['Siga derecho.', 'Go straight ahead.'],
    ['Dé vuelta a la derecha.', 'Turn right.', 'Mexico; "doble a la derecha" in much of South America.'],
    ['Dé vuelta a la izquierda.', 'Turn left.'],
    ['¿Este camión va al centro?', 'Does this bus go downtown?', 'Camión means bus in Mexico.'],
    ['¿Dónde me bajo?', 'Where do I get off?'],
    ['Bájese en la próxima parada.', 'Get off at the next stop.'],
    ['Lléveme a esta dirección, por favor.', 'Take me to this address, please.'],
    ['¿Cuánto cobra al aeropuerto?', 'How much to the airport?'],
    ['Me perdí.', "I'm lost."],
    ['¿Me lo puede enseñar en el mapa?', 'Can you show me on the map?'],
  ]],
  ['home', 'At home and as a guest', 'En casa', [
    ['Pásale, estás en tu casa.', 'Come in, make yourself at home.', 'Pásale (pásele, formal) is Mexican.'],
    ['¿Gustas algo de tomar?', 'Would you like something to drink?', 'Polite Mexican use of gustar.'],
    ['¿Te ayudo con algo?', 'Can I help you with anything?'],
    ['¿Ya está la comida?', 'Is the food ready?'],
    ['¿Me pasas la sal?', 'Can you pass me the salt?'],
    ['Todo estuvo delicioso.', 'Everything was delicious.'],
    ['Gracias por la invitación.', 'Thanks for having me.'],
    ['¿Dónde dejo los zapatos?', 'Where should I leave my shoes?'],
    ['Ya llegué.', "I'm home. / I'm here."],
    ['¿A qué hora regresas?', 'What time are you coming back?'],
    ['Me voy a dormir. Que descanses.', "I'm going to bed. Sleep well."],
    ['Saludos a tu familia.', 'Say hi to your family.'],
  ]],
  ['phone', 'Phone and messages', 'Teléfono y mensajes', [
    ['¿Bueno?', 'Hello? (answering the phone)', 'Mexico; "¿Aló?" or "¿Diga?" elsewhere.'],
    ['¿Quién habla?', "Who's calling?"],
    ['¿Se encuentra Ana?', 'Is Ana there?'],
    ['Te llamo más tarde.', "I'll call you later."],
    ['No te escucho bien.', "I can't hear you well."],
    ['Se cortó la llamada.', 'The call dropped.'],
    ['Te mando un mensaje.', "I'll send you a message."],
    ['¿Me mandas tu ubicación?', 'Can you send me your location?'],
    ['Estoy en camino.', "I'm on my way."],
    ['Llego en diez minutos.', "I'll be there in ten minutes."],
    ['¿Cuál es la contraseña del wifi?', "What's the wifi password?"],
  ]],
  ['plans', 'Making plans', 'Hacer planes', [
    ['¿Qué haces el sábado?', 'What are you doing on Saturday?'],
    ['¿Vamos por un café?', 'Shall we go for a coffee?'],
    ['¿A qué hora nos vemos?', 'What time shall we meet?'],
    ['¿Te parece bien a las ocho?', 'Does eight work for you?'],
    ['¡Claro que sí!', 'Of course!'],
    ['¡Me late!', 'Sounds good!', 'Casual, Mexico.'],
    ['Hoy no puedo. ¿Otro día?', "I can't today. Another day?"],
    ['Nos vemos en la entrada.', "Let's meet at the entrance."],
    ['Perdón, voy un poco tarde.', "Sorry, I'm running a little late."],
    ['¿Ya llegaste?', 'Are you here yet?'],
    ['¿Qué hora es?', 'What time is it?'],
    ['Son las tres y media.', "It's half past three."],
    ['¡La pasé muy bien!', 'I had a great time!'],
  ]],
  ['health', 'Doctor and pharmacy', 'En el médico y la farmacia', [
    ['Me siento mal.', "I don't feel well."],
    ['Me duele la cabeza.', 'I have a headache.'],
    ['Me duele el estómago.', 'I have a stomachache.'],
    ['Tengo fiebre.', 'I have a fever.'],
    ['Tengo gripa.', 'I have a cold.', 'Gripa in Mexico and Colombia, gripe elsewhere.'],
    ['Necesito ver a un doctor.', 'I need to see a doctor.'],
    ['Soy alérgico a la penicilina.', "I'm allergic to penicillin.", 'Alérgica for a woman.'],
    ['¿Tiene algo para la tos?', 'Do you have something for a cough?'],
    ['¿Cada cuánto lo tomo?', 'How often do I take it?'],
    ['¿Necesito receta?', 'Do I need a prescription?'],
    ['¿Dónde hay una farmacia?', "Where's a pharmacy?"],
  ]],
  ['emergency', 'Emergencies', 'Emergencias', [
    ['¡Ayuda!', 'Help!'],
    ['Necesito ayuda.', 'I need help.'],
    ['Es una emergencia.', "It's an emergency."],
    ['¡Llame a una ambulancia!', 'Call an ambulance!'],
    ['¡Llame a la policía!', 'Call the police!'],
    ['Me robaron la cartera.', 'My wallet was stolen.'],
    ['Perdí mi pasaporte.', 'I lost my passport.'],
    ['Hubo un accidente.', "There's been an accident."],
    ['¿Dónde está el hospital más cercano?', "Where's the nearest hospital?"],
    ['¡Cuidado!', 'Watch out!'],
    ['¡Fuego!', 'Fire!'],
  ]],
  ['reactions', 'Everyday reactions', 'Expresiones del día a día', [
    ['¡Qué bueno!', "That's great!"],
    ['¡Qué padre!', 'How cool!', 'Mexico.'],
    ['¡Qué rico!', 'Delicious! / How nice!'],
    ['¿En serio?', 'Really?'],
    ['¡No manches!', 'No way!', 'Casual Mexican; the polite form of a ruder phrase.'],
    ['¡Órale!', 'Wow! / OK, go for it!', 'Mexican, with many meanings depending on tone.'],
    ['¡Ándale!', "Come on! / That's it!", 'Mexico.'],
    ['¡Ojalá!', 'I hope so!'],
    ['¡Qué lástima!', 'What a pity!'],
    ['¡Qué pena!', 'How embarrassing! / What a shame!', 'In Mexico it usually means embarrassment.'],
    ['¡Ay, qué susto!', 'Oh, what a fright!'],
    ['No pasa nada.', "It's fine. / No worries."],
    ['Ni modo.', "Oh well. / It can't be helped.", 'Mexico.'],
    ['¡Ya!', 'Enough! / Done! / Got it!'],
  ]],
];

export const SITUATIONS: Situation[] = DATA.map(([id, title, es, rows]) => ({
  id,
  title,
  es,
  phrases: rows.map(([pes, en, note]) => ({ id: phraseId(pes), es: pes, en, note, situation: id })),
}));

export const PHRASES: Phrase[] = SITUATIONS.flatMap((s) => s.phrases);
export const PHRASE_BY_ID = new Map(PHRASES.map((p) => [p.id, p]));
export const SITUATION_BY_ID = new Map(SITUATIONS.map((s) => [s.id, s]));

/** File-safe id from the Spanish text, without leading and trailing punctuation. */
export function phraseId(es: string) {
  return slug(es).replace(/^-+|-+$/g, '').replace(/-+/g, '-');
}
