import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr' },
  }),
  initReactI18next: {
    type: '3rdParty',
    init: vi.fn(),
  },
}));

// Mock motion/react
const { motionMock } = vi.hoisted(() => {
  const mock = new Proxy({}, {
    get: (_, prop: string) => {
      return ({ children, ...props }: any) => {
        return React.createElement(prop, props, children);
      };
    }
  });
  return { motionMock: mock };
});

vi.mock('motion/react', () => ({
  default: { motion: motionMock },
  motion: motionMock,
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock DataContext
vi.mock('../context/DataContext', () => ({
  useData: () => ({
    lessons: [],
    transactions: [],
  }),
}));

// Mock AuthContext
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    member: null,
  }),
}));

// Mock queries
vi.mock('../hooks/queries', () => ({
  useHorsesList: () => [],
}));

// Mock window.HTMLElement.prototype.scrollIntoView
window.HTMLElement.prototype.scrollIntoView = vi.fn();

import AIAssistant from './AIAssistant';

describe('AIAssistant Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should render floating toggle button', () => {
    render(<AIAssistant />);
    const toggleBtn = screen.getByLabelText('Ouvrir le Guide Équestre Intelligent');
    expect(toggleBtn).toBeInTheDocument();
  });

  it('should open chat window when floating toggle button is clicked', async () => {
    render(<AIAssistant />);
    const toggleBtn = screen.getByLabelText('Ouvrir le Guide Équestre Intelligent');
    fireEvent.click(toggleBtn);

    expect(screen.getByText('Bienvenue au Centre Équestre de Safi')).toBeInTheDocument();
    expect(screen.getByText('Questions fréquentes')).toBeInTheDocument();
  });

  it('should display suggestion chips and allow clicking them', async () => {
    render(<AIAssistant />);
    const toggleBtn = screen.getByLabelText('Ouvrir le Guide Équestre Intelligent');
    fireEvent.click(toggleBtn);

    const tarifChip = screen.getByText('💰 Tarifs 2026');
    expect(tarifChip).toBeInTheDocument();

    fireEvent.click(tarifChip);

    await waitFor(() => {
      expect(screen.getByText('Quels sont vos tarifs pour les cours et les abonnements ?')).toBeInTheDocument();
    });
  });

  it('should toggle configuration panel when clicking config link', async () => {
    render(<AIAssistant />);
    const toggleBtn = screen.getByLabelText('Ouvrir le Guide Équestre Intelligent');
    fireEvent.click(toggleBtn);

    const configBtn = screen.getByText('Configurer la clé Google');
    fireEvent.click(configBtn);

    expect(screen.getByText('Clé API Google Gemini')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Collez votre clé Google Gemini ici...')).toBeInTheDocument();
    expect(screen.getByText('Tester & Activer')).toBeInTheDocument();
  });
});
