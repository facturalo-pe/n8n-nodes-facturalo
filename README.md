# n8n-nodes-facturalo

Official [n8n](https://n8n.io/) community node for [Facturalo](https://www.facturalo.pe) — emit Peruvian electronic invoices, boletas, credit/debit notes and despatch guides to SUNAT, plus RUC/DNI and SUNAT product code lookups.

## Installation

This is a **verified community node**.

- **n8n Cloud**: search for **Facturalo** in the nodes panel and drag it into your workflow. If it doesn't show up, an instance owner must enable *Verified Community Nodes* in the Admin Panel.
- **Self-hosted**: follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

Package name: `n8n-nodes-facturalo`

## Credentials

Create a company in [console.facturalo.pe](https://console.facturalo.pe) and copy its API token (**Tokens**):

| Token | Environment |
| --- | --- |
| `sk_test_…` | SUNAT beta (demo) |
| `sk_live_…` | Production |

The token is sent in `Authorization` **without** the `Bearer` prefix (Facturalo API requirement).

## Resources

### Account

| Operation | API |
| --- | --- |
| Get Balance | `GET /saldo` |

Returns the company balance (`saldo`, in soles without IGV), the documents used this month (`plan.usadosMes` of `plan.cupoMes`) and `disponibles`: how many documents it can still issue in production (`null` = no limit). If `puedeEmitir` is `false`, `motivo.codigo` says why (`SALDO_INSUFICIENTE`, `QUOTA_EXCEEDED`…). Use it in a scheduled workflow to get a warning before the balance runs out; top-ups are made in the console (`recargarUrl`).

### Document

| Operation | API |
| --- | --- |
| Send Invoice / Boleta / Credit Note / Debit Note | `POST /documentos/enviar` |
| Generate XML | `POST /documentos/xml` |
| Get / Search / List | `GET /documentos…` |
| Void | `POST /documentos/anular` |
| Resend / Get Events | `POST/GET /documentos/{id}…` |

Send operations take a **Document JSON** body (same shape as the REST API / Node SDK). `tipoComprobante` is set automatically per operation (`01`, `03`, `07`, `08`).

A SUNAT rejection is **not** an n8n error: the item comes back with `estado: "RECHAZADA"` and details in `sunat`.

### Despatch Guide

| Operation | API |
| --- | --- |
| Send / Validate | `POST /guias/enviar`, `/guias/validar` |
| Get / List / Events | `GET /guias…` |
| Check Ticket | `POST /guias/ticket` |

Series `T…` = remitente (09), `V…` = transportista (31).

### Lookup

| Operation | API |
| --- | --- |
| Lookup DNI / RUC / establishments / representatives | `GET /consulta/…` |
| Exchange Rate | `GET /consulta/tipo-cambio` |
| Search SUNAT Product Code | `GET /catalogos/productos-sunat` |
| Validate SUNAT Product Code | `GET /catalogos/productos-sunat/{codigo}` |
| Plate / SOAT / Driver License | `GET /consulta/placa…`, `/consulta/licencia…` |

Use **Search SUNAT Product Code** to fill `codigoProductoSunat` on invoice items (8 digits, Catálogo N.° 25 de SUNAT), and **Validate SUNAT Product Code** to check one: SUNAT flags a code that is not in the catalog (3496) and will reject the invoice from 1 January 2028.

## Local development

```bash
cd n8n
pnpm install
pnpm run dev
```

Opens a local n8n with this node loaded. Docs: [create nodes](https://docs.n8n.io/integrations/creating-nodes/).

## Brand

Icons are the official Facturalo app mark from [facturalo-paginaweb](https://www.facturalo.pe) (`public/brand/icon.png`). Brand blue: `#3ba5e0`.

## Resources

- [Facturalo API docs](https://docs.facturalo.pe)
- [n8n community nodes](https://docs.n8n.io/integrations/community-nodes/)
- SDKs: [`@facturalo-pe/node`](https://www.npmjs.com/package/@facturalo-pe/node), PHP, Python

## License

MIT © Consultia Digital S.A.C.
