import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Instagram, Upload, Shield, Sparkles } from 'lucide-react';
import sorachainLogo from '@/assets/sorachain-logo.png';

interface AuthSectionProps {
  onDataUploaded: (data: any) => void;
}

export function AuthSection({ onDataUploaded }: AuthSectionProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // Simulate processing ZIP file
    setTimeout(() => {
      // Mock Instagram data
      const mockData = {
        posts: [
          {
            id: '1',
            imageUrl: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=400&h=400&fit=crop',
            caption: 'Living my best life ✨ #blessed #goodvibes',
            likes: 342,
            date: '2024-01-15'
          },
          {
            id: '2',
            imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop',
            caption: 'Coffee and contemplation ☕️ Starting the day right',
            likes: 128,
            date: '2024-01-14'
          },
          {
            id: '3',
            imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop',
            caption: 'Adventure awaits! 🌟 Never stop exploring',
            likes: 567,
            date: '2024-01-13'
          },
          {
            id: '4',
            imageUrl: 'https://images.unsplash.com/photo-1533038590840-1cde6e668a91?w=400&h=400&fit=crop',
            caption: 'Golden hour magic ✨ Nature never fails to amaze',
            likes: 892,
            date: '2024-01-12'
          }
        ]
      };
      
      onDataUploaded(mockData);
      setIsUploading(false);
    }, 2000);
  };

  return (
    <div 
      className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-backdrop relative overflow-hidden"
      style={{
        backgroundImage: 'url(src/assets/glass-hero-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-sora-mint/5 to-sora-coral/10 backdrop-blur-[1px]" />
      <div className="absolute top-20 left-20 w-32 h-32 bg-sora-mint/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-32 right-32 w-40 h-40 bg-sora-coral/20 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}} />
      
      {/* Hero Content */}
      <div className="glass-panel max-w-2xl w-full p-12 text-center animate-fade-in relative z-10">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-brand mb-6 shadow-brand">
            <img 
              src={sorachainLogo} 
              alt="SoraChain AI" 
              className="w-16 h-16 object-contain"
            />
          </div>
          <h1 className="text-4xl font-bold text-glass mb-2 tracking-tight">
            <span className="bg-gradient-brand bg-clip-text text-transparent">SoraChain AI</span>
          </h1>
          <h2 className="text-2xl font-medium text-glass mb-4">
            Personalized Caption Generator
          </h2>
          <p className="text-xl text-glass-muted leading-relaxed">
            Generate authentic captions using AI trained on your unique posting style
          </p>
        </div>
        
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-glass-accent mb-4 shadow-coral">
              <Shield className="w-7 h-7 text-sora-mint" />
            </div>
            <h3 className="font-semibold text-glass mb-2">100% Private</h3>
            <p className="text-sm text-glass-muted">All data secured locally on your device</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-glass-accent mb-4 shadow-primary">
              <Sparkles className="w-7 h-7 text-sora-coral" />
            </div>
            <h3 className="font-semibold text-glass mb-2">AI Powered</h3>
            <p className="text-sm text-glass-muted">Advanced learning from your unique style</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-glass-accent mb-4 shadow-glow">
              <Instagram className="w-7 h-7 text-sora-mint-dark" />
            </div>
            <h3 className="font-semibold text-glass mb-2">Authentic Voice</h3>
            <p className="text-sm text-glass-muted">Captions that truly sound like you</p>
          </div>
        </div>

        <div className="space-y-6">
          <Button 
            variant="glass-primary" 
            size="lg" 
            className="w-full bg-gradient-coral hover:shadow-coral"
            disabled
          >
            <Instagram className="w-5 h-5" />
            Login with Instagram
            <span className="text-xs opacity-70">(Coming Soon)</span>
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-sora-mint/30" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gradient-glass px-4 py-2 text-glass backdrop-blur-sm rounded-full border border-sora-mint/20 shadow-glass">
                Or upload your data
              </span>
            </div>
          </div>

          <div className="relative">
            <input
              type="file"
              accept=".zip"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              disabled={isUploading}
              id="zip-upload-input"
            />
            <Button 
              variant="glass-accent" 
              size="lg" 
              className="w-full relative z-0 pointer-events-none bg-gradient-primary hover:shadow-brand"
              disabled={isUploading}
              asChild
            >
              <label htmlFor="zip-upload-input" className="pointer-events-auto cursor-pointer flex items-center justify-center gap-3">
                <Upload className={`w-5 h-5 ${isUploading ? 'animate-spin' : ''}`} />
                {isUploading ? 'Processing ZIP...' : 'Upload Instagram ZIP'}
              </label>
            </Button>
          </div>

          <p className="text-xs text-glass-muted mt-4">
            Download your Instagram data from Settings → Privacy → Download Your Information
          </p>
        </div>
      </div>
    </div>
  );
}