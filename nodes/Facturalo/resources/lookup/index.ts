import type { INodeProperties } from 'n8n-workflow';
import { unwrapData } from '../../transport';

const showLookup = { resource: ['lookup'] };

export const lookupDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showLookup },
		options: [
			{
				name: 'Lookup DNI',
				value: 'dni',
				action: 'Lookup a DNI',
				description: 'Query person data by DNI',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/dni/{{ encodeURIComponent($parameter.dni) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup RUC',
				value: 'ruc',
				action: 'Lookup a RUC',
				description: 'Query company data by RUC (name, status, address, ubigeo)',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/ruc/{{ encodeURIComponent($parameter.ruc) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup RUC Establishments',
				value: 'rucEstablishments',
				action: 'Lookup RUC establishments',
				description: 'List SUNAT annex establishments for a RUC',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/ruc/{{ encodeURIComponent($parameter.ruc) }}/anexos',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup RUC Representatives',
				value: 'rucRepresentatives',
				action: 'Lookup RUC representatives',
				description: 'List legal representatives registered for a RUC',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/ruc/{{ encodeURIComponent($parameter.ruc) }}/representantes',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Exchange Rate',
				value: 'exchangeRate',
				action: 'Get SUNAT exchange rate',
				description: 'Get the official SUNAT FX rate (today if date omitted)',
				routing: {
					request: { method: 'GET', url: '/consulta/tipo-cambio' },
					output: unwrapData,
				},
			},
			{
				name: 'Search SUNAT Product Code',
				value: 'sunatProduct',
				action: 'Search SUNAT product code',
				description:
					'Find the 8-digit SUNAT product code (Catálogo N.° 25 de SUNAT) from a product description',
				routing: {
					request: { method: 'GET', url: '/catalogos/productos-sunat' },
					output: unwrapData,
				},
			},
			{
				name: 'Validate SUNAT Product Code',
				value: 'sunatProductValidate',
				action: 'Validate a SUNAT product code',
				description:
					'Check that an 8-digit code exists in Catálogo N.° 25 de SUNAT (SUNAT flags invalid codes, error 3496, and rejects them from 2028)',
				routing: {
					request: {
						method: 'GET',
						url: '=/catalogos/productos-sunat/{{ encodeURIComponent($parameter.codigoProductoSunat) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup Plate',
				value: 'plate',
				action: 'Lookup a vehicle plate',
				description: 'Query vehicle data by plate',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/placa/{{ encodeURIComponent($parameter.placa) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup SOAT',
				value: 'soat',
				action: 'Lookup SOAT by plate',
				description: 'Query SOAT status by plate',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/placa/{{ encodeURIComponent($parameter.placa) }}/soat',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Lookup Driver License',
				value: 'license',
				action: 'Lookup a driver license',
				description: 'Query driver license by DNI',
				routing: {
					request: {
						method: 'GET',
						url: '=/consulta/licencia/{{ encodeURIComponent($parameter.dni) }}',
					},
					output: unwrapData,
				},
			},
		],
		default: 'ruc',
	},

	{
		displayName: 'DNI',
		name: 'dni',
		type: 'string',
		required: true,
		default: '',
		placeholder: '12345678',
		displayOptions: { show: { ...showLookup, operation: ['dni', 'license'] } },
	},
	{
		displayName: 'RUC',
		name: 'ruc',
		type: 'string',
		required: true,
		default: '',
		placeholder: '20123456789',
		displayOptions: {
			show: { ...showLookup, operation: ['ruc', 'rucEstablishments', 'rucRepresentatives'] },
		},
	},
	{
		displayName: 'Date',
		name: 'fecha',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Optional. Defaults to today.',
		displayOptions: { show: { ...showLookup, operation: ['exchangeRate'] } },
		routing: { send: { type: 'query', property: 'fecha' } },
	},
	{
		displayName: 'Description',
		name: 'descripcion',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'laptop core i5',
		description: 'Product or service description to search in Catálogo N.° 25 de SUNAT',
		displayOptions: { show: { ...showLookup, operation: ['sunatProduct'] } },
		routing: { send: { type: 'query', property: 'q' } },
	},
	{
		displayName: 'SUNAT Product Code',
		name: 'codigoProductoSunat',
		type: 'string',
		required: true,
		default: '',
		placeholder: '43211503',
		description: '8-digit code from Catálogo N.° 25 de SUNAT',
		displayOptions: { show: { ...showLookup, operation: ['sunatProductValidate'] } },
	},
	{
		displayName: 'Type',
		name: 'tipoProducto',
		type: 'options',
		options: [
			{ name: 'Any', value: '' },
			{ name: 'Good (Bien)', value: 'bien' },
			{ name: 'Service (Servicio)', value: 'servicio' },
			{ name: 'Work (Obra)', value: 'obra' },
			{ name: 'Work Consulting', value: 'consultoria_obra' },
		],
		default: '',
		displayOptions: { show: { ...showLookup, operation: ['sunatProduct'] } },
		routing: {
			send: {
				type: 'query',
				property: 'tipo',
				value: '={{ $value || undefined }}',
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limite',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 50 },
		default: 10,
		displayOptions: { show: { ...showLookup, operation: ['sunatProduct'] } },
		routing: { send: { type: 'query', property: 'limite' } },
	},
	{
		displayName: 'Plate',
		name: 'placa',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ABC123',
		displayOptions: { show: { ...showLookup, operation: ['plate', 'soat'] } },
	},
];
