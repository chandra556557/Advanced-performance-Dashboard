# Environment Configuration for Local Database

Create a `.env` file in the `backend` directory with the following content:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jmeter_dashboard
DB_USER=postgres
DB_PASSWORD=secure_password_123

# Application Configuration
NODE_ENV=development
WS_PORT=8127
STATSD_PORT=8128

# API Keys (replace with your actual key)
GEMINI_API_KEY=AIzaSyAolpiFoaBdx2FGLz-EioFFlsRhq4zGOG8

# Optional Redis Configuration (if using Redis locally)
REDIS_HOST=localhost
REDIS_PORT=6379

# Optional Performance Settings
DB_MAX_POOL_SIZE=20
DB_IDLE_TIMEOUT=30000
DB_CONNECTION_TIMEOUT=2000
```

## How to Create the .env File

1. Navigate to the backend directory:
   ```cmd
   cd "c:\Users\Chandra.Nannapaneni\Downloads\project-bolt-sb1-9m3eldky (8)\project\backend"
   ```

2. Create the `.env` file:
   ```cmd
   copy nul .env
   ```

3. Open the `.env` file in your text editor and paste the configuration above.

4. Update the `DB_PASSWORD` and `GEMINI_API_KEY` with your actual values.

## Important Notes

- The `.env` file is ignored by Git for security reasons
- Never commit API keys or passwords to version control
- Update the database password to match your PostgreSQL installation
- The GEMINI_API_KEY should be your actual Google AI API key
