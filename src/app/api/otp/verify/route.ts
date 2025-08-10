import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { constantTimeEqual, hmacHashOtp } from '@/lib/crypto';

const bodySchema = z.object({
  userId: z.string().min(1),
  channel: z.enum(['sms', 'email']),
  code: z.string().regex(/^\d{6}$/),
  deviceId: z.string().optional(),
  sessionId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parse = bodySchema.safeParse(json);
  if (!parse.success) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
  const { userId, channel, code, deviceId, sessionId } = parse.data;

  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      userId,
      channel,
      verifiedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  // generic response to avoid enumeration and signal leakage
  if (!challenge) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  // bind to same session/device if present
  if ((challenge.sessionId && sessionId && challenge.sessionId !== sessionId) ||
      (challenge.deviceId && deviceId && challenge.deviceId !== deviceId)) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  // enforce attempt cap
  if (challenge.attempts >= challenge.maxAttempts) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const pepper = process.env.OTP_PEPPER || 'dev_pepper';
  const recomputed = hmacHashOtp(code, challenge.codeSalt, pepper);
  const match = constantTimeEqual(recomputed, challenge.codeHash);

  if (!match) {
    const nextAttempts = challenge.attempts + 1;
    const lockData = nextAttempts >= challenge.maxAttempts ? { expiresAt: new Date(0) } : {};
    await prisma.otpChallenge.update({ where: { id: challenge.id }, data: { attempts: nextAttempts, ...lockData } });
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.otpChallenge.update({
      where: { id: challenge.id },
      data: { verifiedAt: new Date() },
    });
    if (channel === 'sms') {
      await tx.user.update({ where: { id: userId }, data: { phoneVerifiedAt: new Date() } });
    } else {
      await tx.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
    }
    await tx.otpChallenge.updateMany({
      where: { userId, channel, verifiedAt: null, id: { not: challenge.id } },
      data: { expiresAt: new Date(0) },
    });
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}

