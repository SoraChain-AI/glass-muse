# Glass Muse - Instagram Caption Generator with Federated Learning

Glass Muse is a modern web application that generates personalized Instagram captions using AI models trained on your own Instagram data through federated learning. This system integrates three main components:

1. **Frontend (React + TypeScript)** - Beautiful glass-morphism UI for user interaction
2. **Backend (Flask)** - API server that coordinates all operations
3. **AI Pipeline** - Instagram data preprocessing and federated learning training

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│   Frontend      │    │   Backend API    │    │   AI Pipeline       │
│   (React)       │◄──►│   (Flask)        │◄──►│   (Python Scripts)  │
│                 │    │                  │    │                     │
│ • File Upload   │    │ • File Handling  │    │ • Instagram Data    │
│ • Data Gallery  │    │ • API Endpoints  │    │   Preprocessing     │
│ • Training UI   │    │ • Training Mgmt  │    │ • Federated        │
│ • Inference     │    │ • Status Updates │    │   Learning          │
└─────────────────┘    └──────────────────┘    └─────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- Instagram data export ZIP file

### 1. Start the Backend Server

```bash
cd glass-muse/backend
chmod +x start_server.sh
./start_server.sh
```

The backend server will start at `http://localhost:5000`

### 2. Start the Frontend

```bash
cd glass-muse
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 3. Use the Application

1. **Upload Instagram Data**: Upload your Instagram data export ZIP file
2. **Review Data**: Browse through your processed Instagram posts
3. **Train Model**: Select posts and start federated learning training
4. **Generate Captions**: Upload images to get personalized captions

## 📁 Project Structure

```
glass-muse/
├── src/                    # Frontend React components
│   ├── components/        # UI components
│   │   ├── AuthSection.tsx      # File upload interface
│   │   ├── DataGallery.tsx      # Data review and training
│   │   └── InferenceSection.tsx # Caption generation
│   └── api/               # API service layer
│       └── backend.ts     # Backend API client
├── backend/               # Flask backend server
│   ├── app.py            # Main Flask application
│   ├── requirements.txt  # Python dependencies
│   └── start_server.sh   # Server startup script
└── README_INTEGRATION.md # This file
```

## 🔧 Backend API Endpoints

### Core Endpoints

- `POST /api/preprocess-instagram` - Process Instagram ZIP file
- `POST /api/start-training` - Start federated learning training
- `GET /api/training-status` - Get training progress
- `POST /api/generate-caption` - Generate caption from image
- `GET /api/model-info` - Get model status and information
- `GET /api/health` - Health check

### Data Flow

1. **Preprocessing**: ZIP file → Python preprocessing script → Processed dataset
2. **Training**: Dataset → NVFlare federated learning → Trained model
3. **Inference**: Image → Trained model → Generated caption

## 🧠 AI Pipeline Integration

### Instagram Data Preprocessing

The system uses the existing preprocessing pipeline from `LiquidTraining/preprocessing/`:

```python
# Backend automatically calls:
python3 preprocess_instagram_dataset.py \
  --zip-path <uploaded_file> \
  --output-dir <processed_dataset>
```

### Federated Learning Training

Training is handled by the NVFlare framework using the existing job configuration:

```python
# Backend automatically calls:
python3 lfm2_instagram_fl_job.py \
  --client_ids client_00 \
  --data_paths <processed_dataset> \
  --num_rounds 3 \
  --model_name_or_path <lfm2_model_path> \
  --train_mode PEFT
```

### Model Inference

Once training is complete, the system can generate captions using the trained model (currently returns mock results for demonstration).

## 🔄 Training Workflow

1. **Data Upload**: User uploads Instagram ZIP file
2. **Preprocessing**: Backend runs preprocessing script
3. **Data Review**: Frontend displays processed posts
4. **Training Initiation**: User selects posts and starts training
5. **Federated Learning**: Backend runs NVFlare training job
6. **Progress Monitoring**: Frontend polls training status
7. **Completion**: Model is ready for inference

## 🎯 Key Features

- **Glass-morphism UI**: Modern, beautiful interface with glass effects
- **Real-time Progress**: Live updates during preprocessing and training
- **Federated Learning**: Privacy-preserving AI training
- **Instagram Integration**: Direct support for Instagram data exports
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Development

### Frontend Development

```bash
cd glass-muse
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend Development

```bash
cd glass-muse/backend
source venv/bin/activate
python3 app.py       # Run Flask server directly
```

### API Testing

Test the backend endpoints:

```bash
# Health check
curl http://localhost:5000/api/health

# Get model info
curl http://localhost:5000/api/model-info
```

## 🔍 Troubleshooting

### Common Issues

1. **Preprocessing Script Not Found**
   - Ensure the path to `LiquidTraining/preprocessing/` is correct
   - Check that the preprocessing script exists and is executable

2. **Federated Learning Fails**
   - Verify NVFlare is properly installed
   - Check that the LFM2 model path exists
   - Review backend logs for detailed error messages

3. **Frontend Can't Connect to Backend**
   - Ensure backend server is running on port 5000
   - Check CORS configuration
   - Verify API endpoint URLs

### Logs

- **Backend logs**: Check console output when running `start_server.sh`
- **Training logs**: Check `workdir/` and `jobdir/` directories
- **Frontend logs**: Check browser developer console

## 🚧 Future Enhancements

- [ ] Real model inference integration
- [ ] Multiple model support
- [ ] Advanced training configurations
- [ ] User authentication and data persistence
- [ ] Batch caption generation
- [ ] Model performance metrics

## 📚 Additional Resources

- [Instagram Data Export Guide](https://help.instagram.com/181231772500920)
- [NVFlare Documentation](https://nvflare.readthedocs.io/)
- [LFM2 Model Information](https://github.com/OpenGVLab/LFM2)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Note**: This is a demonstration system that integrates existing components. The inference currently returns mock results. For production use, implement actual model loading and inference using the trained federated learning model.
