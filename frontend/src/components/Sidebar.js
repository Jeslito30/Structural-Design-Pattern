import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Bell, CheckCheck } from 'lucide-react';

export function Sidebar() {
  const {
    channels,
    mediaLibrary,
    playlists,
    sidebarCollapsed,
    subscribeToChannel,
    unsubscribeFromChannel,
    isSubscribed,
    subscriber,
    playMedia
  } = useApp();

  const [activeTab, setActiveTab] = useState('library');
  
  const notifications = subscriber.getNotifications();
  const unreadCount = subscriber.getUnreadCount();

  const handleSubscribe = (channelId) => {
    if (isSubscribed(channelId)) {
      unsubscribeFromChannel(channelId);
    } else {
      subscribeToChannel(channelId);
    }
  };

  const handlePlayMedia = (media) => {
    playMedia(media);
  };

  if (sidebarCollapsed) {
    return null;
  }

  return (
    <div className="w-80 border-r border-emerald-200 bg-gradient-to-b from-emerald-50 to-white h-screen overflow-hidden flex flex-col">
      <div className="p-6 border-b border-emerald-200">
        <h1 className="text-2xl font-bold text-emerald-900">Media Suite</h1>
        <p className="text-sm text-emerald-600 mt-1">Modular Streaming</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-6 mt-4 grid grid-cols-3 bg-emerald-100">
          <TabsTrigger value="library" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">Library</TabsTrigger>
          <TabsTrigger value="channels" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">Channels</TabsTrigger>
          <TabsTrigger value="playlists" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">Playlists</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1 px-6">
          <TabsContent value="library" className="mt-4 space-y-3">
            {mediaLibrary.length === 0 ? (
              <Card className="border-emerald-200">
                <CardContent className="pt-6">
                  <p className="text-sm text-emerald-600 text-center">No media yet. Upload files to get started!</p>
                </CardContent>
              </Card>
            ) : (
              mediaLibrary.map(media => (
                <Card 
                  key={media.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 border-emerald-200 hover:border-emerald-400"
                  onClick={() => handlePlayMedia(media)}
                >
                  <CardContent className="p-3">
                    <div className="flex gap-3">
                      <img 
                        src={media.thumbnail} 
                        alt={media.title}
                        className="w-16 h-16 rounded object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-emerald-900 truncate">{media.title}</p>
                        <p className="text-xs text-emerald-600 mt-1">{Math.floor(media.duration / 60)}:{(media.duration % 60).toString().padStart(2, '0')}</p>
                        <Badge className="mt-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">{media.type}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="channels" className="mt-4 space-y-3">
            {channels.map(channel => {
              const subscribed = isSubscribed(channel.id);
              return (
                <Card key={channel.id} className="border-emerald-200">
                  <CardHeader className="pb-3">
                    <div className="flex gap-3">
                      <img 
                        src={channel.thumbnail} 
                        alt={channel.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base text-emerald-900">{channel.name}</CardTitle>
                        <CardDescription className="text-xs">{channel.subscriberCount} subscribers</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Button 
                      onClick={() => handleSubscribe(channel.id)}
                      className={subscribed ? 'w-full bg-emerald-600 hover:bg-emerald-700' : 'w-full bg-emerald-500 hover:bg-emerald-600'}
                      variant={subscribed ? 'default' : 'outline'}
                    >
                      {subscribed ? (
                        <><CheckCheck className="w-4 h-4 mr-2" /> Subscribed</>
                      ) : (
                        <>Subscribe</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          <TabsContent value="playlists" className="mt-4 space-y-3">
            {playlists.length === 0 ? (
              <Card className="border-emerald-200">
                <CardContent className="pt-6">
                  <p className="text-sm text-emerald-600 text-center">No playlists yet. Create one to organize your media!</p>
                </CardContent>
              </Card>
            ) : (
              playlists.map(playlist => (
                <Card 
                  key={playlist.id}
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 border-emerald-200 hover:border-emerald-400"
                  onClick={() => {
                    const items = playlist.play();
                    if (items.length > 0) {
                      playMedia(items[0], items);
                    }
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex gap-3">
                      <img 
                        src={playlist.thumbnail} 
                        alt={playlist.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base text-emerald-900">{playlist.name}</CardTitle>
                        <CardDescription className="text-xs">{playlist.getChildren().length} items • {Math.floor(playlist.getDuration() / 60)} min</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>

      {unreadCount > 0 && (
        <div className="p-4 border-t border-emerald-200 bg-emerald-50">
          <div className="flex items-center gap-2 text-emerald-700">
            <Bell className="w-5 h-5" />
            <span className="text-sm font-semibold">{unreadCount} new notification{unreadCount > 1 ? 's' : ''}</span>
          </div>
        </div>
      )}
    </div>
  );
}
