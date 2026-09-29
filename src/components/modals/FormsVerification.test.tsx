import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';
import fs from 'fs';
import path from 'path';

import { HorseForm } from './HorseForm';
import { LessonForm } from './LessonForm';
import { StockForm } from './StockForm';
import { MemberIdentitySection } from './memberForm/MemberIdentitySection';
import { MemberEquestrianSection } from './memberForm/MemberEquestrianSection';
import { MemberHorseOwnership } from './memberForm/MemberHorseOwnership';
import { TransactionHeader } from './transactionForm/TransactionHeader';
import { TransactionTierSection } from './transactionForm/TransactionTierSection';
import { TransactionDatesPayment } from './transactionForm/TransactionDatesPayment';
import { TransactionCategoryField } from './transactionForm/TransactionCategoryField';
import { GalopLevelForm } from '../admin/galops/GalopLevelForm';
import { RoleFormModal } from '../admin/roles/RoleFormModal';
import { NotificationProvider } from '../../context/NotificationContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const frCommon = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/common.json'), 'utf8'));
const frHorses = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/horses.json'), 'utf8'));
const frPlanning = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/planning.json'), 'utf8'));
const frStocks = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/stocks.json'), 'utf8'));
const frMembers = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/members.json'), 'utf8'));
const frFinances = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/finances.json'), 'utf8'));
const frAdmin = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../public/locales/fr/admin.json'), 'utf8'));

const testI18n = createInstance();
testI18n.use(initReactI18next).init({
  lng: 'fr',
  fallbackLng: 'fr',
  resources: {
    fr: {
      common: frCommon,
      horses: frHorses,
      planning: frPlanning,
      stocks: frStocks,
      members: frMembers,
      finances: frFinances,
      admin: frAdmin,
    }
  },
  defaultNS: 'common',
  fallbackNS: ['horses', 'planning', 'stocks', 'members', 'finances', 'admin'],
  interpolation: { escapeValue: false },
  react: { useSuspense: false }
});

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <I18nextProvider i18n={testI18n}>
          {children}
        </I18nextProvider>
      </NotificationProvider>
    </QueryClientProvider>
  );
};

const HorseFormWrapper: React.FC = () => {
  const methods = useForm({
    defaultValues: {
      name: '',
      breed: '',
      sex: 'M',
      birthDate: '',
      coatColor: '',
      sire: '',
      dam: '',
      microchip: '',
      passportNumber: '',
      status: 'Active',
      ownerType: 'CES',
      healthStatus: 'healthy',
      portraitUrl: '',
    }
  });

  return (
    <TestWrapper>
      <FormProvider {...methods}>
        <HorseForm
          fileInputRef={{ current: null }}
          handleFileChange={() => {}}
        />
      </FormProvider>
    </TestWrapper>
  );
};

describe('Forms Complete French Translation & Placeholder Verification', () => {
  it('HorseForm renders in clean French with zero raw keys or truncated text', () => {
    render(<HorseFormWrapper />);

    // Section title
    expect(screen.getByText("Identité & Informations Générales")).toBeInTheDocument();
    expect(screen.queryByText(/MODALS\.IDENTITYTITLE/i)).not.toBeInTheDocument();

    // Photo upload helper and labels
    expect(screen.getByText("Portrait de l'Équidé")).toBeInTheDocument();
    expect(screen.getByText("Cliquez ou déposez")).toBeInTheDocument();
    expect(screen.getByText("Format photo accepté")).toBeInTheDocument();

    // Placeholders
    const sireInput = screen.getByPlaceholderText("Nom du père...");
    expect(sireInput).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/modals\.sirePlaceholder/i)).not.toBeInTheDocument();

    const damInput = screen.getByPlaceholderText("Nom de la mère...");
    expect(damInput).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/modals\.damPlaceholder/i)).not.toBeInTheDocument();

    // Status dropdown options
    expect(screen.getByText("Actif / En activité")).toBeInTheDocument();
    expect(screen.getByText("Au repos")).toBeInTheDocument();
    expect(screen.getByText("En soins / Blessé")).toBeInTheDocument();
    expect(screen.getByText("Retraité")).toBeInTheDocument();
    expect(screen.queryByText(/modals\.statusActive/i)).not.toBeInTheDocument();

    // Breed / Race label
    expect(screen.getByText("Race / Origine")).toBeInTheDocument();
    expect(screen.queryByText(/^Breed$/i)).not.toBeInTheDocument();
  });

  it('LessonForm renders in clean French with zero raw keys', () => {
    const mockFormData = {
      title: '',
      type: 'lesson',
      date: '2026-09-29',
      time: '10:00',
      duration: 60,
      instructorUid: '',
      capacity: 8,
      minLevel: 0
    };

    render(
      <TestWrapper>
        <LessonForm
          formData={mockFormData}
          setFormData={() => {}}
          instructors={[{ uid: 'inst1', displayName: 'Ahmed Alami' }]}
        />
      </TestWrapper>
    );

    // Verify all labels are in French
    expect(screen.getByText("Intitulé de la séance")).toBeInTheDocument();
    expect(screen.getByText("Type de séance")).toBeInTheDocument();
    expect(screen.getByText("Date prévue")).toBeInTheDocument();
    expect(screen.getByText("Heure de début")).toBeInTheDocument();
    expect(screen.getByText("Durée (minutes)")).toBeInTheDocument();
    expect(screen.getByText("Moniteur en charge")).toBeInTheDocument();
    expect(screen.getByText("Capacité maximale")).toBeInTheDocument();
    expect(screen.getByText("Niveau requis (Galop)")).toBeInTheDocument();

    // Verify select options
    expect(screen.getByText("Séance Club / Collective")).toBeInTheDocument();
    expect(screen.getByText("Cours Particulier")).toBeInTheDocument();
    expect(screen.getByText("Événement / Compétition")).toBeInTheDocument();
    expect(screen.getByText("Stage")).toBeInTheDocument();
    expect(screen.getByText("Tous niveaux (Débutant inclus)")).toBeInTheDocument();

    // Verify placeholders
    expect(screen.getByPlaceholderText("Ex : Cours Dressage - Débutant")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("60")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("8")).toBeInTheDocument();

    // NO raw PLANNING.MODALS.* keys
    expect(screen.queryByText(/planning\.modals/i)).not.toBeInTheDocument();
  });

  it('StockForm renders in clean French with zero raw keys and realistic placeholders', () => {
    const mockStock = {
      name: '',
      family: 'alimentation',
      type: 'consumable',
      assignmentType: 'general',
      location: '',
      supplier: '',
      quantity: 10,
      unit: 'kg',
      threshold: 2,
      condition: 'new',
      notes: ''
    };

    render(
      <TestWrapper>
        <StockForm
          formData={mockStock}
          setFormData={() => {}}
        />
      </TestWrapper>
    );

    // Designation placeholder
    expect(screen.getByPlaceholderText("Ex : Foin de Crau, Granulés 25kg, Selle cuir...")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Nom précis de l’article saisi/i)).not.toBeInTheDocument();

    // Resource nature buttons with subtitles
    expect(screen.getByText("Consommable")).toBeInTheDocument();
    expect(screen.getByText("Rotation rapide")).toBeInTheDocument();
    expect(screen.getByText("Durable")).toBeInTheDocument();
    expect(screen.getByText("Immobilisation / Matériel")).toBeInTheDocument();

    // NO raw STOCKS.STOCKFIELDS.* keys
    expect(screen.queryByText(/stocks\.stockFields/i)).not.toBeInTheDocument();
  });

  it('Member Form sections render in clean French', () => {
    const mockMember = {
      displayName: '',
      phone: '',
      email: '',
      address: '',
      zipCode: '',
      city: '',
      galop: 0,
      discipline: '',
      observations: '',
      ownershipStatus: 'none',
      ownedHorses: []
    };

    render(
      <TestWrapper>
        <MemberIdentitySection
          formData={mockMember}
          onChange={() => {}}
          error={null}
        />
        <MemberEquestrianSection
          formData={mockMember}
          onChange={() => {}}
          galopLevels={[{ id: 'g1', shortLabel: 'G1', order: 1 }]}
          error={null}
        />
        <MemberHorseOwnership
          formData={mockMember}
          onChange={() => {}}
          availableHorses={[]}
          error={null}
        />
      </TestWrapper>
    );

    expect(screen.getByPlaceholderText("Prénom et Nom de l'adhérent")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("+212 ...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("votre@email.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("N° et nom de rue, quartier...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ex: 46000")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ex: Safi")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Notes sur le tempérament, les points de vigilance ou objectifs spécifiques.")).toBeInTheDocument();
  });

  it('Transaction and Galop forms render in clean French', () => {
    const mockTx = {
      type: 'invoice',
      title: '',
      tierType: 'client',
      payment: { mode: 'cash', reference: '' }
    };

    render(
      <TestWrapper>
        <TransactionHeader
          formData={mockTx}
          setFormData={() => {}}
        />
        <TransactionTierSection
          formData={mockTx}
          setFormData={() => {}}
          members={[]}
        />
        <TransactionDatesPayment
          formData={mockTx}
          setFormData={() => {}}
        />
        <TransactionCategoryField
          formData={mockTx}
          onChange={() => {}}
          isExpense={true}
          horses={[]}
        />
        <GalopLevelForm
          isOpen={true}
          onClose={() => {}}
          onSave={() => {}}
          formData={{ label: '', shortLabel: '', description: '', active: true }}
          onChange={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByPlaceholderText("Ex: Pension Février - Voltige")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Rechercher un cavalier ou client...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ex : CHQ-10492, VIR-88392...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ex : Galop 5")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ex: G5")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Décrivez ce niveau...")).toBeInTheDocument();

    // Payment mode & Category translations
    expect(screen.getByText("Carte Bancaire")).toBeInTheDocument();
    expect(screen.queryByText(/^Card$/i)).not.toBeInTheDocument();
    expect(screen.getByText("Alimentation & Fourrage")).toBeInTheDocument();
    expect(screen.queryByText(/Cat Feed/i)).not.toBeInTheDocument();
    expect(screen.getByText("Entretien & Structure")).toBeInTheDocument();
    expect(screen.queryByText(/Cat Structure/i)).not.toBeInTheDocument();
  });
});
