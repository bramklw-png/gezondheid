// Stuurt elke ochtend een quote naar Tess' telefoon. Alleen het schema in vercel.json kan dit starten.
// De code uit de app staat als MELDING_CODE bij Environment Variables in Vercel, nooit in dit bestand.
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from 'node:crypto';

export const QUOTES = [
  "Als het lastig wordt, zeg dan: ik kan dit nóg niet. Dat ene woordje laat ruimte om te groeien.",
  "Motivatie komt en gaat. Een gewoonte blijft.",
  "Maak een als-dan-plan: als ik thuiskom, dan trek ik meteen mijn sportschoenen aan.",
  "Je lichaam is geen project. Het is je thuis.",
  "Plak een nieuwe gewoonte aan iets wat je al doet, zoals een glas water bij je ontbijt.",
  "Je hoeft geen zin te hebben om te beginnen. Vaak komt de zin pas als je bezig bent.",
  "Discipline is lief zijn voor de Tess van morgen.",
  "Een gedachte is geen feit. Je mag hem opmerken en toch je eigen keuze maken.",
  "Rust is geen pauze van je vooruitgang. Rust hoort erbij.",
  "Benoem wat je voelt. Een gevoel met een naam is vaak makkelijker te dragen.",
  "Probeer eens 'ik kies ervoor' in plaats van 'ik moet'. Voel je het verschil?",
  "Je bent niet terug bij af. Je begint opnieuw met meer ervaring.",
  "Elke kleine keuze is een stem voor de persoon die je wilt zijn.",
  "Maak het vandaag klein genoeg om het echt te doen.",
  "Vertrouwen komt niet vóór het doen. Het groeit door het te doen.",
  "Mild zijn voor jezelf maakt je niet lui. Het helpt je om weer op te staan.",
  "Trots zijn mag ook halverwege.",
  "Eén keer overslaan breekt geen gewoonte. Pak de draad gewoon weer op.",
  "De eerste minuut is de zwaarste. Daarna ben je al bezig.",
  "Ons brein onthoudt fouten sneller dan successen. Noem er vandaag bewust drie die goed gingen.",
  "Maak de goede keuze de makkelijke keuze: leg vanavond klaar wat je morgen nodig hebt.",
  "Wat je vaak doet, telt meer dan wat je één keer goed doet.",
  "Richt je op wat je vandaag doet. Het resultaat komt later vanzelf in beeld.",
  "Kies vandaag iets waar je vanavond blij mee bent.",
  "Alles-of-niets denken? Zoek de middenweg. Een beetje is ook iets.",
  "Vraag niet: wat is er mis met mij? Vraag: wat heb ik nu nodig?",
  "Niet elke dag hoeft een topdag te zijn.",
  "Je innerlijke criticus praat hard, maar heeft niet altijd gelijk.",
  "Een misser is één moment, niet je hele verhaal.",
  "Zet een drempel lager: beloof jezelf vijf minuten. Daarna mag je stoppen.",
  "Een doel geeft richting. Een routine brengt je er.",
  "Zelfvertrouwen groeit elke keer dat je je aan een afspraak met jezelf houdt.",
  "Wie ben je als je goed voor jezelf zorgt? Doe vandaag één ding dat bij die Tess past.",
  "Genieten en goed voor jezelf zorgen gaan prima samen.",
  "Spanning voor iets nieuws lijkt veel op enthousiasme. Je mag het zo noemen.",
  "Sta even stil bij een kleine stap die lukte. Zo voelt doorgaan een stuk lichter.",
  "Wees nieuwsgierig in plaats van streng.",
  "Iets lastig vinden hoort bij leren. Het is geen teken dat je het niet kunt.",
  "Tijd voor jezelf hoef je niet te verdienen.",
  "Je hebt al eerder iets moeilijks gedaan. Wat hielp je toen?",
  "Eet vandaag één maaltijd zonder scherm. Aandacht maakt genieten groter.",
  "Je doet dit niet om minder te worden, maar om je sterker te voelen.",
  "Plan ook je rust. Wat in je agenda staat, voelt minder als iets wat je moet verdienen.",
  "Vertrouw op wat je al hebt opgebouwd.",
  "Bedenk waarom je dit wilt. Een reden van jezelf houd je langer vol dan een regel van een ander.",
  "Wat zou je tegen een vriendin zeggen? Zeg dat vandaag ook tegen jezelf.",
  "Grenzen aangeven is ook een vorm van kracht.",
  "Bedenk vooraf wat je in de weg kan zitten, en wat je dan doet. Dat scheelt straks een discussie met jezelf.",
  "Je mag trots zijn op dingen die niemand ziet.",
  "Je hoeft een rotgevoel niet weg te duwen. Het mag er zijn en weer voorbijgaan.",
  "Samen gaat vaak makkelijker. Vertel iemand wat je deze week van plan bent.",
  "Bewegen is iets wat je jezelf gunt, geen straf.",
  "Vergelijken zegt vooral iets over waar je naar kijkt. Kijk vandaag naar je eigen weg.",
  "Als het plan niet past, pas je het plan aan en niet jezelf.",
  "Eerst doen, dan pas oordelen. Je stemming achteraf verrast je misschien.",
  "Trage vooruitgang is nog steeds bewijs dat het werkt.",
  "Focus op hoe je je wilt voelen, niet op hoe het eruit moet zien.",
  "Je bent niet je slechtste dag, en ook niet je beste. Je bent degene die doorgaat.",
  "Twijfel mag mee, maar jij bepaalt de richting.",
  "Kijk terug op een maand, niet op een dag. Dan zie je pas hoe je groeit.",
];

const b64 = x => Buffer.from(x).toString('base64url');
const ruw = s => Buffer.from(s, 'base64url');

export function lokaal(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  const dag = Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5);
  return { dag, week: (dag + 4) % 7, sec: +p.hour * 3600 + +p.minute * 60 + +p.second };
}
// Het schema start iets te vroeg. Wacht dan tot precies 5:30 of 8:00.
export function wachten(d = new Date()) {
  const { week, sec } = lokaal(d), doel = week === 2 || week === 4 ? 19800 : 28800, rest = doel - sec;
  return rest > 0 && rest <= 270 ? rest : 0;
}
export const quote = (d = new Date()) => QUOTES[(lokaal(d).dag * 7) % QUOTES.length];

export function versleutel(tekst, keys) {
  const ua = ruw(keys.p256dh), e = createECDH('prime256v1'), as = e.generateKeys(), salt = randomBytes(16);
  const hk = (zout, ikm, info, n) => Buffer.from(hkdfSync('sha256', ikm, zout, info, n));
  const ikm = hk(ruw(keys.auth), e.computeSecret(ua), Buffer.concat([Buffer.from('WebPush: info\0'), ua, as]), 32);
  const c = createCipheriv('aes-128-gcm', hk(salt, ikm, 'Content-Encoding: aes128gcm\0', 16), hk(salt, ikm, 'Content-Encoding: nonce\0', 12));
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([as.length]), as, c.update(Buffer.concat([Buffer.from(tekst), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
export function vapid(endpoint, { pub, priv }) {
  const p = ruw(pub), key = createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: priv, x: b64(p.subarray(1, 33)), y: b64(p.subarray(33)) } });
  const kop = b64('{"typ":"JWT","alg":"ES256"}') + '.' + b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1e3) + 43200, sub: 'https://gezondheid-nu.vercel.app' }));
  return `vapid t=${kop}.${b64(sign('sha256', Buffer.from(kop), { key, dsaEncoding: 'ieee-p1363' }))}, k=${pub}`;
}
export async function stuur(code, tekst) {
  let c;
  try { c = JSON.parse(ruw(code.trim()).toString()); if (!c.sub.endpoint.startsWith('https://') || !c.vapid.priv) throw 0; }
  catch { throw new Error('MELDING_CODE klopt niet. Kopieer de code opnieuw uit de app.'); }
  const r = await fetch(c.sub.endpoint, { method: 'POST', headers: { Authorization: vapid(c.sub.endpoint, c.vapid), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '14400', Urgency: 'high', Topic: 'motivatie' }, body: versleutel(JSON.stringify({ titel: 'Goedemorgen Tess', tekst }), c.sub.keys) });
  if (r.status === 404 || r.status === 410) throw new Error('Deze telefoon ontvangt geen meldingen meer. Zet ze opnieuw aan in de app en vervang MELDING_CODE.');
  if (!r.ok) throw new Error(`De meldingsdienst gaf fout ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

export async function POST() {
  const code = process.env.MELDING_CODE;
  if (!code) { console.log('MELDING_CODE is nog niet ingesteld.'); return new Response('Nog geen MELDING_CODE', { status: 200 }); }
  await new Promise(ok => setTimeout(ok, wachten() * 1000));
  try { await stuur(code, quote()); console.log('Melding verstuurd.'); return new Response('Verstuurd'); }
  catch (e) { console.error(e.message); return new Response(e.message, { status: 500 }); }
}
