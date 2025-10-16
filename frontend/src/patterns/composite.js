// Playlist System (Composite Pattern)

export class PlaylistComponent {
  play() {
    throw new Error('play() must be implemented');
  }

  getDuration() {
    throw new Error('getDuration() must be implemented');
  }

  getChildren() {
    return [];
  }
}

export class MediaItem extends PlaylistComponent {
  constructor(media) {
    super();
    this.id = media.id;
    this.media = media;
  }

  play() {
    return this.media;
  }

  getDuration() {
    return this.media.duration || 0;
  }

  getChildren() {
    return [];
  }

  toJSON() {
    return {
      type: 'media',
      id: this.id,
      media: this.media
    };
  }
}

export class Playlist extends PlaylistComponent {
  constructor(id, name, description = '') {
    super();
    this.id = id;
    this.name = name;
    this.description = description;
    this.children = [];
  }

  add(component) {
    this.children.push(component);
  }

  remove(componentId) {
    this.children = this.children.filter(child => child.id !== componentId);
  }

  play() {
    // Return array of all media items in order
    const items = [];
    for (const child of this.children) {
      if (child instanceof MediaItem) {
        items.push(child.play());
      } else if (child instanceof Playlist) {
        items.push(...child.play());
      }
    }
    return items;
  }

  getDuration() {
    return this.children.reduce((total, child) => total + child.getDuration(), 0);
  }

  getChildren() {
    return this.children;
  }

  reorder(fromIndex, toIndex) {
    const [removed] = this.children.splice(fromIndex, 1);
    this.children.splice(toIndex, 0, removed);
  }

  toJSON() {
    return {
      type: 'playlist',
      id: this.id,
      name: this.name,
      description: this.description,
      children: this.children.map(child => child.toJSON())
    };
  }
}

export function createPlaylistFromJSON(json) {
  if (json.type === 'media') {
    return new MediaItem(json.media);
  } else if (json.type === 'playlist') {
    const playlist = new Playlist(json.id, json.name, json.description);
    json.children.forEach(childJSON => {
      playlist.add(createPlaylistFromJSON(childJSON));
    });
    return playlist;
  }
  throw new Error('Unknown playlist component type');
}
