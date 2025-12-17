# API Services

This directory contains centralized API services for the application.

## Structure

```
services/
├── api.config.ts      # Base API configuration, endpoints, and utilities
├── auth.service.ts    # Authentication-related API calls
└── index.ts          # Main export file
```

## Usage

### Authentication Service

```typescript
import { authService } from '../services';

// Login
try {
  const { user, token } = await authService.login({
    username: 'john',
    password: 'password123'
  });
  console.log('Logged in:', user);
} catch (error) {
  if (error instanceof ApiError) {
    console.error('API Error:', error.message);
  }
}

// Logout
await authService.logout();

// Refresh token
const newToken = await authService.refreshToken();
```

### Making Custom API Requests

```typescript
import { apiRequest, API_ENDPOINTS } from '../services';

// GET request
const data = await apiRequest('/api/users');

// POST request
const newUser = await apiRequest('/api/users', {
  method: 'POST',
  body: JSON.stringify({ name: 'John Doe' })
});
```

## Configuration

Set the API base URL in your `.env.local` file:

```
VITE_API_BASE_URL=http://localhost:8282
```

If not set, it defaults to `http://localhost:8282`.

## Error Handling

All API services throw `ApiError` instances for failed requests:

```typescript
import { ApiError } from '../services';

try {
  await authService.login(credentials);
} catch (error) {
  if (error instanceof ApiError) {
    console.error('Status:', error.statusCode);
    console.error('Message:', error.message);
    console.error('Data:', error.data);
  }
}
```

## Adding New Services

1. Create a new file in the `services/` directory (e.g., `user.service.ts`)
2. Import the necessary utilities from `api.config.ts`
3. Define your service functions
4. Export your service in `index.ts`

Example:

```typescript
// user.service.ts
import { apiRequest, API_ENDPOINTS } from './api.config';

export const userService = {
  async getUsers() {
    return apiRequest(API_ENDPOINTS.USERS.LIST);
  },
  
  async createUser(userData: any) {
    return apiRequest(API_ENDPOINTS.USERS.CREATE, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }
};

// index.ts
export * from './user.service';
export { userService } from './user.service';
```
