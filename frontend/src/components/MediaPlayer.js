import React, { useRef, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { MediaRenderer, HardwareAcceleratedStrategy, SoftwareRenderStrategy } from '../patterns/strategy';
import { SubtitleDecorator, EqualizerDecorator, WatermarkDecorator } from '../patterns/decorators';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Card } from './ui/card';
import { 
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, 
  Maximize, Minimize, Settings 
} from 'lucide-react';

export function MediaPlayer() {
  const { currentMedia, playNext, playPrevious, playQueue, queueIndex, plugins } = useApp();
  
  const videoRef = useRef(null);
  const audioContextRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [renderStrategy, setRenderStrategy] = useState('hardware');
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  
  const [renderer] = useState(() => new MediaRenderer(new HardwareAcceleratedStrategy()));
  const [decorators, setDecorators] = useState({});

  // Initialize decorators
  useEffect(() => {
    const newDecorators = {};
    
    plugins.forEach(plugin => {
      if (plugin.enabled) {
        if (plugin.id === 'plugin-subtitle') {
          newDecorators.subtitle = new SubtitleDecorator(null, plugin.config);
        } else if (plugin.id === 'plugin-equalizer') {
          const decorator = new EqualizerDecorator(null, plugin.config);
          if (videoRef.current) {
            decorator.initialize(videoRef.current);
          }
          newDecorators.equalizer = decorator;
        } else if (plugin.id === 'plugin-watermark') {
          newDecorators.watermark = new WatermarkDecorator(null, plugin.config);
        }
      }
    });
    
    setDecorators(newDecorators);
  }, [plugins]);

  // Update rendering strategy
  useEffect(() => {
    if (videoRef.current) {
      if (renderStrategy === 'hardware') {
        renderer.setStrategy(new HardwareAcceleratedStrategy());
      } else {
        renderer.setStrategy(new SoftwareRenderStrategy());
      }
      renderer.initialize(videoRef.current);
    }
  }, [renderStrategy, renderer]);

  // Handle time updates
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    const handleTimeUpdate = () => {
      setCurrentTime(element.currentTime);
      
      // Update subtitle if decorator is active
      if (decorators.subtitle) {
        const subtitle = decorators.subtitle.render(element.currentTime);
        setCurrentSubtitle(subtitle);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(element.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      if (queueIndex < playQueue.length - 1) {
        playNext();
      }
    };

    element.addEventListener('timeupdate', handleTimeUpdate);
    element.addEventListener('loadedmetadata', handleLoadedMetadata);
    element.addEventListener('ended', handleEnded);

    return () => {
      element.removeEventListener('timeupdate', handleTimeUpdate);
      element.removeEventListener('loadedmetadata', handleLoadedMetadata);
      element.removeEventListener('ended', handleEnded);
    };
  }, [decorators, playNext, queueIndex, playQueue]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === 'INPUT') return;
      
      switch(e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, isMuted]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (value) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleVolumeChange = (value) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentMedia) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-emerald-50 to-white">
        <div className="text-center">
          <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-emerald-100 flex items-center justify-center">
            <Play className="w-16 h-16 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold text-emerald-900 mb-2">No Media Selected</h2>
          <p className="text-emerald-600">Upload files or select from library to start playing</p>
        </div>
      </div>
    );
  }

  const watermarkStyle = decorators.watermark ? decorators.watermark.getWatermarkStyle() : {};

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-emerald-50 to-white">
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-5xl bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-emerald-300">
          <div className="relative aspect-video bg-black">
            {currentMedia.type === 'video' ? (
              <video
                ref={videoRef}
                src={currentMedia.url}
                className="w-full h-full"
                onClick={togglePlay}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900 to-emerald-700">
                <audio
                  ref={videoRef}
                  src={currentMedia.url}
                  className="hidden"
                />
                <div className="text-center">
                  <img 
                    src={currentMedia.thumbnail} 
                    alt={currentMedia.title}
                    className="w-64 h-64 rounded-2xl object-cover mb-6 shadow-xl"
                  />
                  <h3 className="text-2xl font-bold text-white">{currentMedia.title}</h3>
                </div>
              </div>
            )}
            
            {/* Watermark */}
            {decorators.watermark && currentMedia.type === 'video' && (
              <div 
                className="absolute text-white font-semibold px-4 py-2 bg-black/30 rounded"
                style={watermarkStyle}
              >
                {plugins.find(p => p.id === 'plugin-watermark')?.config.text}
              </div>
            )}
            
            {/* Subtitle */}
            {currentSubtitle && (
              <div className="absolute bottom-20 left-0 right-0 text-center">
                <span className="bg-black/70 text-white px-4 py-2 rounded text-lg">
                  {currentSubtitle}
                </span>
              </div>
            )}
          </div>

          <div className="bg-emerald-900 p-6 space-y-4">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">{currentMedia.title}</h3>
              <p className="text-emerald-300 text-sm">Strategy: {renderer.getPerformanceInfo().name}</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <Slider
                value={[currentTime]}
                max={duration || 100}
                step={0.1}
                onValueChange={handleSeek}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-emerald-300">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  onClick={playPrevious}
                  disabled={queueIndex === 0}
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-emerald-800"
                >
                  <SkipBack className="w-5 h-5" />
                </Button>
                
                <Button
                  onClick={togglePlay}
                  size="icon"
                  className="bg-emerald-600 hover:bg-emerald-700 w-12 h-12"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </Button>
                
                <Button
                  onClick={playNext}
                  disabled={queueIndex >= playQueue.length - 1}
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-emerald-800"
                >
                  <SkipForward className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={toggleMute}
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-emerald-800"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-24"
                  />
                </div>

                <Button
                  onClick={() => setRenderStrategy(renderStrategy === 'hardware' ? 'software' : 'hardware')}
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-emerald-800"
                  title="Toggle rendering strategy"
                >
                  <Settings className="w-5 h-5" />
                </Button>

                <Button
                  onClick={toggleFullscreen}
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-emerald-800"
                >
                  {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
