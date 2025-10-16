// Media Source Adapters (Adapter Pattern)

export class MediaSource {
  async load() {
    throw new Error('load() must be implemented');
  }

  getMetadata() {
    throw new Error('getMetadata() must be implemented');
  }
}

export class LocalFileAdapter extends MediaSource {
  constructor(file) {
    super();
    this.file = file;
  }

  async load() {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(this.file);
    });
  }

  getMetadata() {
    return {
      name: this.file.name,
      type: this.file.type,
      size: this.file.size,
      source: 'local'
    };
  }
}

export class HLSStreamAdapter extends MediaSource {
  constructor(url, metadata) {
    super();
    this.url = url;
    this.metadata = metadata;
  }

  async load() {
    // For HLS streams, we return the URL directly
    // HLS.js will handle the actual loading
    return this.url;
  }

  getMetadata() {
    return {
      name: this.metadata.name || 'HLS Stream',
      type: 'application/x-mpegURL',
      source: 'hls',
      url: this.url
    };
  }
}

export class RemoteAPIAdapter extends MediaSource {
  constructor(url, metadata) {
    super();
    this.url = url;
    this.metadata = metadata;
  }

  async load() {
    // For remote URLs, we can use them directly
    return this.url;
  }

  getMetadata() {
    return {
      name: this.metadata.name || 'Remote Media',
      type: this.metadata.type || 'video/mp4',
      source: 'remote',
      url: this.url,
      ...this.metadata
    };
  }
}

export function createMediaAdapter(sourceType, data, metadata) {
  switch (sourceType) {
    case 'local':
      return new LocalFileAdapter(data);
    case 'hls':
      return new HLSStreamAdapter(data, metadata);
    case 'remote':
      return new RemoteAPIAdapter(data, metadata);
    default:
      throw new Error(`Unknown source type: ${sourceType}`);
  }
}
