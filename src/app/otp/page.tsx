"use client";
import { Box, Button, Card, CardBody, FormControl, FormLabel, Heading, HStack, Input, Radio, RadioGroup, Stack, Text, useToast } from '@chakra-ui/react';
import { useState } from 'react';

export default function OtpPage() {
  const [userId, setUserId] = useState('demo-user-1');
  const [channel, setChannel] = useState<'sms' | 'email'>('sms');
  const [destination, setDestination] = useState('9999999999');
  const [code, setCode] = useState('');
  const toast = useToast();

  async function requestOtp() {
    const res = await fetch('/api/otp/request', { method: 'POST', body: JSON.stringify({ userId, channel, destination }) });
    if (res.ok) toast({ title: 'OTP requested', status: 'success' });
  }

  async function verifyOtp() {
    const res = await fetch('/api/otp/verify', { method: 'POST', body: JSON.stringify({ userId, channel, code }) });
    const data = await res.json();
    toast({ title: data.ok ? 'Verified' : 'Invalid or expired', status: data.ok ? 'success' : 'error' });
  }

  return (
    <Box px={{ base: 4, md: 8 }} py={{ base: 8, md: 14 }} maxW="3xl" mx="auto">
      <Stack spacing={6}>
        <Heading>OTP Verification Demo</Heading>
        <Card>
          <CardBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>User ID</FormLabel>
                <Input value={userId} onChange={(e) => setUserId(e.target.value)} />
              </FormControl>
              <FormControl>
                <FormLabel>Channel</FormLabel>
                <RadioGroup value={channel} onChange={(v) => setChannel(v as any)}>
                  <HStack>
                    <Radio value="sms">SMS</Radio>
                    <Radio value="email">Email</Radio>
                  </HStack>
                </RadioGroup>
              </FormControl>
              <FormControl>
                <FormLabel>Destination</FormLabel>
                <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="phone or email" />
              </FormControl>
              <Button colorScheme="teal" onClick={requestOtp}>Request OTP</Button>
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Enter Code</FormLabel>
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" maxLength={6} />
              </FormControl>
              <Button colorScheme="green" onClick={verifyOtp}>Verify</Button>
              <Text color="gray.500">Dev mode logs OTP to server console.</Text>
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Box>
  );
}

