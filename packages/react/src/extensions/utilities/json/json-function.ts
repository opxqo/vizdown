import { defineFunction } from '@openuidev/lang-core';
import { getVizdownExtension, JSON_LIMIT, toJsonText } from '@vizdown/spec';
import { z } from 'zod';

export { JSON_LIMIT, toJsonText };

export const JsonFunction = defineFunction({
  name: 'Json',
  description: getVizdownExtension('@Json')!.description,
  // The argument list is closed; keys inside `value` are the program's own.
  params: z.strictObject({ value: z.any() }),
  returns: z.string(),
  fn: ({ value }) => toJsonText(value),
});
