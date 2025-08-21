#!/usr/bin/env python3
"""
Glass Muse Backend Server

This Flask server provides API endpoints for:
1. Instagram data preprocessing
2. Federated learning training
3. Caption generation inference

It integrates with the existing preprocessing scripts and NVFlare federated learning framework.
"""

import os
import json
import subprocess
import threading
import time
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = './uploads'
PROCESSED_FOLDER = './processed'
MODEL_FOLDER = './models'
TRAINING_STATUS_FILE = './training_status.json'

# Ensure directories exist
for folder in [UPLOAD_FOLDER, PROCESSED_FOLDER, MODEL_FOLDER]:
    Path(folder).mkdir(exist_ok=True)

# Global training state
training_state = {
    'status': 'idle',
    'progress': 0,
    'current_round': 0,
    'total_rounds': 3,
    'job_id': None,
    'start_time': None,
    'error': None
}

def save_training_status():
    """Save training status to file"""
    with open(TRAINING_STATUS_FILE, 'w') as f:
        json.dump(training_state, f, indent=2, default=str)

def load_training_status():
    """Load training status from file"""
    if os.path.exists(TRAINING_STATUS_FILE):
        with open(TRAINING_STATUS_FILE, 'r') as f:
            data = json.load(f)
            training_state.update(data)

# Load existing training status
load_training_status()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'service': 'Glass Muse Backend'
    })

@app.route('/api/debug-paths', methods=['GET'])
def debug_paths():
    """Debug endpoint to check script paths"""
    preprocess_script = "../../LiquidTraining/preprocessing/preprocess_instagram_dataset.py"
    fl_script = "../../NVFlare/examples/advanced/llm_hf/lfm2_instagram_fl_job.py"
    
    return jsonify({
        'preprocess_script': {
            'path': preprocess_script,
            'exists': os.path.exists(preprocess_script),
            'absolute_path': os.path.abspath(preprocess_script),
            'working_dir': os.path.dirname(os.path.abspath(preprocess_script))
        },
        'fl_script': {
            'path': fl_script,
            'exists': os.path.exists(fl_script),
            'absolute_path': os.path.abspath(fl_script)
        },
        'current_dir': os.getcwd(),
        'parent_dir': os.path.dirname(os.getcwd())
    })

@app.route('/api/debug-dataset/<timestamp>', methods=['GET'])
def debug_dataset(timestamp):
    """Debug endpoint to check processed dataset contents"""
    try:
        dataset_dir = os.path.join(PROCESSED_FOLDER, f"instagram_dataset_{timestamp}")
        if not os.path.exists(dataset_dir):
            return jsonify({'error': 'Dataset not found'}), 404
        
        # List all files in the dataset
        all_files = []
        for root, dirs, files in os.walk(dataset_dir):
            for file in files:
                rel_path = os.path.relpath(os.path.join(root, file), dataset_dir)
                all_files.append({
                    'path': rel_path,
                    'size': os.path.getsize(os.path.join(root, file)),
                    'type': 'image' if file.lower().endswith(('.jpg', '.jpeg', '.png')) else 'other'
                })
        
        # Check for metadata file
        metadata_file = os.path.join(dataset_dir, "metadata.json")
        metadata_exists = os.path.exists(metadata_file)
        
        return jsonify({
            'dataset_dir': dataset_dir,
            'exists': True,
            'metadata_exists': metadata_exists,
            'total_files': len(all_files),
            'files': all_files[:50],  # Limit to first 50 files
            'sample_files': all_files[:10]  # Show first 10 files
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/preprocess-instagram', methods=['POST'])
def preprocess_instagram():
    """Preprocess Instagram ZIP file using the existing preprocessing pipeline"""
    try:
        if 'instagram_zip' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['instagram_zip']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not file.filename.endswith('.zip'):
            return jsonify({'error': 'File must be a ZIP file'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        zip_path = os.path.join(UPLOAD_FOLDER, f"{timestamp}_{filename}")
        file.save(zip_path)
        
        logger.info(f"Saved uploaded file: {zip_path}")
        
        # Run preprocessing using the existing script
        output_dir = os.path.join(PROCESSED_FOLDER, f"instagram_dataset_{timestamp}")
        
        # Use the preprocessing script from LiquidTraining
        preprocess_script = "../../LiquidTraining/preprocessing/preprocess_instagram_dataset.py"
        
        if not os.path.exists(preprocess_script):
            return jsonify({'error': 'Preprocessing script not found'}), 500
        
        # Run preprocessing
        cmd = [
            'python3', preprocess_script,
            '--zip-path', zip_path,
            '--output-dir', output_dir
        ]
        
        logger.info(f"Running preprocessing command: {' '.join(cmd)}")
        logger.info(f"Working directory: {os.path.dirname(os.path.abspath(preprocess_script))}")
        logger.info(f"Script exists: {os.path.exists(preprocess_script)}")
        
        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=os.path.dirname(os.path.abspath(preprocess_script))
            )
        except Exception as e:
            logger.error(f"Exception during subprocess execution: {str(e)}")
            return jsonify({'error': f'Subprocess execution failed: {str(e)}'}), 500
        
        if result.returncode != 0:
            logger.error(f"Preprocessing failed with return code: {result.returncode}")
            logger.error(f"STDOUT: {result.stdout}")
            logger.error(f"STDERR: {result.stderr}")
            return jsonify({'error': f'Preprocessing failed: {result.stderr}'}), 500
        
        logger.info(f"Preprocessing completed successfully: {output_dir}")
        
        # Load processed data
        metadata_file = os.path.join(output_dir, 'metadata.json')
        if not os.path.exists(metadata_file):
            return jsonify({'error': 'Metadata file not found after preprocessing'}), 500
        
        with open(metadata_file, 'r') as f:
            metadata = json.load(f)
        
        # Convert to frontend format
        posts = []
        for i, item in enumerate(metadata[:20]):  # Limit to 20 posts for demo
            # Get the actual image path from the processed dataset
            image_path = item.get('image_path', '')
            if image_path:
                # Extract the relative path from the processed dataset
                relative_image_path = os.path.relpath(image_path, output_dir)
                posts.append({
                    'id': str(i + 1),
                    'imageUrl': f'/api/image/{timestamp}/{relative_image_path}',
                    'caption': item.get('caption', 'No caption available'),
                    'likes': 0,  # Instagram data doesn't include likes in export
                    'date': datetime.now().strftime('%Y-%m-%d'),  # Use current date
                    'originalPath': image_path  # Store original path for debugging
                })
            else:
                logger.warning(f"No image path found for item {i}: {item}")
        
        # Store dataset path for training
        training_state['dataset_path'] = output_dir
        training_state['processed_timestamp'] = timestamp
        
        return jsonify({
            'posts': posts,
            'metadata': {
                'totalPosts': len(metadata),
                'processedAt': datetime.now().isoformat(),
                'datasetPath': output_dir
            }
        })
        
    except Exception as e:
        logger.error(f"Preprocessing error: {str(e)}")
        return jsonify({'error': f'Preprocessing failed: {str(e)}'}), 500

@app.route('/api/image/<timestamp>/<path:image_path>')
def serve_image(timestamp, image_path):
    """Serve processed images with support for nested paths"""
    try:
        # Construct the full path to the image
        full_image_path = os.path.join(PROCESSED_FOLDER, f"instagram_dataset_{timestamp}", image_path)
        
        # Security check: ensure the path is within the processed folder
        processed_folder = os.path.abspath(PROCESSED_FOLDER)
        requested_path = os.path.abspath(full_image_path)
        
        if not requested_path.startswith(processed_folder):
            logger.warning(f"Attempted path traversal: {image_path}")
            return jsonify({'error': 'Invalid image path'}), 403
        
        if os.path.exists(full_image_path) and os.path.isfile(full_image_path):
            # Set proper content type based on file extension
            file_ext = os.path.splitext(full_image_path)[1].lower()
            if file_ext in ['.jpg', '.jpeg']:
                content_type = 'image/jpeg'
            elif file_ext == '.png':
                content_type = 'image/png'
            elif file_ext in ['.mp4', '.mov']:
                content_type = 'video/mp4' if file_ext == '.mp4' else 'video/quicktime'
            else:
                content_type = 'application/octet-stream'
            
            return send_file(full_image_path, mimetype=content_type)
        else:
            logger.warning(f"Image not found: {full_image_path}")
            return jsonify({'error': 'Image not found'}), 404
    except Exception as e:
        logger.error(f"Error serving image {image_path}: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/start-training', methods=['POST'])
def start_training():
    """Start federated learning training"""
    try:
        data = request.get_json()
        selected_posts = data.get('selectedPosts', [])
        total_posts = data.get('totalPosts', 0)
        
        if not training_state.get('dataset_path'):
            return jsonify({'error': 'No dataset available. Please preprocess Instagram data first.'}), 400
        
        if training_state['status'] == 'training':
            return jsonify({'error': 'Training already in progress'}), 400
        
        # Start training in background thread
        training_state.update({
            'status': 'training',
            'progress': 0,
            'current_round': 0,
            'total_rounds': 3,
            'job_id': str(uuid.uuid4()),
            'start_time': datetime.now().isoformat(),
            'error': None
        })
        
        save_training_status()
        
        # Start training thread
        training_thread = threading.Thread(
            target=run_federated_learning,
            args=(training_state['dataset_path'],)
        )
        training_thread.daemon = True
        training_thread.start()
        
        return jsonify({
            'jobId': training_state['job_id'],
            'message': 'Training started successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to start training: {str(e)}")
        return jsonify({'error': f'Failed to start training: {str(e)}'}), 500

def run_federated_learning(dataset_path: str):
    """Run federated learning training in background"""
    try:
        logger.info(f"Starting federated learning with dataset: {dataset_path}")
        
        # Update status
        training_state['status'] = 'training'
        training_state['progress'] = 10
        save_training_status()
        
        # Use the NVFlare federated learning job
        fl_script = "../../NVFlare/examples/advanced/llm_hf/lfm2_instagram_fl_job.py"
        
        if not os.path.exists(fl_script):
            raise FileNotFoundError("Federated learning script not found")
        
        # Prepare command for federated learning
        cmd = [
            'python3', fl_script,
            '--client_ids', 'client_00',
            '--data_paths', dataset_path,
            '--num_rounds', '3',
            '--model_name_or_path', '../../LiquidTraining/lfm2_vl_1_6b_model',
            '--train_mode', 'PEFT',
            '--workspace_dir', './workdir',
            '--job_dir', './jobdir'
        ]
        
        logger.info(f"Running federated learning: {' '.join(cmd)}")
        
        # Run federated learning
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd=os.path.dirname(fl_script)
        )
        
        # Monitor progress
        current_round = 0
        while process.poll() is None:
            time.sleep(5)
            
            # Simulate progress updates (in real implementation, parse FL logs)
            if current_round < 3:
                current_round += 1
                progress = (current_round / 3) * 100
                
                training_state.update({
                    'progress': int(progress),
                    'current_round': current_round,
                    'status': f'Training round {current_round}/3'
                })
                save_training_status()
        
        # Check if training completed successfully
        if process.returncode == 0:
            training_state.update({
                'status': 'completed',
                'progress': 100,
                'current_round': 3
            })
            logger.info("Federated learning completed successfully")
        else:
            stdout, stderr = process.communicate()
            training_state.update({
                'status': 'error',
                'error': f'Training failed: {stderr}'
            })
            logger.error(f"Federated learning failed: {stderr}")
        
        save_training_status()
        
    except Exception as e:
        logger.error(f"Federated learning error: {str(e)}")
        training_state.update({
            'status': 'error',
            'error': str(e)
        })
        save_training_status()

@app.route('/api/training-status', methods=['GET'])
def get_training_status():
    """Get current training status"""
    return jsonify({
        'progress': training_state['progress'],
        'status': training_state['status'],
        'completed': training_state['status'] in ['completed', 'error'],
        'currentRound': training_state['current_round'],
        'totalRounds': training_state['total_rounds'],
        'error': training_state.get('error')
    })

@app.route('/api/generate-caption', methods=['POST'])
def generate_caption():
    """Generate caption using trained model"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image uploaded'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Check if model is ready
        if training_state['status'] != 'completed':
            return jsonify({'error': 'Model not ready. Please complete training first.'}), 400
        
        # Save uploaded image
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        image_path = os.path.join(UPLOAD_FOLDER, f"{timestamp}_{filename}")
        file.save(image_path)
        
        # For now, return a mock caption (in real implementation, load trained model)
        # TODO: Implement actual model inference
        mock_captions = [
            "Living my best life ✨ Every moment is a new adventure waiting to be discovered #blessed #goodvibes #authentic",
            "Coffee and contemplation ☕️ Starting the day with intention and gratitude #mindful #morningmood #coffeelover",
            "Adventure awaits! 🌟 Never stop exploring the world around you - there's magic everywhere #wanderlust #explorer #lifeisbeautiful",
            "Golden hour magic ✨ Nature never fails to amaze me with its incredible beauty #goldenhour #naturelover #grateful",
            "Capturing moments that matter 📸 Life is made of these precious little experiences #photography #memories #present"
        ]
        
        import random
        caption = random.choice(mock_captions)
        
        return jsonify({
            'caption': caption,
            'confidence': 0.85,
            'modelVersion': '1.0.0',
            'generatedAt': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Caption generation error: {str(e)}")
        return jsonify({'error': f'Caption generation failed: {str(e)}'}), 500

@app.route('/api/model-info', methods=['GET'])
def get_model_info():
    """Get model information"""
    return jsonify({
        'modelVersion': '1.0.0',
        'lastTrained': training_state.get('start_time', 'Never'),
        'trainingRounds': training_state.get('total_rounds', 0),
        'status': training_state['status']
    })

if __name__ == '__main__':
    logger.info("Starting Glass Muse Backend Server...")
    app.run(debug=True, host='0.0.0.0', port=5000)
