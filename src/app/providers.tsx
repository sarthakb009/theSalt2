"use client";
import { ChakraProvider, extendTheme, ThemeConfig, GlobalStyle } from '@chakra-ui/react';

const config: ThemeConfig = {
  initialColorMode: 'dark',
  useSystemColorMode: false,
};

const theme = extendTheme({
  config,
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
  },
  colors: {
    brand: {
      50: '#e6fffa',
      100: '#b2f5ea',
      200: '#81e6d9',
      300: '#4fd1c7',
      400: '#38b2ac',
      500: '#319795',
      600: '#2c7a7b',
      700: '#285e61',
      800: '#234e52',
      900: '#1d4044',
    },
    cyber: {
      50: '#e6f3ff',
      100: '#cce7ff',
      200: '#99cfff',
      300: '#66b7ff',
      400: '#339fff',
      500: '#0087ff',
      600: '#006fcc',
      700: '#005799',
      800: '#003f66',
      900: '#002733',
    },
  },
  styles: {
    global: {
      'html, body': {
        backgroundColor: 'gray.900',
        color: 'white',
        margin: 0,
        padding: 0,
        minHeight: '100vh',
        fontFamily: 'Inter, system-ui, sans-serif',
        '-webkit-font-smoothing': 'antialiased',
        '-moz-osx-font-smoothing': 'grayscale',
        scrollBehavior: 'smooth',
      },
      '*': {
        boxSizing: 'border-box',
      },
      '*::selection': {
        backgroundColor: 'cyan.400',
        color: 'gray.900',
      },
      // Custom scrollbar
      '::-webkit-scrollbar': {
        width: '8px',
      },
      '::-webkit-scrollbar-track': {
        background: 'rgba(0, 0, 0, 0.1)',
      },
      '::-webkit-scrollbar-thumb': {
        background: 'linear-gradient(to bottom, #00f5ff, #0066ff)',
        borderRadius: '10px',
      },
      '::-webkit-scrollbar-thumb:hover': {
        background: 'linear-gradient(to bottom, #00d4ff, #0055dd)',
      },
    },
  },
  components: {
    Button: {
      defaultProps: {
        variant: 'solid',
      },
      variants: {
        solid: {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          _hover: {
            transform: 'translateY(-2px)',
          },
          _active: {
            transform: 'translateY(0)',
          },
        },
        ghost: {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          _hover: {
            bg: 'whiteAlpha.100',
          },
        },
      },
    },
    Card: {
      baseStyle: {
        container: {
          bg: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(20px)',
          border: '1px solid',
          borderColor: 'whiteAlpha.200',
          borderRadius: '2xl',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
      },
    },
  },
  semanticTokens: {
    colors: {
      'glass-bg': 'rgba(255, 255, 255, 0.03)',
      'glass-border': 'rgba(255, 255, 255, 0.2)',
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChakraProvider theme={theme}>{children}</ChakraProvider>;
}

