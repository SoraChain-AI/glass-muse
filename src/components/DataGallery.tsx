import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Brain, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
  const [trainingStatus, setTrainingStatus] = useState('');
  const { toast } = useToast();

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

  const handleTrainModel = async () => {
    if (selectedPosts.length === 0) {
      toast({
        title: "No posts selected",
        description: "Please select at least one post to train the model.",
        variant: "destructive",
      });
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);
    setTrainingStatus('Initializing federated learning...');

    try {
      // Start federated learning training
      const response = await fetch('/api/start-training', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedPosts: selectedPosts,
          totalPosts: posts.length,
        }),
      });

      if (!response.ok) {
        throw new Error(`Training failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Start progress monitoring
      const progressInterval = setInterval(async () => {
        try {
          const statusResponse = await fetch('/api/training-status');
          if (statusResponse.ok) {
            const status = await statusResponse.json();
            setTrainingProgress(status.progress || 0);
            setTrainingStatus(status.status || 'Training in progress...');
            
            if (status.progress >= 100 || status.completed) {
              clearInterval(progressInterval);
              setIsTraining(false);
              setTrainingStatus('Training completed successfully!');
              
              toast({
                title: "Training completed!",
                description: "Your personalized caption model is ready for inference.",
              });
              
              onTrainingComplete();
            }
          }
        } catch (error) {
          console.error('Failed to get training status:', error);
        }
      }, 2000);

      // Set a timeout to prevent infinite waiting
      setTimeout(() => {
        clearInterval(progressInterval);
        if (isTraining) {
          setIsTraining(false);
          setTrainingStatus('Training timeout - please check server logs');
          toast({
            title: "Training timeout",
            description: "Training took longer than expected. Please check the server status.",
            variant: "destructive",
          });
        }
      }, 300000); // 5 minutes timeout

    } catch (error) {
      console.error('Training failed:', error);
      setIsTraining(false);
      setTrainingStatus('Training failed');
      toast({
        title: "Training failed",
        description: "Failed to start federated learning training. Please try again.",
        variant: "destructive",
      });
    }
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
            Select posts to train your personalized caption model using federated learning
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
              Start Federated Learning Training ({selectedPosts.length} posts)
            </Button>
          )}

          {isTraining && (
            <div className="glass-card p-4 animate-slide-up">
              <div className="flex items-center gap-3 mb-3">
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
                <span className="font-medium text-glass">Training Model...</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden mb-3">
                <div 
                  className="h-full bg-gradient-primary transition-all duration-300 rounded-full"
                  style={{ width: `${trainingProgress}%` }}
                />
              </div>
              <p className="text-sm text-glass-muted mb-2">
                {Math.round(trainingProgress)}% complete
              </p>
              <p className="text-xs text-glass-muted">
                {trainingStatus}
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