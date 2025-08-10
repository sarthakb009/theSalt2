"use client";
import { Box, Button, Card, CardBody, FormControl, FormLabel, Heading, Input, Stack, Text, useToast } from '@chakra-ui/react';
import { useState } from 'react';

export default function EventsPage() {
  const [email, setEmail] = useState('alice@example.com');
  const [eventId, setEventId] = useState<string | null>(null);
  const toast = useToast();

  async function register() {
    const res = await fetch('/api/events/register', { method: 'POST', body: JSON.stringify({ email }) });
    const data = await res.json();
    if (data.ok) {
      setEventId(data.eventId);
      toast({ title: 'User registered & event enqueued', status: 'success' });
    }
  }

  return (
    <Box px={{ base: 4, md: 8 }} py={{ base: 8, md: 14 }} maxW="3xl" mx="auto">
      <Stack spacing={6}>
        <Heading>RabbitMQ Fanout Demo</Heading>
        <Card>
          <CardBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Email</FormLabel>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} />
              </FormControl>
              <Button colorScheme="orange" onClick={register}>Register & publish</Button>
              <Text color="gray.500">Relay worker publishes to topic exchange; three consumers process independently.</Text>
              {eventId && <Box fontFamily="mono" fontSize="sm">eventId: {eventId}</Box>}
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Box>
  );
}

