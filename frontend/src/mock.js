// Mock data for Modular Media Streaming Suite

export const mockChannels = [
  {
    id: 'channel-1',
    name: 'Nature Sounds',
    description: 'Relaxing nature audio and video',
    thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=225&fit=crop',
    subscriberCount: 1234,
    mediaCount: 45
  },
  {
    id: 'channel-2',
    name: 'Workout Beats',
    description: 'High energy music for fitness',
    thumbnail: 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=400&h=225&fit=crop',
    subscriberCount: 5678,
    mediaCount: 89
  },
  {
    id: 'channel-3',
    name: 'Tech Talks',
    description: 'Technology presentations and demos',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=225&fit=crop',
    subscriberCount: 9012,
    mediaCount: 23
  }
];

export const mockMediaItems = [
  {
    id: 'media-1',
    title: 'Ocean Waves',
    type: 'audio',
    duration: 180,
    channelId: 'channel-1',
    thumbnail: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400&h=225&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    uploadedAt: new Date('2025-07-01')
  },
  {
    id: 'media-2',
    title: 'Forest Ambience',
    type: 'audio',
    duration: 240,
    channelId: 'channel-1',
    thumbnail: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=225&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    uploadedAt: new Date('2025-06-28')
  },
  {
    id: 'media-3',
    title: 'Cardio Mix',
    type: 'audio',
    duration: 300,
    channelId: 'channel-2',
    thumbnail: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=225&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    uploadedAt: new Date('2025-07-02')
  },
  {
    id: 'media-4',
    title: 'Power Lifting',
    type: 'audio',
    duration: 200,
    channelId: 'channel-2',
    thumbnail: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&h=225&fit=crop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    uploadedAt: new Date('2025-06-25')
  },
  {
    id: 'media-5',
    title: 'AI Demo',
    type: 'video',
    duration: 420,
    channelId: 'channel-3',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=225&fit=crop',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    uploadedAt: new Date('2025-07-03')
  }
];

export const mockPlaylists = [
  {
    id: 'playlist-1',
    name: 'Chill Vibes',
    description: 'Relaxing content for unwinding',
    items: ['media-1', 'media-2'],
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop',
    createdAt: new Date('2025-06-20')
  },
  {
    id: 'playlist-2',
    name: 'Workout Mix',
    description: 'High energy tracks',
    items: ['media-3', 'media-4'],
    thumbnail: 'https://images.unsplash.com/photo-1549576490-b0b4831ef60a?w=400&h=225&fit=crop',
    createdAt: new Date('2025-06-22')
  }
];

export const mockSubscriptions = ['channel-1', 'channel-2'];

export const equalizerPresets = [
  { name: 'Flat', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { name: 'Bass Boost', values: [8, 6, 4, 2, 0, 0, 0, 0, 0, 0] },
  { name: 'Treble', values: [0, 0, 0, 0, 0, 2, 4, 6, 8, 10] },
  { name: 'Rock', values: [6, 4, 2, 0, -2, -1, 0, 2, 4, 6] },
  { name: 'Pop', values: [2, 4, 6, 4, 2, 0, -2, -2, 2, 4] },
  { name: 'Jazz', values: [4, 2, 0, 2, 4, 4, 2, 0, 2, 4] },
  { name: 'Classical', values: [4, 2, 0, 0, 0, 0, -2, -2, -2, -4] }
];

export const mockPlugins = [
  {
    id: 'plugin-subtitle',
    name: 'Subtitle Renderer',
    description: 'Display subtitles on your media',
    enabled: false,
    icon: 'Subtitles',
    config: {
      fontSize: 18,
      position: 'bottom',
      color: '#ffffff'
    }
  },
  {
    id: 'plugin-equalizer',
    name: 'Audio Equalizer',
    description: 'Adjust audio frequencies with presets',
    enabled: false,
    icon: 'AudioWaveform',
    config: {
      preset: 'Flat',
      bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    }
  },
  {
    id: 'plugin-watermark',
    name: 'Watermark Overlay',
    description: 'Add watermark to your videos',
    enabled: false,
    icon: 'Image',
    config: {
      text: 'My Watermark',
      position: 'top-right',
      opacity: 0.5
    }
  }
];
