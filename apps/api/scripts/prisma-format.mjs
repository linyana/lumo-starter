import { format } from '@prisma/orm-framework/psl-parser/format';

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);

const source = Buffer.concat(chunks).toString('utf8');
process.stdout.write(format(source, { indent: 2, newline: 'LF' }));
