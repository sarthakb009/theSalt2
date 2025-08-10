import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const bodySchema = z.object({
  id: z.string().min(1),
  delta: z.number().int().min(-1000).max(1000).default(1),
});

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parse = bodySchema.safeParse(json);
  if (!parse.success) return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  const { id, delta } = parse.data;

  // Optimistic concurrency: version check update
  for (let attempt = 0; attempt < 5; attempt += 1) {
    let item = await prisma.hotItem.findUnique({ where: { id } });
    if (!item) {
      item = await prisma.hotItem.create({ data: { id, name: id } });
    }

    const updated = await prisma.hotItem.updateMany({
      where: { id, version: item.version },
      data: { count: item.count + delta, version: { increment: 1 } },
    });

    if (updated.count === 1) {
      const current = await prisma.hotItem.findUnique({ where: { id } });
      return NextResponse.json({ ok: true, item: current }, { status: 200 });
    }
    await new Promise((r) => setTimeout(r, 10 * (attempt + 1)));
  }

  return NextResponse.json({ ok: false, error: 'conflict' }, { status: 409 });
}

