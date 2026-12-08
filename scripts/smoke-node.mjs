/**
 * Smoke test without a running n8n UI: load the built node + credentials
 * and assert resources/operations/routing shape.
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(path.join(root, 'package.json'));

const { Facturalo } = require(path.join(root, 'dist/nodes/Facturalo/Facturalo.node.js'));
const { FacturaloApi } = require(path.join(root, 'dist/credentials/FacturaloApi.credentials.js'));

const node = new Facturalo();
const creds = new FacturaloApi();
const desc = node.description;

const errors = [];

function ok(cond, msg) {
	if (!cond) errors.push(msg);
}

ok(desc.name === 'facturalo', `name=${desc.name}`);
ok(desc.displayName === 'Facturalo', `displayName=${desc.displayName}`);
ok(Array.isArray(desc.properties), 'properties missing');
ok(desc.credentials?.[0]?.name === 'facturaloApi', 'credential link');
ok(creds.name === 'facturaloApi', 'credential name');
ok(creds.authenticate?.properties?.headers?.Authorization?.includes('apiToken'), 'auth header');

const resource = desc.properties.find((p) => p.name === 'resource');
const resourceValues = (resource?.options || []).map((o) => o.value);
ok(
	['document', 'despatchGuide', 'lookup'].every((r) => resourceValues.includes(r)),
	`resources=${resourceValues}`,
);

const opsByResource = {};
for (const p of desc.properties) {
	if (p.name !== 'operation') continue;
	const res = p.displayOptions?.show?.resource?.[0];
	opsByResource[res] = (p.options || []).map((o) => o.value);
}

ok(opsByResource.document?.includes('sendInvoice'), 'sendInvoice');
ok(opsByResource.document?.includes('sendBoleta'), 'sendBoleta');
ok(opsByResource.document?.includes('sendCreditNote'), 'sendCreditNote');
ok(opsByResource.document?.includes('sendDebitNote'), 'sendDebitNote');
ok(opsByResource.despatchGuide?.includes('send'), 'guide send');
ok(opsByResource.lookup?.includes('dni'), 'lookup dni');
ok(opsByResource.lookup?.includes('ruc'), 'lookup ruc');
ok(opsByResource.lookup?.includes('sunatProduct'), 'lookup sunatProduct');

// Every operation must declare routing.request
for (const [res, ops] of Object.entries(opsByResource)) {
	const opProp = desc.properties.find(
		(p) => p.name === 'operation' && p.displayOptions?.show?.resource?.[0] === res,
	);
	for (const opt of opProp.options) {
		ok(opt.routing?.request?.method, `${res}.${opt.value} missing method`);
		ok(opt.routing?.request?.url, `${res}.${opt.value} missing url`);
		ok(opt.routing?.output?.postReceive, `${res}.${opt.value} missing unwrap`);
	}
}

const icon = desc.icon;
const iconPath = typeof icon === 'string' ? icon : icon?.light;
ok(iconPath?.includes('facturalo.png'), `icon=${iconPath}`);

if (errors.length) {
	console.error('SMOKE FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}

console.log('SMOKE OK');
console.log(
	JSON.stringify(
		{
			resources: resourceValues,
			operations: Object.fromEntries(
				Object.entries(opsByResource).map(([k, v]) => [k, v.length]),
			),
			opsByResource,
			credential: creds.name,
			baseURL: desc.requestDefaults?.baseURL,
		},
		null,
		2,
	),
);
