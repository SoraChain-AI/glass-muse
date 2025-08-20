import { useState } from 'react';
import glassHeroBg from '@/assets/glass-hero-bg.jpg';
import { AuthSection } from '@/components/AuthSection';
import { DataGallery } from '@/components/DataGallery';
import { InferenceSection } from '@/components/InferenceSection';

type AppState = 'auth' | 'gallery' | 'inference';

interface Post {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  date: string;
}

const Index = () => {
  const [appState, setAppState] = useState<AppState>('auth');
  const [userData, setUserData] = useState<{ posts: Post[] } | null>(null);

  const handleDataUploaded = (data: { posts: Post[] }) => {
    setUserData(data);
    setAppState('gallery');
  };

  const handleTrainingComplete = () => {
    setAppState('inference');
  };

  const handleBackToGallery = () => {
    setAppState('gallery');
  };

  return (
    <div 
      className="min-h-screen bg-gradient-backdrop relative overflow-hidden"
      style={{
        backgroundImage: `url(${glassHeroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Overlay for better glass effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-blue-100/20 backdrop-blur-[1px]" />
      
      {/* Floating glass orbs for ambiance */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-float" />
      <div className="absolute top-60 right-20 w-24 h-24 bg-blue-200/20 rounded-full blur-lg animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-40 left-1/4 w-40 h-40 bg-white/5 rounded-full blur-2xl animate-float" style={{ animationDelay: '4s' }} />

      {/* Main Content */}
      <div className="relative z-10">
        {appState === 'auth' && (
          <AuthSection onDataUploaded={handleDataUploaded} />
        )}
        
        {appState === 'gallery' && userData && (
          <DataGallery 
            posts={userData.posts} 
            onTrainingComplete={handleTrainingComplete}
            goBack={() => setAppState('auth')}
          />
        )}
        
        {appState === 'inference' && (
          <InferenceSection onBack={handleBackToGallery} />
        )}
      </div>
    </div>
  );
};

export default Index;
