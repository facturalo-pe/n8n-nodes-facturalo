import type { INodePropertyRouting } from 'n8n-workflow';

/** Unwrap Facturalo envelope `{ success, message, data }` → `data`. */
export const unwrapData: NonNullable<INodePropertyRouting['output']> = {
	postReceive: [
		{
			type: 'rootProperty',
			properties: {
				property: 'data',
			},
		},
	],
};
