// Rendering Strategy (Strategy Pattern)

export class RenderStrategy {
  initialize(element) {
    throw new Error('initialize() must be implemented');
  }

  render() {
    throw new Error('render() must be implemented');
  }

  getName() {
    throw new Error('getName() must be implemented');
  }
}

export class HardwareAcceleratedStrategy extends RenderStrategy {
  initialize(element) {
    // Enable hardware acceleration via CSS
    if (element) {
      element.style.transform = 'translateZ(0)';
      element.style.willChange = 'transform';
    }
  }

  render() {
    // Hardware acceleration is handled by the browser
    return 'Hardware Accelerated';
  }

  getName() {
    return 'Hardware Accelerated';
  }

  getPerformanceIndicator() {
    return {
      name: 'Hardware Accelerated',
      fps: '60 FPS',
      cpu: 'Low',
      gpu: 'High'
    };
  }
}

export class SoftwareRenderStrategy extends RenderStrategy {
  initialize(element) {
    // Disable hardware acceleration
    if (element) {
      element.style.transform = 'none';
      element.style.willChange = 'auto';
    }
  }

  render() {
    // Software rendering is the browser default fallback
    return 'Software Rendering';
  }

  getName() {
    return 'Software Rendering';
  }

  getPerformanceIndicator() {
    return {
      name: 'Software Rendering',
      fps: '30 FPS',
      cpu: 'High',
      gpu: 'Low'
    };
  }
}

export class MediaRenderer {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  initialize(element) {
    return this.strategy.initialize(element);
  }

  render() {
    return this.strategy.render();
  }

  getPerformanceInfo() {
    return this.strategy.getPerformanceIndicator();
  }
}
