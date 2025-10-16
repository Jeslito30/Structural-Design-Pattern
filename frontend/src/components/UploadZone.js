import React, { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { createMediaAdapter } from '../patterns/adapters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Upload, FileVideo, FileAudio, Link, Loader2 } from 'lucide-react';
import { toast } from '../hooks/use-toast';

export function UploadZone() {
  const { addMediaToLibrary } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [remoteUrl, setRemoteUrl] = useState('');

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file) => {
    try {
      const adapter = createMediaAdapter('local', file);
      const url = await adapter.load();
      const metadata = adapter.getMetadata();

      const media = {
        id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: metadata.name,
        type: metadata.type.startsWith('video') ? 'video' : 'audio',
        duration: 0, // Will be determined by player
        thumbnail: metadata.type.startsWith('video') 
          ? 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=400&h=225&fit=crop'
          : 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=225&fit=crop',
        url: url,
        source: 'local',
        uploadedAt: new Date()
      };

      addMediaToLibrary(media);
      return true;
    } catch (error) {
      console.error('Error processing file:', error);
      return false;
    }
  };

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setIsDragging(false);
    setUploading(true);

    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(file => 
      file.type.startsWith('video/') || file.type.startsWith('audio/')
    );

    if (validFiles.length === 0) {
      toast({
        title: 'Invalid files',
        description: 'Please upload video or audio files only.',
        variant: 'destructive'
      });
      setUploading(false);
      return;
    }

    let successCount = 0;
    for (const file of validFiles) {
      const success = await processFile(file);
      if (success) successCount++;
    }

    toast({
      title: 'Upload complete',
      description: `${successCount} file(s) added to library.`
    });

    setUploading(false);
  }, [addMediaToLibrary]);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);

    let successCount = 0;
    for (const file of files) {
      const success = await processFile(file);
      if (success) successCount++;
    }

    toast({
      title: 'Upload complete',
      description: `${successCount} file(s) added to library.`
    });

    setUploading(false);
    e.target.value = '';
  };

  const handleRemoteAdd = () => {
    if (!remoteUrl) return;

    const media = {
      id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'Remote Media',
      type: remoteUrl.includes('.mp3') || remoteUrl.includes('audio') ? 'audio' : 'video',
      duration: 0,
      thumbnail: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=400&h=225&fit=crop',
      url: remoteUrl,
      source: 'remote',
      uploadedAt: new Date()
    };

    addMediaToLibrary(media);
    toast({
      title: 'Added successfully',
      description: 'Remote media added to library.'
    });
    setRemoteUrl('');
  };

  return (
    <div className="space-y-6">
      <div
        className={`border-3 border-dashed rounded-xl p-12 transition-all duration-300 ${
          isDragging 
            ? 'border-emerald-500 bg-emerald-50 scale-105' 
            : 'border-emerald-300 bg-white hover:border-emerald-400 hover:bg-emerald-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          {uploading ? (
            <>
              <Loader2 className="w-16 h-16 text-emerald-500 animate-spin" />
              <p className="text-lg font-semibold text-emerald-700">Processing files...</p>
            </>
          ) : (
            <>
              <div className="p-6 rounded-full bg-emerald-100">
                <Upload className="w-12 h-12 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="text-xl font-semibold text-emerald-900 mb-2">Drop files here</p>
                <p className="text-sm text-emerald-600 mb-4">or click to browse</p>
                <div className="flex gap-4 justify-center">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <FileVideo className="w-5 h-5" />
                    <span className="text-sm">MP4, WebM</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <FileAudio className="w-5 h-5" />
                    <span className="text-sm">MP3, WAV</span>
                  </div>
                </div>
              </div>
              <input
                type="file"
                multiple
                accept="video/*,audio/*"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
                  <span>Browse Files</span>
                </Button>
              </label>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border-2 border-emerald-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Link className="w-5 h-5 text-emerald-600" />
          <Label className="text-base font-semibold text-emerald-900">Add from URL</Label>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Enter media URL or HLS stream..."
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            className="flex-1 border-emerald-300 focus:border-emerald-500"
          />
          <Button 
            onClick={handleRemoteAdd}
            disabled={!remoteUrl}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
