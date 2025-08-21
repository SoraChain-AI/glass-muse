// Backend API service for Glass Muse Instagram Caption Generator

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

export interface PreprocessingResult {
  posts: Array<{
    id: string;
    imageUrl: string;
    caption: string;
    likes: number;
    date: string;
  }>;
  metadata: {
    totalPosts: number;
    processedAt: string;
    datasetPath: string;
  };
}

export interface TrainingStatus {
  progress: number;
  status: string;
  completed: boolean;
  currentRound?: number;
  totalRounds?: number;
  error?: string;
}

export interface CaptionResult {
  caption: string;
  confidence: number;
  modelVersion: string;
  generatedAt: string;
}

export class BackendAPI {
  private static async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Instagram data preprocessing
  static async preprocessInstagram(zipFile: File): Promise<PreprocessingResult> {
    const formData = new FormData();
    formData.append('instagram_zip', zipFile);

    const response = await fetch(`${API_BASE_URL}/api/preprocess-instagram`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Preprocessing failed: ${response.statusText}`);
    }

    return await response.json();
  }

  // Start federated learning training
  static async startTraining(selectedPosts: string[], totalPosts: number): Promise<{ jobId: string }> {
    return this.makeRequest<{ jobId: string }>('/api/start-training', {
      method: 'POST',
      body: JSON.stringify({
        selectedPosts,
        totalPosts,
      }),
    });
  }

  // Get training status
  static async getTrainingStatus(): Promise<TrainingStatus> {
    return this.makeRequest<TrainingStatus>('/api/training-status');
  }

  // Generate caption using trained model
  static async generateCaption(imageFile: File): Promise<CaptionResult> {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch(`${API_BASE_URL}/api/generate-caption`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Caption generation failed: ${response.statusText}`);
    }

    return await response.json();
  }

  // Get model information
  static async getModelInfo(): Promise<{
    modelVersion: string;
    lastTrained: string;
    trainingRounds: number;
    status: 'ready' | 'training' | 'error';
  }> {
    return this.makeRequest('/api/model-info');
  }

  // Health check
  static async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest('/api/health');
  }
}

// Export individual functions for convenience
export const {
  preprocessInstagram,
  startTraining,
  getTrainingStatus,
  generateCaption,
  getModelInfo,
  healthCheck,
} = BackendAPI;
