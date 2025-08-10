import amqplib from 'amqplib';
import { prisma } from '../src/lib/prisma';

const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5673/';
const EXCHANGE = 'user.events';

async function main() {
  const conn = await amqplib.connect(RABBIT_URL);
  const ch = await conn.createConfirmChannel();
  await ch.assertExchange(EXCHANGE, 'topic', { durable: true });

  // simple loop relay: publish new outbox events
  // in real life, use NOTIFY/LISTEN or polling with backoff
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const events = await prisma.outboxEvent.findMany({ where: { publishedAt: null }, take: 50 });
    if (events.length === 0) {
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }
    for (const evt of events) {
      const content = Buffer.from(JSON.stringify({ eventId: evt.eventId, type: evt.eventType, payload: JSON.parse(evt.payload) }));
      await new Promise<void>((resolve, reject) => {
        ch.publish(EXCHANGE, evt.routingKey, content, { persistent: true }, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      await prisma.outboxEvent.update({ where: { id: evt.id }, data: { publishedAt: new Date() } });
    }
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('Relay worker failed', e);
  process.exit(1);
});

