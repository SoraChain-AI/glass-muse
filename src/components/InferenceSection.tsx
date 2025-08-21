import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Sparkles, Copy, RefreshCw, Edit3, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

  const generateCaption = async () => {
    if (!uploadedImage) return;

    setIsGenerating(true);
    
    try {
      // Convert base64 image to blob for upload
      const response = await fetch(uploadedImage);
      const blob = await response.blob();
      
      const formData = new FormData();
      formData.append('image', blob, 'uploaded_image.jpg');

      // Send image to inference API
      const inferenceResponse = await fetch('/api/generate-caption', {
        method: 'POST',
        body: formData,
      });

      if (!inferenceResponse.ok) {
        throw new Error(`Inference failed: ${inferenceResponse.statusText}`);
      }

      const result = await inferenceResponse.json();
      setGeneratedCaption(result.caption || 'Failed to generate caption');
      
      toast({
        title: "Caption generated!",
        description: "AI has created a personalized caption based on your Instagram style.",
      });

    } catch (error) {
      console.error('Caption generation failed:', error);
      setGeneratedCaption('Error: Failed to generate caption. Please try again.');
      toast({
        title: "Generation failed",
        description: "Failed to generate caption. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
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
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="glass-panel p-6 mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-glass mb-2">
                Generate Caption
              </h2>
              <p className="text-glass-muted">
                Upload an image to generate a personalized caption using your trained model
              </p>
            </div>
            <Button variant="glass-secondary" onClick={onBack}>
              ← Back to Gallery
            </Button>
          </div>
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
                className="w-full mt-4 animate-pulse-glow"
                onClick={generateCaption}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Caption...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Caption
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Generated Caption Section */}
          <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h3 className="text-lg font-medium text-glass mb-4">Generated Caption</h3>
            
            {isGenerating && (
              <div className="glass-panel p-6 animate-slide-up">
                <div className="flex items-center gap-3 mb-4">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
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

                <div className="glass-panel p-4 bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">AI Personalization Active</span>
                  </div>
                  <p className="text-xs text-glass-muted">
                    This caption was generated using your personalized model trained on your Instagram data through federated learning.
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