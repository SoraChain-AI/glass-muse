import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Instagram, Upload, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
// import { BackendAPI } from '@/api/backend';

interface AuthSectionProps {
  onDataUploaded: (data: any) => void;
}

export function AuthSection({ onDataUploaded }: AuthSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File upload event triggered:', event);
    const file = event.target.files?.[0];
    console.log('Selected file:', file);
    if (!file) {
      console.log('No file selected');
      return;
    }

    if (!file.name.endsWith('.zip')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a ZIP file containing your Instagram data export.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Upload file to preprocessing service
      console.log('Creating FormData...');
      const formData = new FormData();
      formData.append('instagram_zip', file);
      console.log('FormData created, file appended:', file.name);
      
      console.log('Making API call to backend...');
      const response = await fetch('http://127.0.0.1:5000/api/preprocess-instagram', {
        method: 'POST',
        body: formData,
      });
      console.log('API response received:', response.status, response.statusText);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      setUploadProgress(100);

      toast({
        title: "Preprocessing completed!",
        description: `Successfully processed ${result.posts?.length || 0} Instagram posts.`,
      });

      // Pass the processed data to parent component
      onDataUploaded(result);

    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        title: "Upload failed",
        description: "Failed to process Instagram data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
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
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing... {Math.round(uploadProgress)}%
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload Instagram ZIP
                  </>
                )}
              </label>
            </Button>
          </div>

          {isUploading && (
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-primary transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          <p className="text-xs text-glass-muted mt-4">
            Download your Instagram data from Settings → Privacy → Download Your Information
          </p>
        </div>
      </div>
    </div>
  );
}