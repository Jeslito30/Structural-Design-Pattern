// Feature Decorators (Decorator Pattern)

export class MediaPlayerDecorator {
  constructor(player) {
    this.player = player;
  }

  getElement() {
    return this.player.getElement();
  }

  play() {
    return this.player.play();
  }

  pause() {
    return this.player.pause();
  }
}

export class SubtitleDecorator extends MediaPlayerDecorator {
  constructor(player, config) {
    super(player);
    this.config = config;
    this.subtitles = [];
  }

  setSubtitles(subtitles) {
    this.subtitles = subtitles;
  }

  getCurrentSubtitle(currentTime) {
    return this.subtitles.find(
      sub => currentTime >= sub.start && currentTime <= sub.end
    );
  }

  render(currentTime) {
    const subtitle = this.getCurrentSubtitle(currentTime);
    return subtitle ? subtitle.text : '';
  }
}

export class EqualizerDecorator extends MediaPlayerDecorator {
  constructor(player, config) {
    super(player);
    this.config = config;
    this.audioContext = null;
    this.filters = [];
  }

  initialize(audioElement) {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = this.audioContext.createMediaElementSource(audioElement);
      
      // Create 10 band equalizer
      const frequencies = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
      this.filters = frequencies.map(freq => {
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1;
        filter.gain.value = 0;
        return filter;
      });

      // Chain filters
      source.connect(this.filters[0]);
      for (let i = 0; i < this.filters.length - 1; i++) {
        this.filters[i].connect(this.filters[i + 1]);
      }
      this.filters[this.filters.length - 1].connect(this.audioContext.destination);
    }
  }

  applyPreset(preset) {
    if (this.filters.length === 0) return;
    
    preset.values.forEach((value, index) => {
      if (this.filters[index]) {
        this.filters[index].gain.value = value;
      }
    });
  }

  setBand(index, value) {
    if (this.filters[index]) {
      this.filters[index].gain.value = value;
    }
  }
}

export class WatermarkDecorator extends MediaPlayerDecorator {
  constructor(player, config) {
    super(player);
    this.config = config;
  }

  getWatermarkStyle() {
    const positions = {
      'top-left': { top: '20px', left: '20px' },
      'top-right': { top: '20px', right: '20px' },
      'bottom-left': { bottom: '60px', left: '20px' },
      'bottom-right': { bottom: '60px', right: '20px' }
    };

    return {
      ...positions[this.config.position || 'top-right'],
      opacity: this.config.opacity || 0.5
    };
  }
}

export function createDecorator(type, player, config) {
  switch (type) {
    case 'subtitle':
      return new SubtitleDecorator(player, config);
    case 'equalizer':
      return new EqualizerDecorator(player, config);
    case 'watermark':
      return new WatermarkDecorator(player, config);
    default:
      return player;
  }
}
