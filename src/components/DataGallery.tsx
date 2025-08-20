import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Brain, CheckCircle2, ChevronLeft } from 'lucide-react';
import sorachainLogo from '@/assets/sorachain-logo.png';

interface Post {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  date: string;
}

interface DataGalleryProps {
  posts: Post[];
  onTrainingComplete: () => void;
  goBack: () => void;
}

export function DataGallery({ posts, onTrainingComplete, goBack }: DataGalleryProps) {
  const [selectedPosts, setSelectedPosts] = useState<string[]>(posts.map(p => p.id));
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);

  const handleSelectPost = (postId: string, checked: boolean) => {
    setSelectedPosts(prev => 
      checked 
        ? [...prev, postId]
        : prev.filter(id => id !== postId)
    );
  };

  const handleSelectAll = () => {
    setSelectedPosts(posts.map(p => p.id));
  };

  const handleDeselectAll = () => {
    setSelectedPosts([]);
  };

  const handleTrainModel = () => {
    setIsTraining(true);
    setTrainingProgress(0);

    // Simulate training progress
    const interval = setInterval(() => {
      setTrainingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsTraining(false);
          onTrainingComplete();
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);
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
      
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="glass-panel w-full p-8 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={goBack}
              className="glass-button px-4 py-2"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <img 
                src={sorachainLogo} 
                alt="SoraChain AI" 
                className="w-8 h-8 object-contain"
              />
              <h1 className="text-2xl font-bold text-glass">
                <span className="bg-gradient-brand bg-clip-text text-transparent">SoraChain</span> Training Data
              </h1>
            </div>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>
          
          <p className="text-glass-muted mb-6 text-center">
            Select posts to train your personalized caption model
          </p>
          
          <div className="flex items-center justify-center gap-6 mb-6">
            <span className="text-glass font-medium">
              {selectedPosts.length} of {posts.length} posts selected
            </span>
            <Button variant="glass-secondary" size="sm" onClick={handleSelectAll} className="shadow-primary">
              Select All
            </Button>
            <Button variant="glass-secondary" size="sm" onClick={handleDeselectAll} className="shadow-coral">
              Deselect All
            </Button>
          </div>

          {selectedPosts.length > 0 && !isTraining && (
            <div className="flex justify-center">
              <Button 
                variant="glass-primary" 
                size="lg" 
                onClick={handleTrainModel}
                className="bg-gradient-brand hover:shadow-brand px-8 py-4 text-lg font-semibold"
              >
                <Brain className="w-6 h-6" />
                Train SoraChain Model ({selectedPosts.length} posts)
              </Button>
            </div>
          )}

          {isTraining && (
            <div className="glass-card p-4 animate-slide-up">
              <div className="flex items-center gap-3 mb-3">
                <Brain className="w-5 h-5 text-primary animate-spin" />
                <span className="font-medium text-glass">Training Model...</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-primary transition-all duration-300 rounded-full"
                  style={{ width: `${trainingProgress}%` }}
                />
              </div>
              <p className="text-sm text-glass-muted mt-2">
                {Math.round(trainingProgress)}% complete
              </p>
            </div>
          )}
        </div>

        {/* Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {posts.map((post, index) => (
            <div 
              key={post.id} 
              className="glass-card p-4 hover:shadow-glass-hover transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative mb-3">
                <img
                  src={post.imageUrl}
                  alt={`Post ${post.id}`}
                  className="w-full aspect-square object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTUwQzE5MS43IDE1MCA4NS4zIDIwMCAxODAuMyAyNTBDMjA4LjMgMjUwIDIyOCAyMzAuMyAyMjggMjAwQzIyOCAxNjkuNyAyMDguMyAxNTAgMjAwIDE1MFoiIGZpbGw9IiNEREREREQiLz4KPC9zdmc+';
                  }}
                />
                <div className="absolute top-2 right-2">
                  <Checkbox
                    checked={selectedPosts.includes(post.id)}
                    onCheckedChange={(checked) => handleSelectPost(post.id, !!checked)}
                    className="bg-white/20 border-white/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                </div>
                {selectedPosts.includes(post.id) && (
                  <div className="absolute inset-0 bg-primary/20 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-primary bg-white rounded-full" />
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-glass-muted line-clamp-3">
                  {post.caption}
                </p>
                <div className="flex items-center justify-between text-xs text-glass-muted">
                  <span>{post.likes} likes</span>
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}