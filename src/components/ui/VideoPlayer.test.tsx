import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { VideoPlayer } from './VideoPlayer';

// Mock IntersectionObserver as a constructor
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
global.IntersectionObserver = MockIntersectionObserver as any;

describe('VideoPlayer sound and playback', () => {
  it('renders with muted=true by default', () => {
    const { container } = render(<VideoPlayer src="/test-video.mp4" />);
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.muted).toBe(true);
  });

  it('renders sound button with "Activer le son" title when muted', () => {
    render(<VideoPlayer src="/test-video.mp4" />);
    const soundBtn = screen.getAllByTitle('Activer le son');
    expect(soundBtn.length).toBeGreaterThan(0);
  });

  it('unmutes video when clicking the sound button', () => {
    const { container } = render(<VideoPlayer src="/test-video.mp4" />);
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video.muted).toBe(true);

    const soundBtns = screen.getAllByTitle('Activer le son');
    fireEvent.click(soundBtns[0]);

    expect(video.muted).toBe(false);
    expect(screen.getAllByTitle('Couper le son').length).toBeGreaterThan(0);
  });

  it('mutes video again when clicking "Couper le son"', () => {
    const { container } = render(<VideoPlayer src="/test-video.mp4" />);
    const video = container.querySelector('video') as HTMLVideoElement;

    // First click: unmute
    const soundBtns = screen.getAllByTitle('Activer le son');
    fireEvent.click(soundBtns[0]);
    expect(video.muted).toBe(false);

    // Second click: mute back
    const muteBtns = screen.getAllByTitle('Couper le son');
    fireEvent.click(muteBtns[0]);
    expect(video.muted).toBe(true);
    expect(screen.getAllByTitle('Activer le son').length).toBeGreaterThan(0);
  });

  it('pauses video and stops playback when togglePlay is clicked', () => {
    const { container } = render(<VideoPlayer src="/test-video.mp4" />);
    const video = container.querySelector('video') as HTMLVideoElement;
    video.pause = vi.fn();
    video.play = vi.fn().mockResolvedValue(undefined);

    // Click play
    const playBtn = screen.getByTitle('Play');
    fireEvent.click(playBtn);
    expect(video.play).toHaveBeenCalled();

    // Mock video playing
    Object.defineProperty(video, 'paused', { value: false, configurable: true });

    // Click pause
    const pauseBtn = screen.getByTitle('Pause');
    fireEvent.click(pauseBtn);
    expect(video.pause).toHaveBeenCalled();
  });
});
