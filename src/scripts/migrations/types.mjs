import fs from 'fs';
import crypto from 'crypto';
const file = process.argv[2];
const content = JSON.parse(fs.readFileSync(file, 'utf8'));

function id() {
  return crypto.randomBytes(12).toString('hex');
}
function f(name, type, description) {
  return { name, type, required: false, description, id: id() };
}

const TYPES = [
  ['field', 'Ett värde i ett fält', [
    f('fieldId', 'string', 'Fältets ID'),
    f('value', 'string', 'Värdet i fältet'),
  ]],
  ['orderProduct', 'En produkt på en order', [
    f('productId', 'string', 'Produktens ID'),
    f('quantity', 'string', 'Antal'),
    f('price', 'string', 'Pris per styck'),
    f('salaryBasis', 'string', 'Underlag för provision'),
    f('vat', 'string', 'Moms i procent'),
  ]],
  ['offerProduct', 'En produkt på ett avtal', [
    f('productId', 'string', 'Produktens ID'),
    f('quantity', 'integer', 'Antal'),
  ]],
  ['autoFill', 'Fyller i delar av avtalet automatiskt från fälten', [
    f('addInsertsFromFields', 'boolean', 'Fyll i avtalets inmatningar från fälten'),
    f('setRecipientFromFields', 'boolean', 'Sätt mottagaren från fälten'),
  ]],
  ['distribution', 'Utskick som görs direkt när avtalet skapas', [
    f('sms', 'distributionTarget[]', 'Utskick via SMS'),
    f('email', 'distributionTarget[]', 'Utskick via e-post'),
  ]],
  ['distributionTarget', 'Ett utskick till en mottagare', [
    f('recipient', 'string', 'Telefonnummer eller e-postadress som avtalet skickas till'),
    f('messageTemplateId', 'string', 'Meddelandemallen för utskicket'),
  ]],
  ['calendarAccess', 'Åtkomst till ett teams kalender', [
    f('teamId', 'string', 'Teamets ID'),
  ]],
  ['callConditions', 'Vilka samtal ett samtalsarbete körs på', [
    f('anyTagId', 'string[]', 'Samtalet har någon av dessa samtalstaggar (utfall)'),
    f('notAnyTagId', 'string[]', 'Samtalet har ingen av dessa taggar'),
    f('projectIds', 'string[]', 'Bara samtal i dessa projekt'),
  ]],
  ['relativeTime', 'En relativ tid. Ange en eller flera enheter', [
    f('minutes', 'integer', 'Antal minuter'),
    f('hours', 'integer', 'Antal timmar'),
    f('days', 'integer', 'Antal dagar'),
    f('weeks', 'integer', 'Antal veckor'),
  ]],
  ['toDo', 'Vad ett arbete gör. Exakt en åtgärd', [
    f('http', 'http', 'Ett HTTP-anrop'),
  ]],
  ['http', 'Ett HTTP-anrop', [
    f('method', 'string', 'HTTP-metod för anropet'),
    f('url', 'operator', 'Endpoint som ska anropas'),
    f('headers', 'object', 'Headers som skickas med anropet, t.ex. content-type och authorization. Nyckeln i authorization krypteras automatiskt efter att arbetet skapats'),
    f('query', 'object', 'Valfria query-parametrar'),
    f('body', 'object', 'Skickas som JSON. Kan vara en operator, eller ett objekt med operatorer som värden'),
    f('pre', 'preRequest', 'Ett anrop som görs först, t.ex. för att bygga body'),
    f('set', 'httpSet[]', 'Uppdaterar ordern utifrån svaret'),
    f('isResponseBodyAlwaysAvailable', 'boolean', 'Om svaret sparas permanent. false rekommenderas'),
  ]],
  ['preRequest', 'Ett anrop som görs före huvudanropet', [
    f('request', 'httpRequest', 'Anropet som görs först'),
  ]],
  ['httpRequest', 'Ett enskilt HTTP-anrop', [
    f('method', 'string', 'HTTP-metod för anropet'),
    f('url', 'operator', 'Endpoint som ska anropas'),
    f('headers', 'object', 'Headers som skickas med anropet, t.ex. content-type och authorization'),
    f('body', 'object', 'Skickas som JSON. Kan vara en operator, eller ett objekt med operatorer som värden'),
  ]],
  ['operator', 'Ett värde som hämtas när arbetet körs. Ange en av nycklarna', [
    f('_path', 'string', 'JSON-path till ett värde, t.ex. "$.recipient". "$" hämtar alla värden'),
    f('_field', 'string', 'Hämtar värdet från ett fält, med fältets ID'),
    f('_firstNonNull', 'array', 'Lista med värden eller operatorer. Det första som inte är null används'),
    f('_formatDate', 'string', 'Formaterar ett datum, t.ex. YYYY-MM-DD'),
    f('_normalizePhoneNumber', 'string', 'Formaterar ett telefonnummer, t.ex. countryCodeNoSpecialCharacters'),
    f('_normalizeIdentityNumber', 'string', 'Formaterar ett personnummer, t.ex. twelveDigitsDash'),
  ]],
  ['httpSet', 'Sparar något på ordern utifrån svaret', [
    f('path', 'string', 'JSON-path till en property i svaret'),
    f('fieldId', 'string', 'Orderfältet som värdet sparas i'),
    f('on', 'string', 'När raden körs: success när anropet lyckas, error när det misslyckas'),
    f('tags', 'tag[]', 'Taggar som sätts på ordern'),
  ]],
  ['tag', 'En tagg', [
    f('tagId', 'string', 'Taggens ID'),
  ]],
  ['teamAccess', 'Ett teams åtkomst till ett arbete', [
    f('teamId', 'string', 'Teamets ID'),
    f('canExecuteAction', 'boolean', 'Om teamet får köra arbetet'),
  ]],
  ['presentation', 'Hur ett arbete visas', [
    f('isDiscreet', 'boolean', 'Visa händelsen diskret'),
    f('icon', 'icon', 'Händelsens ikon'),
    f('executionDescription', 'string', 'Texten som visas när arbetet har körts'),
  ]],
  ['icon', 'En ikon', [
    f('name', 'string', 'Namn på en (ej pro) FontAwesome v5-ikon'),
  ]],
  ['eventData', 'En rad med information på en orderhändelse', [
    f('key', 'string', 'Radens nyckel'),
    f('name', 'string', 'Namnet som visas'),
    f('value', 'string', 'Värdet som visas'),
  ]],
  ['messageTarget', 'Vilka användare som får meddelandet. Ange teamIds eller userIds', [
    f('teamIds', 'string[]', 'Alla användare i dessa team'),
    f('userIds', 'string[]', 'Specifika användare'),
  ]],
  ['notification', 'En notis', [
    f('iconName', 'string', 'Ikonens namn. Alla icke-pro FontAwesome v5-ikoner stöds'),
    f('title', 'string', 'Rubrik'),
    f('text', 'string', 'Meddelandet'),
    f('link', 'string', 'Sökväg i SaleSys eller en fullständig URL. Kan utelämnas'),
    f('confetti', 'boolean', 'Visa konfetti. Standard: false'),
  ]],
  ['viewLocation', 'Var man kommer åt en vy', [
    f('type', 'string', 'settings, navigation, widgets eller widgetsLeft'),
    f('position', 'integer', 'Position i listan. För navigation: -1 = egen sektion till vänster, högre än 4 = egen sektion till höger om Inställningar'),
    f('label', 'string', 'Namnet i navigationsmenyn'),
  ]],
  ['viewRight', 'En egen rättighet som visas under användarinställningar', [
    f('right', 'string', 'Rättighetens ID, används i koden'),
    f('name', 'string', 'Namnet som visas i inställningar'),
    f('description', 'string', 'En beskrivning'),
  ]],
  ['emailFromParts', 'Avsändarens delar', [
    f('name', 'string', 'Avsändarens visningsnamn'),
  ]],
  ['webhookEvent', 'En händelse som triggar en webhook', [
    f('name', 'string', 'Händelsens namn, t.ex. order-updated-v1'),
  ]],
  ['predefinedValue', 'Ett fördefinierat värde i ett fält', [
    f('value', 'string', 'Värdet som kan väljas'),
  ]],
];

const PARAM_TYPES = {
  'PUT /api/users/user-roles-v1/<roleId>': { calendarAccess: 'calendarAccess[]' },
  'POST /api/contacts/contacts-v1': { fields: 'field[]' },
  'POST /api/orders/orders-v2': { fields: 'field[]', products: 'orderProduct[]' },
  'PUT /api/orders/orders-v2/<orderId>': { replaceFields: 'field[]', products: 'orderProduct[]', addProducts: 'orderProduct[]' },
  'POST /api/offers/offers-v2': { fields: 'field[]', products: 'offerProduct[]', autoFill: 'autoFill', distributeNow: 'distribution' },
  'POST /api/dial/call-actions-v1': { conditions: 'callConditions', maxLag: 'relativeTime', toDo: 'toDo', access: 'teamAccess[]', presentation: 'presentation' },
  'POST /api/dial/call-information-v1/operators': { object: 'operator' },
  'POST /api/orders/after-order-work-v1': { maxLag: 'relativeTime', toDo: 'toDo', access: 'teamAccess[]', presentation: 'presentation', instructions: 'object', resultPresentation: 'object' },
  'POST /api/orders/external-order-events-v1/<orderId>': { data: 'eventData[]', icon: 'icon' },
  'POST /api/orders/order-information-v1/operators': { object: 'operator' },
  'POST /api/users/user-messages-v1': { target: 'messageTarget', notification: 'notification' },
  'PUT /api/users/views-v1/<viewId>': { locations: 'viewLocation[]', rights: 'viewRight[]' },
  'POST /api/users/views-v1': { locations: 'viewLocation[]', rights: 'viewRight[]' },
  'POST /api/dial/email-v1': { fromParts: 'emailFromParts' },
  'POST /api/events/webhooks-v1': { events: 'webhookEvent[]' },
  'PUT /api/events/webhooks-v1/<webhookId>': { events: 'webhookEvent[]' },
  'PUT /api/products/product-fields-v1/<productFieldId>': { predefinedValues: 'predefinedValue[]' },
  'PUT /api/products/products-v1/<productId>': { fields: 'field[]' },
  'PUT /api/orders/after-order-work-v1/<orderWorkId>': { after: 'relativeTime', before: 'relativeTime', maxLag: 'relativeTime', toDo: 'toDo', access: 'teamAccess[]', presentation: 'presentation' },
};
const DESCRIPTIONS = {
  'POST /api/dial/email-v1': { fromParts: 'Avsändarens delar, t.ex. visningsnamn' },
};

const names = new Set(TYPES.map(([name]) => name));
for (const [name, , fields] of TYPES) {
  for (const field of fields) {
    const base = field.type.replace(/\[\]$/, '');
    if (!['string', 'integer', 'boolean', 'object', 'array'].includes(base) && !names.has(base)) {
      throw new Error(`${name}.${field.name}: unknown type ${field.type}`);
    }
  }
}

const now = { $date: new Date().toISOString() };
// Keep existing types (and their ids) when run again. A fresh export has an empty list.
if (!content['api-types']?.length) content['api-types'] = TYPES.map(([name, description, fields]) => ({
  _id: { $oid: id() },
  name,
  description,
  ...(name === 'operator' && { link: '/guides/jsonpath-och-operatorer' }),
  fields,
  createdAt: now,
  updatedAt: now,
  __v: 0,
}));

// The example used a made-up { amount, unit }; relativeTime has minutes, hours, days or weeks
for (const e of content.endpoints) {
  if (e.method === 'PUT' && e.path === '/api/orders/after-order-work-v1/<orderWorkId>') {
    const body = JSON.parse(e.requestBody);
    if (body.maxLag && 'unit' in body.maxLag) {
      body.maxLag = { hours: 1 };
      e.requestBody = JSON.stringify(body, null, 2);
    }
  }
}

let removed = 0;
const unused = new Set(names);
for (const e of content.endpoints) {
  const key = `${e.method} ${e.path}`;
  const types = PARAM_TYPES[key] || {};
  const descriptions = DESCRIPTIONS[key] || {};
  if (!e.parameters) continue;
  const before = e.parameters.length;
  e.parameters = e.parameters
    .filter((p) => p.in !== 'body' || !/[.[]/.test(p.name))
    .map((p) => {
      if (p.in !== 'body') return p;
      const type = types[p.name] ?? p.type;
      unused.delete(type.replace(/\[\]$/, ''));
      return { ...p, type, description: descriptions[p.name] ?? p.description };
    });
  removed += before - e.parameters.length;
  for (const name of Object.keys(types)) {
    if (!e.parameters.some((p) => p.name === name)) throw new Error(`${key}: no parameter ${name}`);
  }
}
for (const [, , fields] of TYPES) for (const field of fields) unused.delete(field.type.replace(/\[\]$/, ''));
if (unused.size) console.log('types never used:', [...unused].join(', '));

const objectish = content.endpoints.flatMap((e) =>
  (e.parameters || []).filter((p) => p.in === 'body' && /^(object|array)(\[\])?$/.test(p.type)).map((p) => `${e.method} ${e.path} ${p.name}: ${p.type}`),
);
fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
console.log(`${TYPES.length} types, removed ${removed} nested parameters`);
console.log('still plain object/array:\n  ' + objectish.join('\n  '));
