import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MediaUploader } from './MediaUploader';

// Mock translation
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => options?.defaultValue || key,
  }),
}));

// Mock uploadAsset
vi.mock('../../services/storageService', () => ({
  uploadAsset: vi.fn(),
}));

// Mock compressImage while retaining actual validation functions
vi.mock('../../lib/imageUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/imageUtils')>();
  return {
    ...actual,
    compressImage: vi.fn().mockResolvedValue('data:image/jpeg;base64,mockCompressedImageData'),
  };
});

describe('MediaUploader Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders upload and URL tabs when no initial media is provided', () => {
    render(<MediaUploader onMediaChange={vi.fn()} />);

    expect(screen.getByText(/Téléverser un fichier/i)).toBeInTheDocument();
    expect(screen.getByText(/Lien direct \(URL\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cliquez ou glissez une photo ou vidéo/i)).toBeInTheDocument();
  });

  it('allows switching to direct URL input tab and applying an image URL', async () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} />);

    // Switch to URL tab
    const urlTabButton = screen.getByText(/Lien direct \(URL\)/i);
    fireEvent.click(urlTabButton);

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'https://images.unsplash.com/photo-horse.jpg' } });

    const applyButton = screen.getByRole('button', { name: /Appliquer/i });
    fireEvent.click(applyButton);

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: 'image',
      url: 'https://images.unsplash.com/photo-horse.jpg',
    });

    // Preview should now be shown
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://images.unsplash.com/photo-horse.jpg');
    expect(screen.getByText(/^Image$/i)).toBeInTheDocument();
  });

  it('auto-detects video URLs (e.g. .mp4) and renders video player', async () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} />);

    // Switch to URL tab
    fireEvent.click(screen.getByText(/Lien direct \(URL\)/i));

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'https://example.com/gallop.mp4' } });

    const applyButton = screen.getByRole('button', { name: /Appliquer/i });
    fireEvent.click(applyButton);

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: 'video',
      url: 'https://example.com/gallop.mp4',
    });

    // Video preview should be rendered
    expect(screen.getByText(/Vidéo/i)).toBeInTheDocument();
    const video = document.querySelector('video');
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('src', 'https://example.com/gallop.mp4');
  });

  it('applies quick sample shortcuts for image and video', () => {
    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} />);

    fireEvent.click(screen.getByText(/Lien direct \(URL\)/i));

    // Click sample photo
    fireEvent.click(screen.getByText(/Photo Pur-Sang/i));
    expect(handleMediaChange).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'image',
        url: expect.stringContaining('unsplash.com'),
      })
    );
  });

  it('removes media when clicking Supprimer button', () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader
        initialMedia={{ type: 'image', url: 'https://example.com/horse.jpg' }}
        onMediaChange={handleMediaChange}
      />
    );

    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/horse.jpg');

    const deleteButton = screen.getByRole('button', { name: /Supprimer/i });
    fireEvent.click(deleteButton);

    expect(handleMediaChange).toHaveBeenCalledWith({ type: null, url: null });
    // Should revert to upload tab
    expect(screen.getByText(/Téléverser un fichier/i)).toBeInTheDocument();
  });

  it('clicking Remplacer does not delete media and triggers file replacement', () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader
        initialMedia={{ type: 'image', url: 'https://example.com/horse.jpg' }}
        onMediaChange={handleMediaChange}
      />
    );

    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/horse.jpg');

    const replaceButton = screen.getByRole('button', { name: /Remplacer/i });
    const hiddenFileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = vi.spyOn(hiddenFileInput, 'click');

    fireEvent.click(replaceButton);

    // Should NOT have cleared media
    expect(handleMediaChange).not.toHaveBeenCalledWith({ type: null, url: null });
    // Should have triggered file input click
    expect(clickSpy).toHaveBeenCalled();
  });

  it('allows replacing media URL via inline URL editor drawer', () => {
    const handleMediaChange = vi.fn();
    render(
      <MediaUploader
        initialMedia={{ type: 'image', url: 'https://example.com/horse.jpg' }}
        onMediaChange={handleMediaChange}
      />
    );

    const urlButton = screen.getByRole('button', { name: /URL/i });
    fireEvent.click(urlButton);

    const input = screen.getByPlaceholderText(/https:\/\/example.com\/nouvelle-image.jpg/i);
    fireEvent.change(input, { target: { value: 'https://example.com/new-horse.jpg' } });

    const applyButton = screen.getByRole('button', { name: /Appliquer/i });
    fireEvent.click(applyButton);

    expect(handleMediaChange).toHaveBeenCalledWith({
      type: 'image',
      url: 'https://example.com/new-horse.jpg',
    });
  });

  it('toggles preview surface adaptation between cover and contain', () => {
    render(
      <MediaUploader
        initialMedia={{ type: 'image', url: 'https://example.com/horse.jpg' }}
        onMediaChange={vi.fn()}
      />
    );

    const toggleButton = screen.getByRole('button', { name: /Surface : Remplir \(cover\)/i });
    expect(toggleButton).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img.className).toContain('object-cover');

    // Toggle to contain mode
    fireEvent.click(toggleButton);
    expect(screen.getByRole('button', { name: /Surface : Entier \(contain\)/i })).toBeInTheDocument();
    expect(img.className).toContain('object-contain');

    // Toggle back to cover mode
    fireEvent.click(screen.getByRole('button', { name: /Surface : Entier \(contain\)/i }));
    expect(screen.getByRole('button', { name: /Surface : Remplir \(cover\)/i })).toBeInTheDocument();
    expect(img.className).toContain('object-cover');
  });

  it('handles drag and drop of an image file on the upload dropzone', async () => {
    const { uploadAsset } = await import('../../services/storageService');
    (uploadAsset as any).mockResolvedValueOnce({ url: 'https://cloudinary.com/dropped.jpg' });

    const handleMediaChange = vi.fn();
    render(<MediaUploader onMediaChange={handleMediaChange} />);

    const dropzone = screen.getByText(/Cliquez ou glissez une photo ou vidéo/i).closest('label');
    expect(dropzone).not.toBeNull();

    const file = new File(['fake-image-content'], 'dropped.jpg', { type: 'image/jpeg' });

    // Drag over gives visual feedback
    fireEvent.dragOver(dropzone!);
    expect(screen.getByText(/Relâchez pour déposer vos fichiers/i)).toBeInTheDocument();

    // Drop file
    fireEvent.drop(dropzone!, {
      dataTransfer: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(handleMediaChange).toHaveBeenCalledWith({
        type: 'image',
        url: 'https://cloudinary.com/dropped.jpg',
      });
    });
  });

  it('supports dragging and dropping over an existing preview to replace the media', async () => {
    const { uploadAsset } = await import('../../services/storageService');
    (uploadAsset as any).mockResolvedValueOnce({ url: 'https://cloudinary.com/replaced-via-drop.jpg' });

    const handleMediaChange = vi.fn();
    render(
      <MediaUploader
        initialMedia={{ type: 'image', url: 'https://example.com/initial.jpg' }}
        onMediaChange={handleMediaChange}
      />
    );

    const previewContainer = screen.getByRole('img').closest('.group');
    expect(previewContainer).not.toBeNull();

    // Drag over preview
    fireEvent.dragOver(previewContainer!);
    expect(screen.getByText(/Déposez votre nouvelle photo ici/i)).toBeInTheDocument();

    const newFile = new File(['replacement'], 'replacement.jpg', { type: 'image/jpeg' });
    fireEvent.drop(previewContainer!, {
      dataTransfer: {
        files: [newFile],
      },
    });

    await waitFor(() => {
      expect(handleMediaChange).toHaveBeenCalledWith({
        type: 'image',
        url: 'https://cloudinary.com/replaced-via-drop.jpg',
      });
    });
  });

  it('supports multiple file drop and calls onMultipleMediaChange', async () => {
    const { uploadAsset } = await import('../../services/storageService');
    (uploadAsset as any)
      .mockResolvedValueOnce({ url: 'https://cloudinary.com/file1.jpg' })
      .mockResolvedValueOnce({ url: 'https://cloudinary.com/file2.jpg' });

    const handleMultipleMediaChange = vi.fn();
    render(
      <MediaUploader
        onMediaChange={vi.fn()}
        onMultipleMediaChange={handleMultipleMediaChange}
        multiple={true}
        resetOnSuccess={true}
      />
    );

    const dropzone = screen.getByText(/sélection multiple/i).closest('label');
    expect(dropzone).not.toBeNull();

    const file1 = new File(['f1'], 'f1.jpg', { type: 'image/jpeg' });
    const file2 = new File(['f2'], 'f2.jpg', { type: 'image/jpeg' });

    fireEvent.drop(dropzone!, {
      dataTransfer: {
        files: [file1, file2],
      },
    });

    await waitFor(() => {
      expect(handleMultipleMediaChange).toHaveBeenCalledWith([
        { type: 'image', url: 'https://cloudinary.com/file1.jpg' },
        { type: 'image', url: 'https://cloudinary.com/file2.jpg' },
      ]);
    });

    // Because resetOnSuccess is true, the dropzone remains open!
    expect(screen.getByText(/sélection multiple/i)).toBeInTheDocument();
  });

  describe('Client UX Validation & Format Policies (Requirement 3 & 5)', () => {
    it('rejects image files exceeding 10MB limit and displays error banner', async () => {
      const handleMediaChange = vi.fn();
      render(<MediaUploader onMediaChange={handleMediaChange} accept="image" />);

      // Create fake 11MB file
      const largeFile = new File([new Uint8Array(11 * 1024 * 1024)], 'giant.jpg', { type: 'image/jpeg' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      fireEvent.change(input, { target: { files: [largeFile] } });

      await waitFor(() => {
        expect(screen.getByText(/trop volumineuse/i)).toBeInTheDocument();
      });
      expect(handleMediaChange).not.toHaveBeenCalled();
    });

    it('rejects video files exceeding 50MB limit and displays error banner', async () => {
      const handleMediaChange = vi.fn();
      render(<MediaUploader onMediaChange={handleMediaChange} accept="video" />);

      // Create fake 51MB file
      const largeVideo = new File([new Uint8Array(51 * 1024 * 1024)], 'huge.mp4', { type: 'video/mp4' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      fireEvent.change(input, { target: { files: [largeVideo] } });

      await waitFor(() => {
        expect(screen.getByText(/trop volumineuse/i)).toBeInTheDocument();
      });
      expect(handleMediaChange).not.toHaveBeenCalled();
    });

    it('rejects unsupported file formats based on accept prop', async () => {
      const handleMediaChange = vi.fn();
      render(<MediaUploader onMediaChange={handleMediaChange} accept="image" />);

      const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      fireEvent.change(input, { target: { files: [textFile] } });

      await waitFor(() => {
        expect(screen.getByText(/non supporté/i)).toBeInTheDocument();
      });
      expect(handleMediaChange).not.toHaveBeenCalled();
    });

    it('rejects invalid URL protocols (e.g. ftp:// or arbitrary strings)', async () => {
      const handleMediaChange = vi.fn();
      render(<MediaUploader onMediaChange={handleMediaChange} />);

      fireEvent.click(screen.getByText(/Lien direct \(URL\)/i));
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'ftp://insecure-site.com/photo.jpg' } });
      fireEvent.click(screen.getByRole('button', { name: /Appliquer/i }));

      expect(screen.getByText(/doit commencer par http:\/\/ ou https:\/\//i)).toBeInTheDocument();
      expect(handleMediaChange).not.toHaveBeenCalled();
    });

    it('resets error message on successful removal or closing error banner', async () => {
      const handleMediaChange = vi.fn();
      render(<MediaUploader onMediaChange={handleMediaChange} />);

      // Trigger URL error
      fireEvent.click(screen.getByText(/Lien direct \(URL\)/i));
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'not-a-url' } });
      fireEvent.click(screen.getByRole('button', { name: /Appliquer/i }));

      expect(screen.getByText(/doit commencer par http:\/\/ ou https:\/\//i)).toBeInTheDocument();

      // Close error banner
      const closeBtn = screen.getByRole('button', { name: '' });
      fireEvent.click(closeBtn);

      expect(screen.queryByText(/doit commencer par http:\/\/ ou https:\/\//i)).not.toBeInTheDocument();
    });
  });
});

