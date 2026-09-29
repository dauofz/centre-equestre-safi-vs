import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MediaUploader } from '../components/admin/MediaUploader';
import { sanitizeSectionForFirestore, hasUnfinalizedMedia } from '../services/showcase/sectionMediaNormalizer';

// Mock translation
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => options?.defaultValue || key,
  }),
}));

// Mock uploadAsset to simulate remote upload and failure scenarios
vi.mock('../services/storageService', () => ({
  uploadAsset: vi.fn().mockImplementation(async (file: File) => {
    if (file.name === 'offline_photo.png') {
      throw new Error('NETWORK_OFFLINE_OR_MISSING_CREDENTIALS');
    }
    return { url: `https://res.cloudinary.com/centre-equestre/image/upload/${file.name}` };
  }),
}));

// Mock compressImage to bypass canvas in JSDOM while retaining validation functions
vi.mock('../lib/imageUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/imageUtils')>();
  return {
    ...actual,
    compressImage: vi.fn().mockImplementation(async (file: File | string) => {
      const name = typeof file === 'string' ? 'file' : file.name;
      return `data:image/jpeg;base64,mockLocalDataUrl_${name}`;
    }),
  };
});

describe('Upload Real Flow Validation (Requirement 5 - Re-test dev protocole)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Image réelle
  it('Scenario 1: Image réelle - valid image selection with local fallback generates valid preview and updates state', async () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} accept="image" />);

    const realImage = new File(['fake-jpg-binary-content'], 'pur_sang_arabe.jpg', { type: 'image/jpeg' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, { target: { files: [realImage] } });

    await waitFor(() => {
      expect(handleMediaChange).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'image',
          url: expect.stringMatching(/^(data:image|https?:\/\/)/),
        })
      );
    });

    // Preview rendered
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
  });

  // 2. Vidéo autorisée
  it('Scenario 2: Vidéo autorisée - MP4 video within 50MB is accepted and displayed as video element', async () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} accept="video" />);

    const realVideo = new File(['fake-mp4-stream'], 'galop_entrainement.mp4', { type: 'video/mp4' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, { target: { files: [realVideo] } });

    await waitFor(() => {
      expect(handleMediaChange).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'video',
          url: expect.stringMatching(/^(data:video|https?:\/\/)/),
        })
      );
    });

    // Video tag rendered
    const video = document.querySelector('video');
    expect(video).toBeInTheDocument();
  });

  // 3. URL externe
  it('Scenario 3: URL externe - applies valid external https image URL directly', async () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} />);

    fireEvent.click(screen.getByText(/Lien direct \(URL\)/i));
    const input = screen.getByRole('textbox');
    const externalUrl = 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1200';
    fireEvent.change(input, { target: { value: externalUrl } });

    fireEvent.click(screen.getByRole('button', { name: /Appliquer/i }));

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: 'image',
      url: externalUrl,
    });

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', externalUrl);
  });

  // 4. Erreur simulée / credentials absents & Contrat non-persistance Data URL
  it('Scenario 4: Erreur simulée / credentials absents - seamlessly falls back to reliable local Data URL without throwing, displays warning badge and blocks Firestore persistence', async () => {
    let capturedMedia: any = null;
    const handleMediaChange = vi.fn().mockImplementation((m) => {
      capturedMedia = m;
    });
    render(<MediaUploader onMediaChange={handleMediaChange} accept="image" />);

    const file = new File(['fallback-payload'], 'offline_photo.png', { type: 'image/png' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(handleMediaChange).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'image',
          url: expect.stringContaining('data:image/'),
        })
      );
    });

    // 1. User is not blocked: media preview is rendered
    expect(screen.getByRole('img')).toBeInTheDocument();

    // 2. Explicit warning badge and banner: "Upload non finalisé"
    expect(screen.getByText(/Upload non finalisé/i)).toBeInTheDocument();
    expect(screen.getByText(/Aperçu temporaire uniquement/i)).toBeInTheDocument();

    // 3. Contrat explicite : cette Data URL est bloquée lors de la persistance Firestore
    const sectionToPersist = {
      id: 'hero-draft',
      type: 'hero_fullscreen' as const,
      media: capturedMedia,
    };
    expect(hasUnfinalizedMedia(sectionToPersist)).toBe(true);
    expect(() => sanitizeSectionForFirestore(sectionToPersist)).toThrow(
      /UPLOAD_NON_FINALISE.*Impossible de sauvegarder une Data URL locale/i
    );

    // 4. Après correction / remplacement par URL externe : la sauvegarde Firestore est débloquée
    const cleanExternalSection = {
      id: 'hero-draft',
      type: 'hero_fullscreen' as const,
      media: {
        type: 'image' as const,
        url: 'https://images.unsplash.com/photo-horse.jpg',
      },
    };
    expect(hasUnfinalizedMedia(cleanExternalSection)).toBe(false);
    const sanitized = sanitizeSectionForFirestore(cleanExternalSection);
    expect(sanitized.media?.url).toBe('https://images.unsplash.com/photo-horse.jpg');
  });

  // 5. Annulation
  it('Scenario 5: Annulation - cancelling URL edit drawer preserves existing media', async () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader 
        initialMedia={{ type: 'image', url: 'https://example.com/initial.jpg' }} 
        onMediaChange={handleMediaChange} 
      />
    );

    // Open URL edit drawer
    fireEvent.click(screen.getByTitle(/Modifier l'adresse URL du média/i));
    expect(screen.getByPlaceholderText(/nouvelle-image\.jpg/i)).toBeInTheDocument();

    // Close / cancel drawer
    const closeBtn = screen.getByTitle(/Fermer/i);
    fireEvent.click(closeBtn);

    // Drawer is closed, original image remains intact
    expect(screen.queryByPlaceholderText(/nouvelle-image\.jpg/i)).not.toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/initial.jpg');
    expect(handleMediaChange).not.toHaveBeenCalled();
  });

  // 6. Remplacement
  it('Scenario 6: Remplacement - replacing existing media updates preview and calls onMediaChange with new media', async () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader 
        initialMedia={{ type: 'image', url: 'https://example.com/old.jpg' }} 
        onMediaChange={handleMediaChange} 
      />
    );

    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/old.jpg');

    // Replace via URL drawer
    fireEvent.click(screen.getByTitle(/Modifier l'adresse URL du média/i));
    const urlInput = screen.getByPlaceholderText(/nouvelle-image\.jpg/i);
    fireEvent.change(urlInput, { target: { value: 'https://example.com/brand-new-replacement.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /^Appliquer$/i }));

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: 'image',
      url: 'https://example.com/brand-new-replacement.jpg',
    });

    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/brand-new-replacement.jpg');
  });

  // 7. Suppression
  it('Scenario 7: Suppression - clicking Supprimer completely resets media and emits nulls', async () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader 
        initialMedia={{ type: 'image', url: 'https://example.com/to-delete.jpg' }} 
        onMediaChange={handleMediaChange} 
      />
    );

    expect(screen.getByRole('img')).toBeInTheDocument();

    const deleteBtn = screen.getByTitle(/Supprimer définitivement ce média/i);
    fireEvent.click(deleteBtn);

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: null,
      url: null,
    });

    // Preview is gone, dropzone returns
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText(/Téléverser un fichier/i)).toBeInTheDocument();
  });
});
