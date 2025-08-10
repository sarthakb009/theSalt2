import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { nanoid } from 'nanoid';

const bodySchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parse = bodySchema.safeParse(json);
  if (!parse.success) return NextResponse.json({ ok: false }, { status: 400 });
  const { email } = parse.data;

  // create user and outbox event in one tx (outbox pattern)
  const eventId = nanoid();
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email },
      update: {},
      create: { email },
    });
    await tx.outboxEvent.create({
      data: {
        eventId,
        eventType: 'user.registered',
        routingKey: 'user.registered',
        payload: JSON.stringify({ userId: user.id, email: user.email }),
      },
    });
  });

  return NextResponse.json({ ok: true, eventId }, { status: 200 });
}

