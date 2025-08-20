import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Sparkles, Copy, RefreshCw, Edit3, ChevronLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import sorachainLogo from '@/assets/sorachain-logo.png';

interface InferenceSectionProps {
  onBack: () => void;
}

export function InferenceSection({ onBack }: InferenceSectionProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
      setGeneratedCaption('');
    };
    reader.readAsDataURL(file);
  };

  const generateCaption = () => {
    setIsGenerating(true);
    
    // Simulate AI generation
    setTimeout(() => {
      const mockCaptions = [
        "Living my best life ✨ Every moment is a new adventure waiting to be discovered #blessed #goodvibes #authentic",
        "Coffee and contemplation ☕️ Starting the day with intention and gratitude #mindful #morningmood #coffeelover",
        "Adventure awaits! 🌟 Never stop exploring the world around you - there's magic everywhere #wanderlust #explorer #lifeisbeautiful",
        "Golden hour magic ✨ Nature never fails to amaze me with its incredible beauty #goldenhour #naturelover #grateful",
        "Capturing moments that matter 📸 Life is made of these precious little experiences #photography #memories #present"
      ];
      
      const randomCaption = mockCaptions[Math.floor(Math.random() * mockCaptions.length)];
      setGeneratedCaption(randomCaption);
      setIsGenerating(false);
    }, 2500);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCaption);
    toast({
      title: "Caption copied!",
      description: "The caption has been copied to your clipboard.",
    });
  };

  const regenerateCaption = () => {
    generateCaption();
  };

  return (
    <div 
      className="min-h-screen p-8 bg-gradient-backdrop relative overflow-hidden"
      style={{
        backgroundImage: 'url(src/assets/glass-hero-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-sora-mint/5 to-sora-coral/10 backdrop-blur-[1px]" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="glass-panel w-full p-8 mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onBack}
              className="glass-button px-4 py-2"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Gallery
            </Button>
            <div className="flex items-center gap-3">
              <img 
                src={sorachainLogo} 
                alt="SoraChain AI" 
                className="w-8 h-8 object-contain"
              />
              <h1 className="text-2xl font-bold text-glass">
                <span className="bg-gradient-brand bg-clip-text text-transparent">SoraChain</span> Generator
              </h1>
            </div>
            <div className="w-28" /> {/* Spacer for centering */}
          </div>
          <p className="text-glass-muted text-center mt-4">
            Upload an image to generate a personalized caption using your trained model
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Upload Section */}
          <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h3 className="text-lg font-medium text-glass mb-4">Upload Image</h3>
            
            <div className="relative">
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              {!uploadedImage ? (
                <div className="glass-button h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/30 rounded-xl cursor-pointer hover:shadow-glass-hover transition-all duration-300">
                  <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-glass-muted text-center">
                    Drop your image here or click to browse
                  </p>
                  <p className="text-xs text-glass-muted mt-2">
                    Supports JPG, PNG, MP4, MOV
                  </p>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden">
                  <img
                    src={uploadedImage}
                    alt="Uploaded content"
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <Button
                    variant="glass"
                    size="sm"
                    className="absolute top-3 right-3"
                    onClick={() => {
                      const input = document.querySelector('input[type="file"]') as HTMLInputElement;
                      input?.click();
                    }}
                  >
                    <Upload className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {uploadedImage && !generatedCaption && (
              <Button
                variant="glass-primary"
                size="lg"
                className="w-full mt-4 bg-gradient-brand hover:shadow-brand text-lg font-semibold py-4"
                onClick={generateCaption}
                disabled={isGenerating}
              >
                <Sparkles className={`w-6 h-6 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating ? 'SoraChain AI Thinking...' : 'Generate with SoraChain AI'}
              </Button>
            )}
          </div>

          {/* Generated Caption Section */}
          <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h3 className="text-lg font-medium text-glass mb-4">Generated Caption</h3>
            
            {isGenerating && (
              <div className="glass-panel p-6 animate-slide-up">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-5 h-5 text-primary animate-spin" />
                  <span className="font-medium text-glass">AI is crafting your caption...</span>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-white/20 rounded animate-pulse" />
                  <div className="h-4 bg-white/20 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-white/20 rounded animate-pulse w-1/2" />
                </div>
              </div>
            )}

            {generatedCaption && !isGenerating && (
              <div className="space-y-4 animate-slide-up">
                <div className="glass-panel p-4">
                  {isEditing ? (
                    <Textarea
                      value={generatedCaption}
                      onChange={(e) => setGeneratedCaption(e.target.value)}
                      className="glass-input min-h-[120px] resize-none"
                      placeholder="Edit your caption..."
                    />
                  ) : (
                    <p className="text-glass whitespace-pre-wrap leading-relaxed">
                      {generatedCaption}
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="glass-primary"
                    size="sm"
                    onClick={copyToClipboard}
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Caption
                  </Button>
                  
                  <Button
                    variant="glass-secondary"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Edit3 className="w-4 h-4" />
                    {isEditing ? 'Done' : 'Edit'}
                  </Button>
                  
                  <Button
                    variant="glass-secondary"
                    size="sm"
                    onClick={regenerateCaption}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Regenerate
                  </Button>
                </div>

                <div className="glass-panel p-4 bg-gradient-brand/10 border border-sora-mint/30 shadow-brand">
                  <div className="flex items-center gap-2 mb-2">
                    <img src={sorachainLogo} alt="SoraChain" className="w-5 h-5" />
                    <span className="text-sm font-medium text-sora-mint-dark">SoraChain AI Personalization Active</span>
                  </div>
                  <p className="text-xs text-glass-muted">
                    This caption was generated using your trained SoraChain model, based on your unique Instagram posting style.
                  </p>
                </div>
              </div>
            )}

            {!uploadedImage && !isGenerating && (
              <div className="glass-panel p-8 text-center">
                <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-glass-muted">
                  Upload an image to see AI-generated captions in your style
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}