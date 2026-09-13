import { showcaseRepository } from './showcaseRepository';
import type { ShowcaseSection } from '../../types/showcase';

/**
 * Firestore service for showcase site_sections operations.
 * Wrapper around the repository to preserve existing API.
 */
export const sectionService = {
  /**
   * Batch-update the order of multiple sections (used after drag & drop).
   */
  async reorderSections(sections: ShowcaseSection[]): Promise<void> {
    await showcaseRepository.reorderSections(sections);
  },

  /**
   * Save a section. If it has an `id`, updates it; otherwise creates a new document.
   * Returns nothing (void) – the repository handles all side‑effects.
   */
  async saveSection(section: ShowcaseSection): Promise<void> {
    await showcaseRepository.saveSection(section);
  },

  /**
   * Delete a section by its document ID.
   */
  async deleteSection(id: string): Promise<void> {
    await showcaseRepository.deleteSection(id);
  },

  /**
   * Toggle the `isActive` flag on a section.
   */
  async toggleSectionActive(id: string, isActive: boolean): Promise<void> {
    await showcaseRepository.toggleSectionActive(id, isActive);
  },

  /**
   * Save ALL sections in a single atomic batch write.
   * Validates that every section has an `id` before committing.
   */
  async saveAllSections(sections: ShowcaseSection[]): Promise<void> {
    await showcaseRepository.saveAllSections(sections);
  },
};