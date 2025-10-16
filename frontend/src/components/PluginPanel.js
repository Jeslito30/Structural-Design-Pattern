import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { equalizerPresets } from '../mock';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Subtitles, AudioWaveform, Image as ImageIcon } from 'lucide-react';

const iconMap = {
  'Subtitles': Subtitles,
  'AudioWaveform': AudioWaveform,
  'Image': ImageIcon
};

export function PluginPanel() {
  const { plugins, togglePlugin, updatePluginConfig } = useApp();
  const [expandedPlugin, setExpandedPlugin] = useState(null);

  const handleToggle = (pluginId) => {
    togglePlugin(pluginId);
  };

  const handleConfigChange = (pluginId, key, value) => {
    updatePluginConfig(pluginId, { [key]: value });
  };

  const renderPluginConfig = (plugin) => {
    if (expandedPlugin !== plugin.id) return null;

    switch (plugin.id) {
      case 'plugin-subtitle':
        return (
          <div className="space-y-4 pt-4 border-t border-emerald-200">
            <div>
              <Label className="text-sm text-emerald-700">Font Size</Label>
              <Slider
                value={[plugin.config.fontSize]}
                min={12}
                max={32}
                step={1}
                onValueChange={(val) => handleConfigChange(plugin.id, 'fontSize', val[0])}
                className="mt-2"
              />
              <p className="text-xs text-emerald-600 mt-1">{plugin.config.fontSize}px</p>
            </div>
            <div>
              <Label className="text-sm text-emerald-700">Position</Label>
              <Select 
                value={plugin.config.position} 
                onValueChange={(val) => handleConfigChange(plugin.id, 'position', val)}
              >
                <SelectTrigger className="mt-2 border-emerald-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Top</SelectItem>
                  <SelectItem value="bottom">Bottom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-emerald-700">Color</Label>
              <Input
                type="color"
                value={plugin.config.color}
                onChange={(e) => handleConfigChange(plugin.id, 'color', e.target.value)}
                className="mt-2 h-12 border-emerald-300"
              />
            </div>
          </div>
        );

      case 'plugin-equalizer':
        return (
          <div className="space-y-4 pt-4 border-t border-emerald-200">
            <div>
              <Label className="text-sm text-emerald-700 mb-2 block">Preset</Label>
              <div className="grid grid-cols-2 gap-2">
                {equalizerPresets.map(preset => (
                  <Button
                    key={preset.name}
                    variant={plugin.config.preset === preset.name ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      handleConfigChange(plugin.id, 'preset', preset.name);
                      handleConfigChange(plugin.id, 'bands', preset.values);
                    }}
                    className={plugin.config.preset === preset.name 
                      ? 'bg-emerald-600 hover:bg-emerald-700' 
                      : 'border-emerald-300 hover:bg-emerald-50'
                    }
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-emerald-700 mb-3 block">Custom Bands</Label>
              <div className="grid grid-cols-5 gap-2">
                {plugin.config.bands.map((value, index) => (
                  <div key={index} className="flex flex-col items-center gap-2">
                    <Slider
                      value={[value]}
                      min={-12}
                      max={12}
                      step={1}
                      orientation="vertical"
                      onValueChange={(val) => {
                        const newBands = [...plugin.config.bands];
                        newBands[index] = val[0];
                        handleConfigChange(plugin.id, 'bands', newBands);
                        handleConfigChange(plugin.id, 'preset', 'Custom');
                      }}
                      className="h-24"
                    />
                    <span className="text-xs text-emerald-600">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'plugin-watermark':
        return (
          <div className="space-y-4 pt-4 border-t border-emerald-200">
            <div>
              <Label className="text-sm text-emerald-700">Text</Label>
              <Input
                value={plugin.config.text}
                onChange={(e) => handleConfigChange(plugin.id, 'text', e.target.value)}
                className="mt-2 border-emerald-300"
                placeholder="Watermark text"
              />
            </div>
            <div>
              <Label className="text-sm text-emerald-700">Position</Label>
              <Select 
                value={plugin.config.position} 
                onValueChange={(val) => handleConfigChange(plugin.id, 'position', val)}
              >
                <SelectTrigger className="mt-2 border-emerald-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top-left">Top Left</SelectItem>
                  <SelectItem value="top-right">Top Right</SelectItem>
                  <SelectItem value="bottom-left">Bottom Left</SelectItem>
                  <SelectItem value="bottom-right">Bottom Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-emerald-700">Opacity</Label>
              <Slider
                value={[plugin.config.opacity]}
                min={0}
                max={1}
                step={0.1}
                onValueChange={(val) => handleConfigChange(plugin.id, 'opacity', val[0])}
                className="mt-2"
              />
              <p className="text-xs text-emerald-600 mt-1">{Math.round(plugin.config.opacity * 100)}%</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-96 border-l border-emerald-200 bg-white h-screen overflow-hidden flex flex-col">
      <div className="p-6 border-b border-emerald-200">
        <h2 className="text-2xl font-bold text-emerald-900">Plugins</h2>
        <p className="text-sm text-emerald-600 mt-1">Enhance your media</p>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {plugins.map(plugin => {
            const Icon = iconMap[plugin.icon];
            return (
              <Card 
                key={plugin.id} 
                className={`border-2 transition-all duration-300 ${
                  plugin.enabled 
                    ? 'border-emerald-500 bg-emerald-50' 
                    : 'border-emerald-200 hover:border-emerald-300'
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-lg ${
                        plugin.enabled ? 'bg-emerald-600' : 'bg-emerald-200'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          plugin.enabled ? 'text-white' : 'text-emerald-700'
                        }`} />
                      </div>
                      <div>
                        <CardTitle className="text-base text-emerald-900">{plugin.name}</CardTitle>
                        <CardDescription className="text-xs mt-1">{plugin.description}</CardDescription>
                      </div>
                    </div>
                    <Switch
                      checked={plugin.enabled}
                      onCheckedChange={() => handleToggle(plugin.id)}
                      className="data-[state=checked]:bg-emerald-600"
                    />
                  </div>
                </CardHeader>
                
                {plugin.enabled && (
                  <CardContent>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedPlugin(expandedPlugin === plugin.id ? null : plugin.id)}
                      className="w-full text-emerald-700 hover:bg-emerald-100"
                    >
                      {expandedPlugin === plugin.id ? 'Hide' : 'Show'} Configuration
                    </Button>
                    {renderPluginConfig(plugin)}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        <div className="mt-8 p-4 rounded-lg bg-emerald-100 border border-emerald-300">
          <h3 className="text-sm font-semibold text-emerald-900 mb-2">Active Plugins</h3>
          <div className="flex flex-wrap gap-2">
            {plugins.filter(p => p.enabled).length > 0 ? (
              plugins.filter(p => p.enabled).map(p => (
                <Badge key={p.id} className="bg-emerald-600 text-white">
                  {p.name}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-emerald-600">No plugins active</p>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
