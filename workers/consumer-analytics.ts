import amqplib from 'amqplib';

const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5673/';
const EXCHANGE = 'user.events';
const QUEUE = 'analytics.user-registration';

async function main() {
  const conn = await amqplib.connect(RABBIT_URL);
  const ch = await conn.createChannel();
  await ch.assertExchange(EXCHANGE, 'topic', { durable: true });
  await ch.assertQueue(QUEUE, { durable: true });
  await ch.bindQueue(QUEUE, EXCHANGE, 'user.registered');
  await ch.prefetch(50);

  ch.consume(QUEUE, (msg) => {
    if (!msg) return;
    const content = JSON.parse(msg.content.toString());
    // eslint-disable-next-line no-console
    console.log('[analytics] track registration', content);
    ch.ack(msg);
  });
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('Analytics consumer failed', e);
  process.exit(1);
});

