# UW Lost-and-Found App - Sprint 1

## Quick Start

### Installation

```bash
# Install dependencies
pip install -r requirements.txt
```

### Running the Application

```bash
cd src
python app.py
```

The application will start on `http://localhost:5000`

### Running Tests

```bash
# Run all tests
pytest tests/test_auth.py -v

# Run with coverage
pytest tests/test_auth.py --cov=src --cov-report=html
```

## API Endpoints

### Authentication

- `POST /auth/login` - Login (student/visitor/staff)
- `POST /auth/register` - Register visitor account
- `POST /auth/logout` - Logout
- `GET /auth/verify-session` - Verify session
- `GET /auth/me` - Get current user

### Health

- `GET /health` - Health check
- `GET /` - API information

## Default Test Account

- **Email:** admin@uwaterloo.ca
- **Password:** admin123
- **Role:** staff

⚠️ **Change this in production!**

## Documentation

See `docs/sprint1_authentication.md` for complete documentation.

