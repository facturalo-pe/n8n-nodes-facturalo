import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class FacturaloApi implements ICredentialType {
	name = 'facturaloApi';

	displayName = 'Facturalo API';

	icon: Icon = { light: 'file:../icons/facturalo.png', dark: 'file:../icons/facturalo.png' };

	documentationUrl = 'https://docs.facturalo.pe';

	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Company token from console.facturalo.pe (Tokens). Use sk_test_… for SUNAT beta or sk_live_… for production. Sent as Authorization without Bearer.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.facturalo.pe/api/v3',
			description: 'Override only for staging or self-hosted API. Default is production.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				// Facturalo expects the raw token (no Bearer prefix).
				Authorization: '={{$credentials.apiToken}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/consulta/tipo-cambio',
			method: 'GET',
		},
	};
}
