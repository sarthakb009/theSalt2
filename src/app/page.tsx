"use client";
import { 
  Box, 
  Heading, 
  Text, 
  Container,
  Icon,
  VStack,
  Flex,
  SimpleGrid
} from '@chakra-ui/react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import type { Route } from 'next';
import { useRef, useState, useEffect } from 'react';
import { 
  LockIcon, 
  TimeIcon, 
  RepeatIcon,
  ChevronRightIcon
} from '@chakra-ui/icons';

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

// Floating particles component
const FloatingParticles = () => {
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
      
      const handleResize = () => {
        setDimensions({ width: window.innerWidth, height: window.innerHeight });
      };
      
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  return (
    <Box position="absolute" top={0} left={0} right={0} bottom={0} overflow="hidden" zIndex={0}>
      {[...Array(50)].map((_, i) => (
        <MotionBox
          key={i}
          position="absolute"
          width="2px"
          height="2px"
          bg="cyan.400"
          borderRadius="full"
          initial={{
            x: Math.random() * dimensions.width,
            y: Math.random() * dimensions.height,
            opacity: 0,
          }}
          animate={{
            y: [null, -100],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "linear",
          }}
        />
      ))}
    </Box>
  );
};

// Feature card component
interface FeatureCardProps {
  title: string;
  description: string;
  icon: any;
  href: Route;
  color: string;
  delay: number;
}

const FeatureCard = ({ title, description, icon, href, color, delay }: FeatureCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <MotionBox
      ref={ref}
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      whileHover={{ y: -8, scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Box
        as={Link}
        href={href}
        display="block"
        p={8}
        bg="rgba(255, 255, 255, 0.03)"
        backdropFilter="blur(20px)"
        border="1px solid"
        borderColor="whiteAlpha.200"
        borderRadius="2xl"
        position="relative"
        overflow="hidden"
        cursor="pointer"
        _hover={{ textDecoration: 'none' }}
        transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      >
        {/* Gradient overlay */}
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bgGradient={`linear(45deg, ${color}.500, ${color}.700)`}
          opacity={isHovered ? 0.1 : 0}
          transition="opacity 0.3s ease"
        />
        
        {/* Animated border */}
        <MotionBox
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          border="2px solid"
          borderColor={`${color}.500`}
          borderRadius="2xl"
          opacity={isHovered ? 1 : 0}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        />

        <VStack spacing={6} align="start" position="relative" zIndex={1}>
          <Flex
            width="60px"
            height="60px"
            bg={`linear-gradient(135deg, var(--chakra-colors-${color}-400), var(--chakra-colors-${color}-600))`}
            borderRadius="xl"
            align="center"
            justify="center"
            boxShadow={`0 10px 30px -10px var(--chakra-colors-${color}-500)`}
          >
            <Icon as={icon} boxSize={8} color="white" />
          </Flex>
          
          <VStack spacing={3} align="start">
            <Heading size="lg" color="white" fontWeight="600">
              {title}
            </Heading>
            <Text color="whiteAlpha.700" fontSize="md" lineHeight="1.6">
              {description}
            </Text>
          </VStack>
          
          <Flex align="center" color={`${color}.400`} fontWeight="500">
            <Text mr={2}>Explore</Text>
            <MotionBox
              animate={isHovered ? { x: 5 } : { x: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRightIcon />
            </MotionBox>
          </Flex>
        </VStack>
      </Box>
    </MotionBox>
  );
};

export default function Home() {
  const features = [
    {
      title: "OTP Verification",
      description: "Secure one-time password system with rate limiting, brute force protection, and enterprise-grade security measures.",
      icon: LockIcon,
      href: '/otp' as Route,
      color: "teal",
      delay: 0.1,
    },
    {
      title: "Concurrency Demo",
      description: "High-performance concurrent operations with optimistic locking, deadlock prevention, and real-time monitoring.",
      icon: RepeatIcon,
      href: '/concurrency' as Route,
      color: "purple",
      delay: 0.2,
    },
    {
      title: "Events & RabbitMQ",
      description: "Event-driven architecture with message queuing, fanout patterns, and distributed system communication.",
      icon: TimeIcon,
      href: '/events' as Route,
      color: "orange",
      delay: 0.3,
    },
  ];

  return (
    <Box
      minH="100vh"
      position="relative"
      bgGradient="linear(to-br, gray.900, black, gray.900)"
      color="white"
      overflow="hidden"
    >
      {/* Background effects */}
      <FloatingParticles />
      
      {/* Main gradient overlay */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        bgGradient="radial(circle at 20% 80%, cyan.900, transparent), radial(circle at 80% 20%, purple.900, transparent), radial(circle at 40% 40%, blue.900, transparent)"
        opacity={0.3}
        zIndex={1}
      />

      <Container maxW="7xl" px={4} py={20} position="relative" zIndex={2}>
        {/* Features Grid */}
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8}>
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}

