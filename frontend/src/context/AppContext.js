import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockChannels, mockMediaItems, mockPlaylists, mockSubscriptions, mockPlugins } from '../mock';
import { Subscriber, Channel, SubscriptionManager } from '../patterns/observer';
import { Playlist, MediaItem } from '../patterns/composite';
import { CachingProxy } from '../patterns/proxy';

const AppContext = createContext();

export function AppProvider({ children }) {
  // User/Subscriber
  const [subscriber] = useState(() => new Subscriber('user-1', 'Current User'));
  const [subscriptionManager] = useState(() => new SubscriptionManager());
  
  // Channels
  const [channels, setChannels] = useState([]);
  
  // Media Library
  const [mediaLibrary, setMediaLibrary] = useState([]);
  
  // Playlists
  const [playlists, setPlaylists] = useState([]);
  
  // Current playback
  const [currentMedia, setCurrentMedia] = useState(null);
  const [playQueue, setPlayQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  
  // Plugins
  const [plugins, setPlugins] = useState(mockPlugins);
  
  // Caching
  const [cachingProxy] = useState(() => new CachingProxy());
  
  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Initialize channels from mock data
  useEffect(() => {
    const channelObjects = mockChannels.map(ch => {
      const channel = new Channel(ch.id, ch.name, ch.description);
      channel.thumbnail = ch.thumbnail;
      channel.subscriberCount = ch.subscriberCount;
      channel.mediaCount = ch.mediaCount;
      return channel;
    });
    
    setChannels(channelObjects);
    
    // Setup subscription manager
    subscriptionManager.setSubscriber(subscriber);
    channelObjects.forEach(ch => subscriptionManager.addChannel(ch));
    
    // Subscribe to mock subscriptions
    mockSubscriptions.forEach(channelId => {
      subscriptionManager.subscribe(channelId);
    });
  }, [subscriber, subscriptionManager]);
  
  // Initialize media library
  useEffect(() => {
    setMediaLibrary(mockMediaItems);
  }, []);
  
  // Initialize playlists
  useEffect(() => {
    const playlistObjects = mockPlaylists.map(pl => {
      const playlist = new Playlist(pl.id, pl.name, pl.description);
      playlist.thumbnail = pl.thumbnail;
      playlist.createdAt = pl.createdAt;
      
      // Add media items
      pl.items.forEach(mediaId => {
        const media = mockMediaItems.find(m => m.id === mediaId);
        if (media) {
          playlist.add(new MediaItem(media));
        }
      });
      
      return playlist;
    });
    
    setPlaylists(playlistObjects);
  }, []);
  
  // Play media
  const playMedia = useCallback((media, queue = []) => {
    setCurrentMedia(media);
    if (queue.length > 0) {
      setPlayQueue(queue);
      setQueueIndex(queue.findIndex(m => m.id === media.id));
    } else {
      setPlayQueue([media]);
      setQueueIndex(0);
    }
  }, []);
  
  // Play next in queue
  const playNext = useCallback(() => {
    if (queueIndex < playQueue.length - 1) {
      const nextIndex = queueIndex + 1;
      setQueueIndex(nextIndex);
      setCurrentMedia(playQueue[nextIndex]);
    }
  }, [queueIndex, playQueue]);
  
  // Play previous in queue
  const playPrevious = useCallback(() => {
    if (queueIndex > 0) {
      const prevIndex = queueIndex - 1;
      setQueueIndex(prevIndex);
      setCurrentMedia(playQueue[prevIndex]);
    }
  }, [queueIndex, playQueue]);
  
  // Add media to library
  const addMediaToLibrary = useCallback((media) => {
    setMediaLibrary(prev => [...prev, media]);
  }, []);
  
  // Subscribe to channel
  const subscribeToChannel = useCallback((channelId) => {
    return subscriptionManager.subscribe(channelId);
  }, [subscriptionManager]);
  
  // Unsubscribe from channel
  const unsubscribeFromChannel = useCallback((channelId) => {
    return subscriptionManager.unsubscribe(channelId);
  }, [subscriptionManager]);
  
  // Check if subscribed
  const isSubscribed = useCallback((channelId) => {
    return subscriptionManager.isSubscribed(channelId);
  }, [subscriptionManager]);
  
  // Get notifications
  const getNotifications = useCallback(() => {
    return subscriber.getNotifications();
  }, [subscriber]);
  
  // Toggle plugin
  const togglePlugin = useCallback((pluginId) => {
    setPlugins(prev => prev.map(p => 
      p.id === pluginId ? { ...p, enabled: !p.enabled } : p
    ));
  }, []);
  
  // Update plugin config
  const updatePluginConfig = useCallback((pluginId, config) => {
    setPlugins(prev => prev.map(p => 
      p.id === pluginId ? { ...p, config: { ...p.config, ...config } } : p
    ));
  }, []);
  
  // Create new playlist
  const createPlaylist = useCallback((name, description = '') => {
    const playlist = new Playlist(`playlist-${Date.now()}`, name, description);
    playlist.createdAt = new Date();
    setPlaylists(prev => [...prev, playlist]);
    return playlist;
  }, []);
  
  // Add to playlist
  const addToPlaylist = useCallback((playlistId, mediaId) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        const media = mediaLibrary.find(m => m.id === mediaId);
        if (media) {
          pl.add(new MediaItem(media));
        }
      }
      return pl;
    }));
  }, [mediaLibrary]);

  const value = {
    // User
    subscriber,
    
    // Channels
    channels,
    subscribeToChannel,
    unsubscribeFromChannel,
    isSubscribed,
    
    // Media
    mediaLibrary,
    addMediaToLibrary,
    currentMedia,
    playMedia,
    
    // Queue
    playQueue,
    queueIndex,
    playNext,
    playPrevious,
    
    // Playlists
    playlists,
    createPlaylist,
    addToPlaylist,
    
    // Plugins
    plugins,
    togglePlugin,
    updatePluginConfig,
    
    // Notifications
    getNotifications,
    
    // Caching
    cachingProxy,
    
    // UI
    sidebarCollapsed,
    setSidebarCollapsed
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
