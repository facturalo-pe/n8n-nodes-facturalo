import type { INodeProperties } from 'n8n-workflow';
import { unwrapData } from '../../transport';

const showGuide = { resource: ['despatchGuide'] };

const guideExample = `{
  "serie": "T001",
  "correlativo": "1",
  "fechaEmision": "2026-12-08",
  "motivoTraslado": "01",
  "tipoTransporte": "02",
  "cliente": {
    "tipoDocumento": "6",
    "numeroDocumento": "20000000001",
    "denominacion": "EMPRESA S.A.C."
  },
  "datosTraslado": {
    "fecha": "2026-12-08",
    "pesoBrutoTotal": 10,
    "pesoUnidadMedida": "KGM",
    "numeroBultos": 1
  },
  "datosTransportista": {
    "numeroPlaca": "ABC123"
  },
  "datosChofer": {
    "tipoDocumento": "1",
    "numeroDocumento": "12345678",
    "nombres": "JUAN",
    "apellidos": "PEREZ"
  },
  "puntoPartida": {
    "ubigeo": "150101",
    "direccion": "AV. LIMA 123"
  },
  "puntoLlegada": {
    "ubigeo": "150131",
    "direccion": "AV. PRIMERA 456"
  },
  "items": [
    {
      "unidadMedida": "NIU",
      "descripcion": "CAJA DE PRODUCTOS",
      "cantidad": 1,
      "codigo": "P001"
    }
  ]
}`;

export const despatchGuideDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showGuide },
		options: [
			{
				name: 'Send',
				value: 'send',
				action: 'Send a despatch guide',
				description: 'Emit a guía de remisión (series T… remitente / V… transportista)',
				routing: {
					request: {
						method: 'POST',
						url: '/guias/enviar',
						headers: {
							'Idempotency-Key': '={{ $parameter.idempotencyKey || undefined }}',
						},
					},
					output: unwrapData,
				},
			},
			{
				name: 'Validate',
				value: 'validate',
				action: 'Validate a despatch guide',
				description: 'Validate and build XML without consuming correlativo or sending to SUNAT',
				routing: {
					request: { method: 'POST', url: '/guias/validar' },
					output: unwrapData,
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a despatch guide',
				description: 'Get the full guide by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/guias/{{ encodeURIComponent($parameter.guideId) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Check Ticket',
				value: 'checkTicket',
				action: 'Check a SUNAT ticket',
				description: 'Poll SUNAT for a guide ticket and update its status',
				routing: {
					request: { method: 'POST', url: '/guias/ticket' },
					output: unwrapData,
				},
			},
			{
				name: 'List',
				value: 'list',
				action: 'List despatch guides',
				description: 'List guides for the company token environment',
				routing: {
					request: { method: 'GET', url: '/empresas/guias' },
					output: unwrapData,
				},
			},
			{
				name: 'Get Events',
				value: 'getEvents',
				action: 'Get guide events',
				description: 'Get the event history of a guide',
				routing: {
					request: {
						method: 'GET',
						url: '=/guias/{{ encodeURIComponent($parameter.guideId) }}/eventos',
					},
					output: unwrapData,
				},
			},
		],
		default: 'send',
	},

	// Send / Validate
	{
		displayName: 'Guide JSON',
		name: 'guia',
		type: 'json',
		required: true,
		default: guideExample,
		description:
			'Guide body as accepted by POST /guias/enviar. Series T… = remitente (09), V… = transportista (31). See https://docs.facturalo.pe',
		displayOptions: { show: { ...showGuide, operation: ['send', 'validate'] } },
		routing: {
			send: {
				type: 'body',
				property: 'guia',
				value: "={{ typeof $value === 'string' ? JSON.parse($value) : $value }}",
			},
		},
	},
	{
		displayName: 'Async Webhook',
		name: 'webhook',
		type: 'boolean',
		default: false,
		description:
			'Whether to return EN_PROCESO immediately and deliver the SUNAT result to your company webhook',
		displayOptions: { show: { ...showGuide, operation: ['send'] } },
		routing: {
			send: {
				type: 'body',
				property: 'webhook',
			},
		},
	},
	{
		displayName: 'Idempotency Key',
		name: 'idempotencyKey',
		type: 'string',
		default: '',
		description: 'Optional Idempotency-Key header (send only)',
		displayOptions: { show: { ...showGuide, operation: ['send'] } },
	},

	// Get / Events
	{
		displayName: 'Guide ID',
		name: 'guideId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...showGuide, operation: ['get', 'getEvents'] } },
	},

	// Check ticket
	{
		displayName: 'Ticket',
		name: 'ticket',
		type: 'string',
		required: true,
		default: '',
		description: 'SUNAT ticket number returned when the guide was accepted for processing',
		displayOptions: { show: { ...showGuide, operation: ['checkTicket'] } },
		routing: {
			send: {
				type: 'body',
				property: 'ticket',
			},
		},
	},

	// List
	{
		displayName: 'Additional Fields',
		name: 'listFilters',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...showGuide, operation: ['list'] } },
		options: [
			{
				displayName: 'End Date',
				name: 'fechaFin',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				routing: { send: { type: 'query', property: 'fecha_fin' } },
			},
			{
				displayName: 'Limit',
				name: 'limite',
				type: 'number',
				default: 20,
				routing: { send: { type: 'query', property: 'limite' } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				routing: { send: { type: 'query', property: 'page' } },
			},
			{
				displayName: 'Search',
				name: 'buscar',
				type: 'string',
				default: '',
				routing: { send: { type: 'query', property: 'buscar' } },
			},
			{
				displayName: 'Start Date',
				name: 'fechaInicio',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				routing: { send: { type: 'query', property: 'fecha_inicio' } },
			},
			{
				displayName: 'Status',
				name: 'estado',
				type: 'string',
				default: '',
				placeholder: 'ACEPTADA',
				routing: { send: { type: 'query', property: 'estado' } },
			},
		],
	},
];
