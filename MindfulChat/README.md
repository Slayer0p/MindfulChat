# Mental Health Companion App

A full-stack mental health application with AI-powered chat support and mood tracking features.

## 🏗️ Project Structure

- **Backend**: Django REST API (`Mental_Health/`)
- **Frontend**: React + TypeScript + Tailwind CSS (`heartfelt-huddle-ui-main/`)

## 🚀 Quick Start

### Backend Setup

1. **Navigate to Django project**:
   ```bash
   cd Mental_Health
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Create .env file**:
   ```bash
   # Create .env file in Mental_Health directory
   SECRET_KEY=your-secret-key-here
   DEBUG=True
   HF_TOKEN=your-hugging-face-token-here
   DATABASE_URL=sqlite:///db.sqlite3
   CORS_ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8000
   ```

5. **Run migrations**:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. **Create superuser** (optional):
   ```bash
   python manage.py createsuperuser
   ```

7. **Start Django server**:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Navigate to React project**:
   ```bash
   cd heartfelt-huddle-ui-main
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `Mental_Health` directory:

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
HF_TOKEN=your-hugging-face-token
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### API Endpoints

- **Chat**: `POST /api/chat/`
- **Mood Tracking**: `POST /api/mood/`
- **Get Moods**: `GET /api/mood/<user_id>/`
- **Authentication**: `POST /auth/jwt/create/`

## 🐛 Issues Fixed

1. ✅ URL configuration conflicts resolved
2. ✅ Missing dependencies added
3. ✅ Environment variables configured
4. ✅ CORS settings improved
5. ✅ Model relationships fixed
6. ✅ Frontend-backend URL consistency
7. ✅ Error handling improved
8. ✅ Code quality issues resolved

## 🔒 Security Notes

- Change the default secret key in production
- Set `DEBUG=False` in production
- Configure proper CORS origins for production
- Use environment variables for sensitive data

## 📝 TODO

- [ ] Add token refresh mechanism
- [ ] Implement proper error handling UI
- [ ] Add loading states
- [ ] Create production deployment guide
- [ ] Add comprehensive testing
- [ ] Implement offline functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
