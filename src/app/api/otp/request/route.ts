import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { generateNumericOtp, hmacHashOtp, randomSalt } from '@/lib/crypto';

const bodySchema = z.object({
  userId: z.string().min(1),
  channel: z.enum(['sms', 'email']),
  destination: z.string().min(3),
  deviceId: z.string().optional(),
  sessionId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  const json = await req.json();
  const parse = bodySchema.safeParse(json);
  if (!parse.success) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }
  const { userId, channel, destination, deviceId, sessionId } = parse.data;

  // Ensure a user exists for demo convenience
  // In production, require an authenticated session and never create here
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, phone: channel === 'sms' ? destination : null, email: channel === 'email' ? destination : null },
  });

  const pepper = process.env.OTP_PEPPER || 'dev_pepper';
  const otp = generateNumericOtp(6);
  const salt = randomSalt(16);
  const codeHash = hmacHashOtp(otp, salt, pepper);

  // create challenge with TTL and caps (basic; production would add rate limits)
  const expiresAt = new Date(Date.now() + 1000 * 60 * 3);
  await prisma.otpChallenge.create({
    data: {
      userId,
      channel,
      destination,
      codeHash,
      codeSalt: salt,
      expiresAt,
      createdIp: ip,
      deviceId,
      sessionId,
    },
  });

  // Simulate async send via console in dev. In prod, push to SMS/Email queue.
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.log(`[DEV-OTP] Send ${otp} to ${channel}:${destination}`);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

