import fs from 'fs';
import crypto from 'crypto';
const file = process.argv[2];
const content = JSON.parse(fs.readFileSync(file, 'utf8'));

const FIELD_ORDER = 'Hämtar värdet från ett orderfält, med fältets ID.';
const FIELD_CONTACT = 'Hämtar värdet från ett kontaktfält, med fältets ID.';
const FIRST_NON_NULL = 'Lista med värden. Det första som inte är null används.';
const PRODUCT = {
  productId: 'Produktens ID.',
  quantity: 'Antal.',
  price: 'Pris per styck.',
  salaryBasis: 'Underlag för provision.',
  vat: 'Moms i procent.',
};
function productFields(prefix) {
  return Object.fromEntries(Object.entries(PRODUCT).map(([k, v]) => [`${prefix}[].${k}`, v]));
}

const D = {
  'PUT /api/users/user-roles-v1/<roleId>': {
    'calendarAccess[].teamId': 'Teamet vars kalender rollen kan se.',
  },
  'POST /api/contacts/contacts-v1': {
    fields: 'Kontaktens fältvärden.',
    'fields[].fieldId': 'Kontaktfältets ID.',
    'fields[].value': 'Värdet i fältet.',
  },
  'POST /api/orders/orders-v2': {
    projectId: 'Projektet ordern hör till.',
    fields: 'Orderns fältvärden.',
    'fields[].fieldId': 'Orderfältets ID.',
    'fields[].value': 'Värdet i fältet.',
    products: 'Produkterna på ordern.',
    ...productFields('products'),
    tagIds: 'Taggar som sätts på ordern.',
    businessDate: 'Orderns affärsdatum, i ISO 8601-format.',
  },
  'PUT /api/orders/orders-v2/<orderId>': {
    'replaceFields[].fieldId': 'Orderfältets ID.',
    'replaceFields[].value': 'Fältets nya värde.',
    ...productFields('products'),
    ...productFields('addProducts'),
  },
  'POST /api/offers/offers-v2': {
    templateId: 'Avtalsmallen som avtalet skapas från.',
    fields: 'Avtalets fältvärden.',
    'fields[].fieldId': 'Fältets ID.',
    'fields[].value': 'Värdet i fältet.',
    products: 'Produkterna på avtalet.',
    'products[].productId': 'Produktens ID.',
    'products[].quantity': 'Antal.',
    autoFill: 'Fyller i delar av avtalet automatiskt från fälten.',
    'autoFill.addInsertsFromFields': 'Fyll i avtalets inmatningar från fälten.',
    'autoFill.setRecipientFromFields': 'Sätt mottagaren från fälten.',
    distributeNow: 'Skickar avtalet direkt när det skapas.',
    'distributeNow.sms': 'Utskick via SMS.',
    'distributeNow.sms[].recipient': 'Telefonnummer som avtalet skickas till.',
    'distributeNow.sms[].messageTemplateId': 'SMS-mallen för utskicket.',
    'distributeNow.email': 'Utskick via e-post.',
    'distributeNow.email[].recipient': 'E-postadress som avtalet skickas till.',
    'distributeNow.email[].messageTemplateId': 'E-post-mallen för utskicket.',
    userId: 'Säljaren som avtalet kopplas till.',
    projectId: 'Projektet avtalet hör till.',
  },
  'POST /api/dial/call-actions-v1': {
    name: 'Arbetets namn.',
    'maxLag.days': 'Antal dagar.',
    'toDo.http': 'Ett HTTP-anrop.',
    'toDo.http.url._firstNonNull': FIRST_NON_NULL,
    'toDo.http.headers': 'Headers som skickas med anropet.',
    'toDo.http.query.isTest': 'Exempel på en query-parameter.',
    'toDo.http.body._path': 'JSON-path till värdet som skickas, här svaret från pre-anropet.',
    'toDo.http.pre.request': 'Anropet som görs först.',
    'toDo.http.pre.request.method': 'HTTP-metod för pre-anropet.',
    'toDo.http.pre.request.url': 'Endpoint för pre-anropet.',
    'toDo.http.pre.request.url._firstNonNull': FIRST_NON_NULL,
    'toDo.http.pre.request.headers': 'Headers som skickas med pre-anropet.',
    'toDo.http.pre.request.headers.content-type': 'Standard för HTTP-arbeten.',
    'toDo.http.pre.request.headers.authorization': 'Authorization för pre-anropet, nyckeln krypteras automatiskt efter arbetet skapas.',
    'toDo.http.pre.request.body': 'Body som skickas med pre-anropet.',
    'toDo.http.pre.request.body.recurringPayments': 'Exempel på ett värde från ett kontaktfält.',
    'toDo.http.pre.request.body.recurringPayments._field': FIELD_CONTACT,
    'toDo.http.pre.request.body.autogiroInfo': 'Exempel på ett värde från ett kontaktfält.',
    'toDo.http.pre.request.body.autogiroInfo._field': FIELD_CONTACT,
    'toDo.http.pre.request.body.dialTagIds._path': 'JSON-path till samtalets taggar.',
    'toDo.http.pre.request.body.recipient._path': 'JSON-path till numret som ringdes.',
    'toDo.http.pre.request.body.answerDate._path': 'JSON-path till tidpunkten då samtalet kopplades.',
    'toDo.http.pre.request.body.answerDate._formatDate': 'Datumformat för värdet, t.ex. YYYY-MM-DD.',
    'toDo.http.pre.request.body.contactIdField._firstNonNull[]._field': FIELD_CONTACT,
    'access[].teamId': 'Teamets ID.',
    'access[].canExecuteAction': 'Om teamet får köra arbetet.',
    'presentation.isDiscreet': 'Visa händelsen diskret på samtalet.',
    'presentation.icon': 'Händelsens ikon.',
    'presentation.icon.name': 'Namn på en (ej pro) FontAwesome v5-ikon.',
    'presentation.executionDescription': 'Texten som visas när arbetet har körts.',
    executeAgainConditions: 'Villkor för när arbetet får köras igen på samma samtal.',
    features: 'Extra funktioner för arbetet.',
  },
  'POST /api/dial/call-information-v1/operators': {
    object: 'Operatorerna som ska testas.',
  },
  'POST /api/dial/dial-group-contacts-v1/<dialGroupId>': {
    contactIds: 'Kontakterna som läggs till i ringlistan.',
  },
  'POST /api/dial/dial-groups-v1': {
    name: 'Ringlistans namn.',
    projectIds: 'Projekt som ringlistan hör till.',
  },
  'POST /api/orders/after-order-work-v1': {
    'maxLag.days': 'Antal dagar.',
    'toDo.http': 'Ett HTTP-anrop.',
    'toDo.http.url._firstNonNull': FIRST_NON_NULL,
    'toDo.http.headers': 'Headers som skickas med anropet.',
    'toDo.http.query.isTest': 'Exempel på en query-parameter.',
    ...Object.fromEntries(
      ['Address', 'BillAddress', 'City', 'Email1', 'Name1', 'Phone1', 'Ssn1'].flatMap((key) => [
        [`toDo.http.body.${key}`, `Skickas som ${key}, med värdet från ett orderfält.`],
        [`toDo.http.body.${key}._field`, FIELD_ORDER],
      ]),
    ),
    'toDo.http.set[].tags': 'Taggar som sätts på ordern.',
    instructions: 'Instruktioner till den som utför orderarbetet. Kan vara null.',
    access: 'Vilka som har åtkomst till orderarbetet.',
    presentation: 'Hur orderarbetet visas. Kan vara null.',
    executeAgainConditions: 'Villkor för när arbetet får köras igen på samma order.',
    resultPresentation: 'Hur resultatet av orderarbetet visas. Kan vara null.',
  },
  'POST /api/orders/external-order-events-v1/<orderId>': {
    'data[].key': 'Radens nyckel.',
    'data[].name': 'Namnet som visas.',
    'data[].value': 'Värdet som visas.',
    icon: 'Händelsens ikon.',
  },
  'POST /api/orders/fields-v1': {
    label: 'Fältets namn.',
    type: 'Fälttyp, t.ex. plain för vanlig text.',
    description: 'En beskrivning av fältet.',
  },
  'POST /api/orders/order-information-v1/operators': {
    object: 'Operatorerna som ska testas.',
  },
  'PUT /api/users/views-v1/<viewId>': {
    'locations[].type': 'settings, navigation, widgets eller widgetsLeft.',
    'rights[].right': 'Rättighetens ID, används i koden.',
    'rights[].name': 'Namnet som visas i inställningar.',
    'rights[].description': 'En beskrivning.',
  },
  'POST /api/contacts/fields-v1': {
    label: 'Fältets namn.',
    type: 'Fälttyp, t.ex. plain för vanlig text.',
  },
  'POST /api/dial/email-v1': {
    'fromParts.name': 'Avsändarens visningsnamn.',
  },
  'POST /api/events/webhooks-v1': {
    'events[].name': 'Händelsens namn, t.ex. order-updated-v1.',
  },
  'PUT /api/events/webhooks-v1/<webhookId>': {
    'events[].name': 'Händelsens namn.',
  },
  'PUT /api/products/product-fields-v1/<productFieldId>': {
    'predefinedValues[].value': 'Värdet som kan väljas.',
  },
  'PUT /api/products/products-v1/<productId>': {
    'fields[].fieldId': 'Produktfältets ID.',
    'fields[].value': 'Värdet i fältet.',
  },
  'PUT /api/orders/after-order-work-v1/<orderWorkId>': {
    'maxLag.amount': 'Antal enheter.',
    'maxLag.unit': 'Enheten, t.ex. hours.',
    toDo: 'Vad arbetet gör.',
  },
};

function typeOf(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.length ? `${typeOf(value[0]) || 'any'}[]` : 'array';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'object';
}
function typeFor(name, value) {
  const t = typeOf(value);
  const last = name.split(/\.|\[\]/).filter(Boolean).pop();
  if ((t === 'array' || t === '') && /Ids$/.test(last)) return 'string[]';
  return t;
}
function paths(value, prefix, out) {
  if (Array.isArray(value)) {
    const merged = {};
    for (const item of value) if (item && typeof item === 'object' && !Array.isArray(item)) Object.assign(merged, item);
    if (Object.keys(merged).length) paths(merged, `${prefix}[]`, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const name = prefix ? `${prefix}.${k}` : k;
      out.push({ name, value: v });
      paths(v, name, out);
    }
  }
  return out;
}

let added = 0;
const undescribed = [];
for (const e of content.endpoints) {
  if (e.method === 'GET' || !e.requestBody?.trim()) continue;
  const key = `${e.method} ${e.path}`;
  const descriptions = D[key] || {};
  const bodyPaths = paths(JSON.parse(e.requestBody), '', []);
  const order = new Map(bodyPaths.map((p, i) => [p.name, i]));
  const params = e.parameters || [];
  const have = new Set(params.filter((p) => p.in === 'body').map((p) => p.name));
  // Fields inside a parameter that uses an API type (see types.mjs) are described by that type
  const typed = new Set(
    params
      .filter((p) => p.in === 'body' && !/^(string|integer|number|boolean|object|array)(\[\])?$/.test(p.type || 'object'))
      .map((p) => p.name),
  );
  for (const p of bodyPaths) {
    if (have.has(p.name) || typed.has(p.name.split(/[.[]/)[0])) continue;
    if (!descriptions[p.name]) undescribed.push(`${key} ${p.name}`);
    params.push({
      name: p.name,
      in: 'body',
      type: typeFor(p.name, p.value),
      required: false,
      description: (descriptions[p.name] || '').replace(/[.!?:;,]\s*$/, ''),
      id: crypto.randomBytes(12).toString('hex'),
    });
    added++;
  }
  const other = params.filter((p) => p.in !== 'body');
  const body = params.filter((p) => p.in === 'body').sort((a, b) => (order.get(a.name) ?? 1e9) - (order.get(b.name) ?? 1e9));
  e.parameters = [...other, ...body];
}
if (undescribed.length) {
  console.log('NO DESCRIPTION FOR:\n' + undescribed.join('\n'));
  process.exit(1);
}
fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
console.log(`added ${added} parameters`);
