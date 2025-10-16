import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Sidebar } from "./components/Sidebar";
import { MediaPlayer } from "./components/MediaPlayer";
import { PluginPanel } from "./components/PluginPanel";
import { UploadZone } from "./components/UploadZone";
import { Toaster } from "./components/ui/toaster";
import { Button } from "./components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Menu, X, Play, Upload } from "lucide-react";

const Home = () => {
  const [activeView, setActiveView] = useState('player');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && <Sidebar />}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <div className="bg-white border-b border-emerald-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-emerald-700 hover:bg-emerald-100"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <h1 className="text-xl font-bold text-emerald-900">
              Modular Media Streaming Suite
            </h1>
          </div>

          <Tabs value={activeView} onValueChange={setActiveView} className="w-auto">
            <TabsList className="bg-emerald-100">
              <TabsTrigger 
                value="player" 
                className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              >
                <Play className="w-4 h-4 mr-2" />
                Player
              </TabsTrigger>
              <TabsTrigger 
                value="upload"
                className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-auto">
            {activeView === 'player' ? (
              <MediaPlayer />
            ) : (
              <div className="p-8">
                <UploadZone />
              </div>
            )}
          </div>
          
          <PluginPanel />
        </div>
      </div>

      <Toaster />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
