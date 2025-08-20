import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Instagram, Upload } from 'lucide-react';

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
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="glass-panel max-w-md w-full p-8 text-center animate-fade-in">
        <div className="mb-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-primary flex items-center justify-center animate-pulse-glow">
            <Instagram className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-glass mb-2">
            Caption Generator
          </h1>
          <p className="text-glass-muted">
            Train AI on your Instagram style to generate personalized captions
          </p>
        </div>

        <div className="space-y-4">
          <Button 
            variant="glass-primary" 
            size="lg" 
            className="w-full"
            disabled
          >
            <Instagram className="w-5 h-5" />
            Login with Instagram
            <span className="text-xs opacity-70">(Coming Soon)</span>
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/20" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white/10 px-2 text-muted-foreground backdrop-blur-sm rounded-full border border-white/20">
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
              className="w-full relative z-0 pointer-events-none"
              disabled={isUploading}
              asChild
            >
              <label htmlFor="zip-upload-input" className="pointer-events-auto cursor-pointer">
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