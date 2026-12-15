if (!customElements.get('editorial-gallery-video')) {
  customElements.define('editorial-gallery-video', class extends HTMLElement {
    connectedCallback() {
      this.abort = new AbortController();
      const options = { signal: this.abort.signal };
      this.desktop = matchMedia('(min-width: 1000px)');
      this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      this.button = this.querySelector('.editorial-gallery-video__toggle');
      this.visible = false;
      this.userPaused = false;
      this.manualPlay = false;
      this.desktop.addEventListener('change', () => this.updateLayout(), options);
      this.reducedMotion.addEventListener('change', () => this.sync(), options);
      document.addEventListener('visibilitychange', () => this.sync(), options);
      this.button.addEventListener('click', () => {
        if (!this.video) return;
        if (!this.video.paused) {
          this.userPaused = true;
          this.manualPlay = false;
          this.video.pause();
        } else {
          this.userPaused = false;
          this.manualPlay = true;
          this.video.muted = true;
          this.video.play().catch(() => this.updateButton());
        }
      }, options);
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        this.sync();
      }, { threshold: [0, 0.25] });
      this.observer.observe(this);
      this.updateLayout();
    }
    disconnectedCallback() {
      this.observer?.disconnect();
      this.abort?.abort();
      this.video?.pause();
      this.video?.remove();
      this.video = null;
    }
    get mobileMedia() { return this.querySelector('.editorial-gallery-video__mobile video-media'); }
    play() { if (!this.desktop?.matches) this.mobileMedia?.play(); }
    pause() { if (!this.desktop?.matches) this.mobileMedia?.pause(); }
    updateLayout() {
      if (this.desktop.matches) {
        this.mobileMedia?.pause();
        if (!this.video) {
          this.video = this.querySelector('template').content.firstElementChild.cloneNode(true);
          this.video.muted = true;
          this.video.controls = false;
          this.button.before(this.video);
          for (const event of ['play', 'pause', 'ended']) {
            this.video.addEventListener(event, () => this.updateButton(), { signal: this.abort.signal });
          }
        }
        this.sync();
      } else {
        this.video?.pause();
      }
    }
    sync() {
      if (!this.video) return;
      const shouldPlay = this.desktop.matches && this.visible && !document.hidden && !this.userPaused && ((this.hasAttribute('autoplay') && !this.reducedMotion.matches) || this.manualPlay);
      if (shouldPlay) {
        this.video.muted = true;
        this.video.play().catch(() => this.updateButton());
      } else {
        this.video.pause();
      }
      this.updateButton();
    }
    updateButton() {
      const playing = this.video && !this.video.paused && !this.video.ended;
      this.toggleAttribute('playing', !!playing);
      this.button.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }
  });
}
