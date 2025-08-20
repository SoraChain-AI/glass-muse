import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Brain, CheckCircle2, Image as ImageIcon } from 'lucide-react';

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
}

export function DataGallery({ posts, onTrainingComplete }: DataGalleryProps) {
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
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="glass-panel p-6 mb-8 animate-fade-in">
          <h2 className="text-2xl font-bold text-glass mb-2">
            Your Instagram Posts
          </h2>
          <p className="text-glass-muted mb-4">
            Select posts to train your personalized caption model
          </p>
          
          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm text-glass-muted">
              {selectedPosts.length} of {posts.length} posts selected
            </span>
            <Button variant="glass-secondary" size="sm" onClick={handleSelectAll}>
              Select All
            </Button>
            <Button variant="glass-secondary" size="sm" onClick={handleDeselectAll}>
              Deselect All
            </Button>
          </div>

          {selectedPosts.length > 0 && !isTraining && (
            <Button 
              variant="glass-primary" 
              size="lg" 
              onClick={handleTrainModel}
              className="animate-pulse-glow"
            >
              <Brain className="w-5 h-5" />
              Train Model ({selectedPosts.length} posts)
            </Button>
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