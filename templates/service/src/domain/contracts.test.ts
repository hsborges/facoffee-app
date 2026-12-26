import { readFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import addFormats from 'ajv-formats';
import { expect, it } from 'vitest';
import { register } from './example.js';

const read = (file: string) =>
  JSON.parse(
    readFileSync(new URL(`../../../../contracts/events/${file}`, import.meta.url), 'utf8'),
  );
const ajv = new Ajv({ strict: false });
addFormats.default(ajv);

// The sample event has no schema in contracts/events/, so this checks only the envelope. In a
// service, compile the schema of each event instead, after `ajv.addSchema` with the envelope it
// refers to (see services/participacao/src/domain/contratos.test.ts).
it('the event follows the contract', () => {
  const result = register(
    { name: 'Coffee' },
    {
      id: '11111111-1111-4111-8111-111111111111',
      eventId: '22222222-2222-4222-8222-222222222222',
      now: new Date('2026-11-01T03:00:00Z'),
    },
  );
  if (!result.ok) throw new Error(result.error);
  const validate = ajv.compile(read('envelope.v1.json'));
  expect(validate(result.value.event), ajv.errorsText(validate.errors)).toBe(true);
});
