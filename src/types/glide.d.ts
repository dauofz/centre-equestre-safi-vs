declare module '@glidejs/glide' {
  interface GlideOptions {
    type?: 'carousel' | 'slider';
    startAt?: number;
    perView?: number | 'auto';
    focusAt?: number | 'center';
    gap?: number;
    autoplay?: boolean | number;
    hoverpause?: boolean;
    keyboard?: boolean;
    bound?: boolean;
    swipeThreshold?: boolean | number;
    dragThreshold?: boolean | number;
    perTouch?: boolean | number;
    touchRatio?: number;
    touchAngle?: number;
    animationDuration?: number;
    animationTimingFunc?: string;
    direction?: 'ltr' | 'rtl';
    peek?: number | { before: number; after: number };
    breakpoints?: Record<number, Partial<GlideOptions>>;
    classes?: Record<string, string>;
    throttle?: number;
  }

  export default class Glide {
    constructor(selector: string | HTMLElement, options?: GlideOptions);
    mount(): void;
    destroy(): void;
    go(pattern: string): void;
    update(options?: Partial<GlideOptions>): void;
    on(event: string, handler: (...args: any[]) => void): void;
  }
}