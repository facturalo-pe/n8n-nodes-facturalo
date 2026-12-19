import type { INodeProperties } from 'n8n-workflow';
import { unwrapData } from '../../transport';

const showAccount = { resource: ['account'] };

export const accountDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showAccount },
		options: [
			{
				name: 'Get Balance',
				value: 'balance',
				action: 'Get balance and plan usage',
				description:
					'Get the company balance, documents used this month and how many it can still issue in production',
				routing: {
					request: { method: 'GET', url: '/saldo' },
					output: unwrapData,
				},
			},
		],
		default: 'balance',
	},
];
