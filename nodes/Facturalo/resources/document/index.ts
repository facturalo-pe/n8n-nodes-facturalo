import type { INodeProperties } from 'n8n-workflow';
import { unwrapData } from '../../transport';

const showDocument = { resource: ['document'] };

const invoiceExample = `{
  "sunatTransaccion": "0101",
  "serie": "F001",
  "correlativo": "1",
  "fechaEmision": "2026-12-08",
  "moneda": "PEN",
  "formaPago": "CONTADO",
  "cliente": {
    "tipoDocumento": "6",
    "numeroDocumento": "20000000001",
    "denominacion": "EMPRESA S.A.C.",
    "direccion": "AV. LIMA 123 - LIMA"
  },
  "items": [
    {
      "unidadMedida": "NIU",
      "descripcion": "SERVICIO DE CONSULTORIA",
      "cantidad": 1,
      "precioUnitario": 118,
      "tipoIgv": "10"
    }
  ]
}`;

const boletaExample = `{
  "sunatTransaccion": "0101",
  "serie": "B001",
  "correlativo": "1",
  "fechaEmision": "2026-12-08",
  "moneda": "PEN",
  "formaPago": "CONTADO",
  "cliente": {
    "tipoDocumento": "1",
    "numeroDocumento": "12345678",
    "denominacion": "JUAN PEREZ"
  },
  "items": [
    {
      "unidadMedida": "NIU",
      "descripcion": "PRODUCTO",
      "cantidad": 1,
      "precioUnitario": 11.8,
      "tipoIgv": "10"
    }
  ]
}`;

const creditNoteExample = `{
  "serie": "FC01",
  "correlativo": "1",
  "fechaEmision": "2026-12-08",
  "moneda": "PEN",
  "formaPago": "CONTADO",
  "cliente": {
    "tipoDocumento": "6",
    "numeroDocumento": "20000000001",
    "denominacion": "EMPRESA S.A.C."
  },
  "nota": {
    "documentoQueSeModifica": "FACTURA",
    "documentoQueSeModificaSerie": "F001",
    "documentoQueSeModificaCorrelativo": "1",
    "tipoDeNotaDeCredito": "01",
    "sustento": "ANULACION DE LA OPERACION"
  },
  "items": [
    {
      "unidadMedida": "NIU",
      "descripcion": "SERVICIO DE CONSULTORIA",
      "cantidad": 1,
      "precioUnitario": 118,
      "tipoIgv": "10"
    }
  ]
}`;

const debitNoteExample = `{
  "serie": "FD01",
  "correlativo": "1",
  "fechaEmision": "2026-12-08",
  "moneda": "PEN",
  "formaPago": "CONTADO",
  "cliente": {
    "tipoDocumento": "6",
    "numeroDocumento": "20000000001",
    "denominacion": "EMPRESA S.A.C."
  },
  "nota": {
    "documentoQueSeModifica": "FACTURA",
    "documentoQueSeModificaSerie": "F001",
    "documentoQueSeModificaCorrelativo": "1",
    "tipoDeNotaDeDebito": "01",
    "sustento": "INTERESES POR MORA"
  },
  "items": [
    {
      "unidadMedida": "ZZ",
      "descripcion": "INTERESES",
      "cantidad": 1,
      "precioUnitario": 11.8,
      "tipoIgv": "10"
    }
  ]
}`;

function sendDocumentFields(
	operation: string,
	tipoComprobante: '01' | '03' | '07' | '08',
	defaultJson: string,
): INodeProperties[] {
	const show = { ...showDocument, operation: [operation] };
	return [
		{
			displayName: 'Document JSON',
			name: 'documento',
			type: 'json',
			required: true,
			default: defaultJson,
			description:
				'Document body as accepted by POST /documentos/enviar. tipoComprobante is set automatically for this operation. See https://docs.facturalo.pe',
			displayOptions: { show },
			routing: {
				send: {
					type: 'body',
					property: 'documento',
					value: `={{ Object.assign({}, typeof $value === 'string' ? JSON.parse($value) : $value, { tipoComprobante: '${tipoComprobante}' }) }}`,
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
			displayOptions: { show },
			routing: {
				send: {
					type: 'body',
					property: 'webhook',
				},
			},
		},
		{
			displayName: 'Establishment ID',
			name: 'establecimiento',
			type: 'string',
			default: '',
			description: 'Optional UUID of the establishment that issues the document',
			displayOptions: { show },
			routing: {
				send: {
					type: 'body',
					property: 'establecimiento',
					value: '={{ $value || undefined }}',
				},
			},
		},
		{
			displayName: 'Idempotency Key',
			name: 'idempotencyKey',
			type: 'string',
			default: '',
			description:
				'Optional Idempotency-Key header. Same key + same body returns the same response for 24h.',
			displayOptions: { show },
		},
	];
}

export const documentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showDocument },
		options: [
			{
				name: 'Send Invoice',
				value: 'sendInvoice',
				action: 'Send an invoice',
				description: 'Emit a factura (01) to SUNAT',
				routing: {
					request: {
						method: 'POST',
						url: '/documentos/enviar',
						headers: {
							'Idempotency-Key': '={{ $parameter.idempotencyKey || undefined }}',
						},
					},
					output: unwrapData,
				},
			},
			{
				name: 'Send Boleta',
				value: 'sendBoleta',
				action: 'Send a boleta',
				description: 'Emit a boleta (03) to SUNAT',
				routing: {
					request: {
						method: 'POST',
						url: '/documentos/enviar',
						headers: {
							'Idempotency-Key': '={{ $parameter.idempotencyKey || undefined }}',
						},
					},
					output: unwrapData,
				},
			},
			{
				name: 'Send Credit Note',
				value: 'sendCreditNote',
				action: 'Send a credit note',
				description: 'Emit a nota de crédito (07) to SUNAT',
				routing: {
					request: {
						method: 'POST',
						url: '/documentos/enviar',
						headers: {
							'Idempotency-Key': '={{ $parameter.idempotencyKey || undefined }}',
						},
					},
					output: unwrapData,
				},
			},
			{
				name: 'Send Debit Note',
				value: 'sendDebitNote',
				action: 'Send a debit note',
				description: 'Emit a nota de débito (08) to SUNAT',
				routing: {
					request: {
						method: 'POST',
						url: '/documentos/enviar',
						headers: {
							'Idempotency-Key': '={{ $parameter.idempotencyKey || undefined }}',
						},
					},
					output: unwrapData,
				},
			},
			{
				name: 'Generate XML',
				value: 'generateXml',
				action: 'Generate signed XML',
				description: 'Sign the XML without sending it to SUNAT (estado XML_GENERADO)',
				routing: {
					request: { method: 'POST', url: '/documentos/xml' },
					output: unwrapData,
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a document',
				description: 'Get the full document by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/documentos/{{ encodeURIComponent($parameter.documentId) }}',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search a document by series',
				description: 'Find a document by type, series and correlativo',
				routing: {
					request: { method: 'GET', url: '/documentos/buscar' },
					output: unwrapData,
				},
			},
			{
				name: 'List',
				value: 'list',
				action: 'List documents',
				description: 'List documents for the company token environment',
				routing: {
					request: { method: 'GET', url: '/empresas/documentos' },
					output: unwrapData,
				},
			},
			{
				name: 'Void',
				value: 'void',
				action: 'Void a document',
				description: 'Anular a document (baja for invoices, resumen for boletas)',
				routing: {
					request: { method: 'POST', url: '/documentos/anular' },
					output: unwrapData,
				},
			},
			{
				name: 'Resend',
				value: 'resend',
				action: 'Resend a document',
				description: 'Resend a pending or unsent document to SUNAT',
				routing: {
					request: {
						method: 'POST',
						url: '=/documentos/{{ encodeURIComponent($parameter.documentId) }}/reenviar',
					},
					output: unwrapData,
				},
			},
			{
				name: 'Get Events',
				value: 'getEvents',
				action: 'Get document events',
				description: 'Get the event history of a document',
				routing: {
					request: {
						method: 'GET',
						url: '=/documentos/{{ encodeURIComponent($parameter.documentId) }}/eventos',
					},
					output: unwrapData,
				},
			},
		],
		default: 'sendInvoice',
	},

	...sendDocumentFields('sendInvoice', '01', invoiceExample),
	...sendDocumentFields('sendBoleta', '03', boletaExample),
	...sendDocumentFields('sendCreditNote', '07', creditNoteExample),
	...sendDocumentFields('sendDebitNote', '08', debitNoteExample),

	// Generate XML — same body shape, any tipoComprobante inside JSON
	{
		displayName: 'Document JSON',
		name: 'documento',
		type: 'json',
		required: true,
		default: invoiceExample,
		description: 'Must include tipoComprobante (01, 03, 07 or 08)',
		displayOptions: { show: { ...showDocument, operation: ['generateXml'] } },
		routing: {
			send: {
				type: 'body',
				property: 'documento',
				value: "={{ typeof $value === 'string' ? JSON.parse($value) : $value }}",
			},
		},
	},
	{
		displayName: 'Establishment ID',
		name: 'establecimiento',
		type: 'string',
		default: '',
		displayOptions: { show: { ...showDocument, operation: ['generateXml'] } },
		routing: {
			send: {
				type: 'body',
				property: 'establecimiento',
				value: '={{ $value || undefined }}',
			},
		},
	},

	// Get / Resend / Events
	{
		displayName: 'Document ID',
		name: 'documentId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: { ...showDocument, operation: ['get', 'resend', 'getEvents'] },
		},
	},

	// Search
	{
		displayName: 'Document Type',
		name: 'tipoComprobante',
		type: 'options',
		required: true,
		options: [
			{ name: 'Invoice (01)', value: '01' },
			{ name: 'Boleta (03)', value: '03' },
			{ name: 'Credit Note (07)', value: '07' },
			{ name: 'Debit Note (08)', value: '08' },
		],
		default: '01',
		displayOptions: { show: { ...showDocument, operation: ['search'] } },
		routing: { send: { type: 'query', property: 'tipo_documento' } },
	},
	{
		displayName: 'Series',
		name: 'serie',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'F001',
		displayOptions: { show: { ...showDocument, operation: ['search'] } },
		routing: { send: { type: 'query', property: 'serie' } },
	},
	{
		displayName: 'Correlativo',
		name: 'correlativo',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1',
		displayOptions: { show: { ...showDocument, operation: ['search'] } },
		routing: { send: { type: 'query', property: 'correlativo' } },
	},

	// List
	{
		displayName: 'Additional Fields',
		name: 'listFilters',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...showDocument, operation: ['list'] } },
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
				displayName: 'Establishment ID',
				name: 'establecimiento',
				type: 'string',
				default: '',
				routing: { send: { type: 'query', property: 'establecimiento' } },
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
			{
				displayName: 'Type',
				name: 'tipo',
				type: 'options',
				options: [
					{ name: 'Invoice', value: '01' },
					{ name: 'Boleta', value: '03' },
					{ name: 'Credit Note', value: '07' },
					{ name: 'Debit Note', value: '08' },
				],
				default: '01',
				routing: { send: { type: 'query', property: 'tipo' } },
			},
		],
	},

	// Void
	{
		displayName: 'Document Type',
		name: 'voidTipo',
		type: 'options',
		required: true,
		options: [
			{ name: 'Invoice (01)', value: '01' },
			{ name: 'Boleta (03)', value: '03' },
			{ name: 'Credit Note (07)', value: '07' },
			{ name: 'Debit Note (08)', value: '08' },
		],
		default: '01',
		displayOptions: { show: { ...showDocument, operation: ['void'] } },
		routing: {
			send: {
				type: 'body',
				property: 'documento.tipoComprobante',
			},
		},
	},
	{
		displayName: 'Series',
		name: 'voidSerie',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...showDocument, operation: ['void'] } },
		routing: {
			send: {
				type: 'body',
				property: 'documento.serie',
			},
		},
	},
	{
		displayName: 'Correlativo',
		name: 'voidCorrelativo',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...showDocument, operation: ['void'] } },
		routing: {
			send: {
				type: 'body',
				property: 'documento.correlativo',
			},
		},
	},
	{
		displayName: 'Reason',
		name: 'voidMotivo',
		type: 'string',
		required: true,
		default: 'ERROR EN EL DOCUMENTO',
		displayOptions: { show: { ...showDocument, operation: ['void'] } },
		routing: {
			send: {
				type: 'body',
				property: 'documento.motivo',
			},
		},
	},
];
