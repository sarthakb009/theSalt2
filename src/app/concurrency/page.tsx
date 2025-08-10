"use client";
import { Box, Button, Card, CardBody, FormControl, FormLabel, Heading, HStack, Input, NumberInput, NumberInputField, Stack, Text, useToast } from '@chakra-ui/react';
import { useState } from 'react';

export default function ConcurrencyPage() {
  const [id, setId] = useState('hot-1');
  const [delta, setDelta] = useState(1);
  const [result, setResult] = useState<any>(null);
  const toast = useToast();

  async function updateOnce() {
    const res = await fetch('/api/concurrency/update', { method: 'POST', body: JSON.stringify({ id, delta }) });
    const data = await res.json();
    setResult(data);
    toast({ title: data.ok ? 'Updated' : 'Conflict', status: data.ok ? 'success' : 'warning' });
  }

  async function blast() {
    const promises = Array.from({ length: 50 }, () => fetch('/api/concurrency/update', { method: 'POST', body: JSON.stringify({ id, delta: 1 }) }));
    await Promise.all(promises);
    await updateOnce();
  }

  return (
    <Box px={{ base: 4, md: 8 }} py={{ base: 8, md: 14 }} maxW="3xl" mx="auto">
      <Stack spacing={6}>
        <Heading>Optimistic Concurrency Demo</Heading>
        <Card>
          <CardBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Item ID</FormLabel>
                <Input value={id} onChange={(e) => setId(e.target.value)} />
              </FormControl>
              <FormControl>
                <FormLabel>Delta</FormLabel>
                <NumberInput value={delta} onChange={(_, v) => setDelta(Number.isFinite(v) ? v : 0)}>
                  <NumberInputField />
                </NumberInput>
              </FormControl>
              <HStack>
                <Button colorScheme="purple" onClick={updateOnce}>Update</Button>
                <Button variant="outline" onClick={blast}>Fire 50 concurrent</Button>
              </HStack>
              <Text color="gray.500">Uses versioned update to avoid lost updates under contention.</Text>
              <Box fontFamily="mono" fontSize="sm" bg="gray.50" p={3} borderRadius="md" color="gray.800" overflowX="auto">
                {JSON.stringify(result, null, 2)}
              </Box>
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </Box>
  );
}

