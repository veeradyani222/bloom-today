const dotenv = require('dotenv');

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function googleClientId(env = process.env) {
  const value = env.GOOGLE_CLIENT_ID || '';
  if (!value && env.NODE_ENV === 'production') {
    throw new Error('Missing required environment variable: GOOGLE_CLIENT_ID');
  }
  return value;
}

const config = {
  port: Number(process.env.PORT || 8080),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5000',
  databaseUrl: required('DATABASE_URL'),
  googleClientId: googleClientId(),
  jwtSecret: required('APP_JWT_SECRET'),
  geminiApiKey:
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    '',
  // Vertex AI express-mode key (starts with "AQ."). Preferred when set.
  vertexApiKey: process.env.VERTEX_API_KEY || '',
  // The Vertex key only serves gemini-3-flash-preview / gemini-3.5-flash, so an old
  // GEMINI_MODEL (e.g. gemini-2.5-pro) must not override the model when it is used.
  geminiModel: process.env.VERTEX_API_KEY
    ? process.env.VERTEX_MODEL || 'gemini-3-flash-preview'
    : process.env.GEMINI_MODEL || 'gemini-2.5-pro',
};

if (!config.geminiApiKey && !config.vertexApiKey) {
  throw new Error('Missing required environment variable: VERTEX_API_KEY or GEMINI_API_KEY');
}

// ADK/GenAI SDK reads GEMINI_API_KEY (or GOOGLE_GENAI_API_KEY).
if (config.geminiApiKey) process.env.GEMINI_API_KEY = config.geminiApiKey;

module.exports = { config, _private: { googleClientId } };
