import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MediaTab } from './MediaTab';
import { ShowcaseSection } from '../../../../types/showcase';

// Mock translation
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, defaultOrOptions?: any) => {
      if (typeof defaultOrOptions === 'string') return defaultOrOptions;
      if (defaultOrOptions?.defaultValue) return defaultOrOptions.defaultValue;
      return key;
    },
  }),
}));

// Mock MediaUploader to simplify subcomponent interaction
vi.mock('../../MediaUploader', () => ({
  MediaUploader: ({ onMediaChange, onMultipleMediaChange, initialMedia, accept, multiple, resetOnSuccess }: any) => (
    <div data-testid="media-uploader" data-accept={accept} data-multiple={multiple ? 'true' : 'false'} data-reset-on-success={resetOnSuccess ? 'true' : 'false'} data-initial-url={initialMedia?.url || ''}>
      <button
        type="button"
        data-testid="mock-upload-image-btn"
        onClick={() => onMediaChange({ type: 'image', url: 'https://example.com/new-photo.jpg' })}
      >
        Simuler Photo
      </button>
      <button
        type="button"
        data-testid="mock-upload-video-btn"
        onClick={() => onMediaChange({ type: 'video', url: 'https://example.com/new-clip.mp4' })}
      >
        Simuler Vidéo
      </button>
      {onMultipleMediaChange && (
        <button
          type="button"
          data-testid="mock-upload-multiple-btn"
          onClick={() => onMultipleMediaChange([
            { type: 'image', url: 'https://example.com/batch1.jpg' },
            { type: 'image', url: 'https://example.com/batch2.jpg' },
          ])}
        >
          Simuler Multiple
        </button>
      )}
    </div>
  ),
}));

describe('MediaTab Component', () => {
  describe('Hero Fullscreen mode', () => {
    it('renders hero mode selector with Image, Video, and Carousel options', () => {
      const editedSection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: { type: 'image', url: 'https://example.com/hero.jpg' } as any,
      };
      const setEditedSection = vi.fn();

      render(
        <MediaTab
          editedSection={editedSection}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      expect(screen.getByText(/Image fixe/i)).toBeInTheDocument();
      expect(screen.getByText(/Vidéo d'arrière-plan/i)).toBeInTheDocument();
      expect(screen.getByText(/Carrousel multi-images/i)).toBeInTheDocument();
    });

    it('switches hero mode to video and updates section state', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: { type: 'image', url: 'https://example.com/hero.jpg' } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      fireEvent.click(screen.getByText(/Vidéo d'arrière-plan/i));

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.type).toBe('video');
    });

    it('manages carousel slides in carousel mode', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg'],
          autoPlay: true,
          autoPlayDelay: 5000,
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      const { rerender } = render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      expect(screen.getByText(/Diapositives du carrousel \(2\)/i)).toBeInTheDocument();

      // Add a slide
      const addSlideBtn = screen.getByTestId('mock-upload-image-btn');
      fireEvent.click(addSlideBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.urls).toContain('https://example.com/new-photo.jpg');

      // Re-render with 3 slides
      rerender(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      // Remove the first slide
      const deleteButtons = screen.getAllByTitle(/Supprimer cette diapositive/i);
      fireEvent.click(deleteButtons[0]);

      expect(state.media?.urls).not.toContain('https://example.com/slide1.jpg');
    });

    it('allows adding multiple slides to carousel at once and resets uploader', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg'],
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const uploader = screen.getByTestId('media-uploader');
      expect(uploader).toHaveAttribute('data-multiple', 'true');
      expect(uploader).toHaveAttribute('data-reset-on-success', 'true');

      const multiBtn = screen.getByTestId('mock-upload-multiple-btn');
      fireEvent.click(multiBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.urls).toContain('https://example.com/batch1.jpg');
      expect(state.media?.urls).toContain('https://example.com/batch2.jpg');
      expect(state.media?.urls?.length).toBe(3);
    });

    it('reorders carousel slides using drag and drop', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg'],
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const slides = screen.getAllByTitle(/Glissez-déposez cette vignette/i);
      expect(slides.length).toBe(2);

      // Drag slide 0 and drop onto slide 1
      fireEvent.dragStart(slides[0], { dataTransfer: { setData: vi.fn(), effectAllowed: 'move' } });
      fireEvent.dragOver(slides[1], { dataTransfer: { dropEffect: 'move' } });
      fireEvent.drop(slides[1]);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.urls?.[0]).toBe('https://example.com/slide2.jpg');
      expect(state.media?.urls?.[1]).toBe('https://example.com/slide1.jpg');
    });

    it('allows configuring fit (smart/contain/cover) and position in carousel mode', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg'],
          fit: 'cover',
          position: 'center',
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const fitSelect = screen.getByLabelText(/Ajustement à la surface Carrousel/i);
      expect(fitSelect).toBeInTheDocument();
      fireEvent.change(fitSelect, { target: { value: 'smart' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.fit).toBe('smart');

      const posSelect = screen.getByLabelText(/Cadrage & Alignement Carrousel/i);
      expect(posSelect).toBeInTheDocument();
      fireEvent.change(posSelect, { target: { value: 'top' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.position).toBe('top');

      // Verify Transition select exists and supports multiple effects
      const transSelect = screen.getByLabelText(/Effet de transition Carrousel/i);
      expect(transSelect).toBeInTheDocument();
      fireEvent.change(transSelect, { target: { value: 'zoom' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.transition).toBe('zoom');

      fireEvent.change(transSelect, { target: { value: 'slide' } });
      expect(state.media?.transition).toBe('slide');

      fireEvent.change(transSelect, { target: { value: 'blur' } });
      expect(state.media?.transition).toBe('blur');

      fireEvent.change(transSelect, { target: { value: 'vertical' } });
      expect(state.media?.transition).toBe('vertical');

      fireEvent.change(transSelect, { target: { value: 'flip' } });
      expect(state.media?.transition).toBe('flip');
    });

    it('renders video previews and badges for video slides in carousel mode', () => {
      const state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg', 'https://example.com/horse-video.mp4'],
        } as any,
      };

      const { container } = render(
        <MediaTab
          editedSection={state}
          setEditedSection={vi.fn()}
          activeLang="fr"
        />
      );

      expect(screen.getByText('Vidéo')).toBeInTheDocument();
      const videoEl = container.querySelector('video');
      expect(videoEl).toBeInTheDocument();
      expect(videoEl?.src).toContain('horse-video.mp4');
      const imgEl = container.querySelector('img');
      expect(imgEl).toBeInTheDocument();
      expect(imgEl?.src).toContain('slide1.jpg');
    });

    it('allows configuring fit and position in hero single image mode', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: 'https://example.com/hero.jpg',
          fit: 'cover',
          position: 'center',
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const fitSelect = screen.getByLabelText(/Ajustement à la surface Hero/i);
      expect(fitSelect).toBeInTheDocument();
      fireEvent.change(fitSelect, { target: { value: 'contain' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.fit).toBe('contain');

      const posSelect = screen.getByLabelText(/Cadrage & Alignement Hero/i);
      expect(posSelect).toBeInTheDocument();
      fireEvent.change(posSelect, { target: { value: 'top' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.position).toBe('top');
    });
  });

  describe('Masonry Gallery mode', () => {
    it('displays gallery items with Photo and Video badges and allows deletion', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'masonry_gallery',
        content: {
          items: [
            { imageUrl: 'https://example.com/photo1.jpg', type: 'image' },
            { imageUrl: 'https://example.com/video1.mp4', type: 'video' },
          ],
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      expect(screen.getByText(/Photos et vidéos de la galerie \(2\)/i)).toBeInTheDocument();
      expect(screen.getByText(/^Photo$/i)).toBeInTheDocument();
      expect(screen.getByText(/^Vidéo$/i)).toBeInTheDocument();

      // Remove an item
      const deleteButtons = screen.getAllByTitle(/Supprimer ce média/i);
      fireEvent.click(deleteButtons[0]);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.content?.items?.length).toBe(1);
    });

    it('adds a new photo or video to masonry gallery items', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'masonry_gallery',
        content: {
          items: [],
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const addMediaBtn = screen.getByTestId('mock-upload-video-btn');
      fireEvent.click(addMediaBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.content?.items?.length).toBe(1);
      expect(state.content?.items?.[0]).toMatchObject({
        imageUrl: 'https://example.com/new-clip.mp4',
        type: 'video',
      });
    });
  });

  describe('Heritage Split / Standard mode', () => {
    it('renders single media uploader and overlay controls', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'heritage_split',
        media: {
          type: 'image',
          url: 'https://example.com/split.jpg',
          overlay: false,
          overlayOpacity: 0.4,
          aspectRatio: 'standard',
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      expect(screen.getByText(/Média principal de la section/i)).toBeInTheDocument();
      expect(screen.getByText(/Superposition sombre/i)).toBeInTheDocument();

      // Change media via uploader
      fireEvent.click(screen.getByTestId('mock-upload-video-btn'));
      expect(state.media?.url).toBe('https://example.com/new-clip.mp4');
      expect(state.media?.type).toBe('video');
    });

    it('configures surface adaptation fit and position', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'heritage_split',
        media: {
          type: 'image',
          url: 'https://example.com/split.jpg',
          fit: 'cover',
          position: 'center',
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      // Verify Fit select exists and updates
      const fitSelect = screen.getByLabelText(/Ajustement à la surface \(Fit\)/i);
      expect(fitSelect).toBeInTheDocument();
      fireEvent.change(fitSelect, { target: { value: 'contain' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.fit).toBe('contain');

      // Verify Position select exists and updates
      const posSelect = screen.getByLabelText(/Cadrage & Alignement \(Position\)/i);
      expect(posSelect).toBeInTheDocument();
      fireEvent.change(posSelect, { target: { value: 'top' } });
      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.position).toBe('top');
    });
  });

  describe('Bento Services mode', () => {
    it('renders media uploaders for each Bento card and allows updating media', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'bento_services',
        content: {
          items: [
            { id: 'bento-1', title: 'Cours Dressage', imageUrl: 'https://example.com/dressage.jpg', type: 'image' },
            { id: 'bento-2', title: 'Pension 5*', imageUrl: '', type: 'image' },
          ],
        } as any,
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      expect(screen.getByText(/Photos et Vidéos des cartes Bento \(2\)/i)).toBeInTheDocument();
      expect(screen.getByText(/1\. Cours Dressage/i)).toBeInTheDocument();
      expect(screen.getByText(/2\. Pension 5\*/i)).toBeInTheDocument();

      // Click Supprimer on first card
      const deleteButtons = screen.getAllByText(/Supprimer/i);
      fireEvent.click(deleteButtons[0]);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.content?.items?.[0].imageUrl).toBe('');
    });
  });

  describe('Unidirectional media contract per mode (Requirement 1)', () => {
    it('mode image uses media.url exclusively and does not touch media.urls', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: { type: 'image', url: 'https://example.com/initial.jpg', urls: ['https://example.com/old-slide.jpg'] },
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const mockImageBtn = screen.getByTestId('mock-upload-image-btn');
      fireEvent.click(mockImageBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.type).toBe('image');
      expect(state.media?.url).toBe('https://example.com/new-photo.jpg');
      // urls is untouched
      expect(state.media?.urls).toEqual(['https://example.com/old-slide.jpg']);
    });

    it('mode video uses media.url exclusively and does not touch media.urls', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: { type: 'video', url: 'https://example.com/initial.mp4', urls: ['https://example.com/old-slide.jpg'] },
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      const mockVideoBtn = screen.getByTestId('mock-upload-video-btn');
      fireEvent.click(mockVideoBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.type).toBe('video');
      expect(state.media?.url).toBe('https://example.com/new-clip.mp4');
      // urls is untouched
      expect(state.media?.urls).toEqual(['https://example.com/old-slide.jpg']);
    });

    it('mode carousel uses media.urls exclusively and does NOT mirror to media.url', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          url: 'https://example.com/legacy-url.jpg',
          urls: ['https://example.com/slide-a.jpg', 'https://example.com/slide-b.jpg'],
        },
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      // Add a slide in carousel mode
      const addSlideBtn = screen.getByTestId('mock-upload-image-btn');
      fireEvent.click(addSlideBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.media?.type).toBe('carousel');
      expect(state.media?.urls).toEqual([
        'https://example.com/slide-a.jpg',
        'https://example.com/slide-b.jpg',
        'https://example.com/new-photo.jpg'
      ]);
      // media.url must NOT be overwritten with updatedUrls[0]
      expect(state.media?.url).toBe('https://example.com/legacy-url.jpg');
    });

    it('mode carousel reads media.url as passive backward compatibility fallback if urls is missing', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          url: 'https://example.com/legacy-single.jpg',
          // urls is undefined
        },
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      // Carousel preview shows 1 slide derived from media.url
      expect(screen.getByText(/Diapositives du carrousel \(1\)/i)).toBeInTheDocument();

      // Adding a slide creates media.urls without touching media.url
      const addSlideBtn = screen.getByTestId('mock-upload-image-btn');
      fireEvent.click(addSlideBtn);

      expect(state.media?.urls).toEqual([
        'https://example.com/legacy-single.jpg',
        'https://example.com/new-photo.jpg'
      ]);
      expect(state.media?.url).toBe('https://example.com/legacy-single.jpg');
    });

    it('mode masonry_gallery operates on content.items and never touches section.media', () => {
      let state: Partial<ShowcaseSection> = {
        type: 'masonry_gallery',
        media: { type: 'image', url: 'https://example.com/hero-never-touch.jpg' },
        content: {
          items: [
            { imageUrl: 'https://example.com/item1.jpg', type: 'image', order: 10 },
          ],
        },
      };
      const setEditedSection = vi.fn((updater) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      });

      render(
        <MediaTab
          editedSection={state}
          setEditedSection={setEditedSection}
          activeLang="fr"
        />
      );

      // Add item to gallery
      const addGalleryBtn = screen.getByTestId('mock-upload-image-btn');
      fireEvent.click(addGalleryBtn);

      expect(setEditedSection).toHaveBeenCalled();
      expect(state.content?.items?.length).toBe(2);
      expect(state.content?.items?.[1].imageUrl).toBe('https://example.com/new-photo.jpg');
      // section.media remains pristine and isolated
      expect(state.media).toEqual({ type: 'image', url: 'https://example.com/hero-never-touch.jpg' });
    });
  });
});
