import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { accountDescription } from './resources/account';
import { documentDescription } from './resources/document';
import { despatchGuideDescription } from './resources/despatchGuide';
import { lookupDescription } from './resources/lookup';

export class Facturalo implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Facturalo',
		name: 'facturalo',
		icon: { light: 'file:facturalo.png', dark: 'file:facturalo.png' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Emit Peruvian electronic invoices, credit/debit notes and despatch guides to SUNAT, plus RUC/DNI and SUNAT product code lookups and the account balance',
		defaults: {
			name: 'Facturalo',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'facturaloApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
				'X-Facturalo-Origen': 'n8n',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
						description: 'Balance and plan usage of the company',
					},
					{
						name: 'Document',
						value: 'document',
						description: 'Invoices, boletas, credit notes and debit notes',
					},
					{
						name: 'Despatch Guide',
						value: 'despatchGuide',
						description: 'Guías de remisión (remitente and transportista)',
					},
					{
						name: 'Lookup',
						value: 'lookup',
						description: 'RUC, DNI, FX rate, SUNAT product codes, plate and SOAT',
					},
				],
				default: 'document',
			},
			...accountDescription,
			...documentDescription,
			...despatchGuideDescription,
			...lookupDescription,
		],
	};
}
