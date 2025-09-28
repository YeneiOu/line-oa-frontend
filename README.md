# LINE OA Frontend - Vue.js Application

A modern Vue.js 3 frontend application that implements LINE Official Account integration for booking notifications. This application follows the sequence diagram flow for LINE authentication and booking management.

## Features

- **LINE Login Integration**: Secure authentication using LINE OAuth 2.0
- **Booking System**: Complete booking form with validation
- **Real-time Notifications**: LINE push messages for booking confirmations
- **Responsive Design**: Modern UI that works on all devices
- **State Management**: Pinia for centralized state management
- **TypeScript Support**: Full TypeScript integration for type safety

## Architecture

The application implements a two-part flow:

### Part 1: LINE Account Connection (One-time setup)
1. User clicks "Login with LINE"
2. Redirect to LINE authentication
3. User authorizes the application
4. Callback with authorization code
5. Exchange code for access token
6. Retrieve user profile and LINE User ID
7. Store user information

### Part 2: Booking and Notifications (Every booking)
1. User fills booking form
2. Submit booking data to backend
3. Backend saves booking and retrieves LINE User ID
4. Send push notification via LINE
5. User receives notification in LINE app
6. Display success message

## Setup Instructions

### Prerequisites
- Node.js 18+ or Bun
- LINE Developer Account
- Backend API server (Go/Node.js/etc.)

### Installation

1. **Clone and install dependencies:**
```bash
cd line-oa-frontend
bun install
```

2. **Configure LINE Channel:**
   - Create a LINE Login channel at [LINE Developers Console](https://developers.line.biz/)
   - Get your Channel ID
   - Set callback URL: `http://localhost:5173/callback`

3. **Update API configuration:**
   Edit `src/services/api.ts`:
   ```typescript
   const clientId = 'YOUR_LINE_CHANNEL_ID'; // Replace with actual Channel ID
   private baseUrl = 'http://localhost:8080/api'; // Your backend URL
   ```

4. **Start development server:**
```bash
bun run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── LineLogin.vue      # LINE authentication component
│   └── BookingForm.vue    # Booking form component
├── stores/
│   └── auth.ts           # Pinia store for authentication
├── services/
│   └── api.ts            # API service for backend communication
├── views/
│   ├── Home.vue          # Main application view
│   └── Callback.vue      # LINE OAuth callback handler
├── router/
│   └── index.ts          # Vue Router configuration
└── main.ts               # Application entry point
```

## Backend Requirements

The frontend expects a backend API with the following endpoints:

- `POST /api/auth/line/callback` - Exchange authorization code for token
- `GET /api/user/profile` - Get user profile
- `POST /api/booking` - Submit booking data

## Environment Variables

For production deployment, consider using environment variables:

```env
VITE_LINE_CHANNEL_ID=your_channel_id
VITE_API_BASE_URL=your_backend_url
```

## Building for Production

```bash
bun run build
```

The built files will be in the `dist/` directory.

## Technologies Used

- **Vue.js 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **Vue Router** - Client-side routing
- **Pinia** - State management
- **LINE Login API** - Authentication
- **LINE Messaging API** - Push notifications

## LINE Integration Details

### Authentication Flow
1. Generate LINE login URL with state parameter
2. Handle OAuth callback with authorization code
3. Exchange code for access token
4. Retrieve user profile including LINE User ID

### Notification Flow
1. Store LINE User ID during authentication
2. Use Channel Access Token for API calls
3. Send push messages to specific LINE User ID
4. Handle delivery status and errors

## Development Notes

- The application uses mock LINE icons/logos (replace with official assets)
- Error handling is implemented for network failures
- Loading states provide user feedback
- Form validation ensures data integrity
- Responsive design works on mobile devices

## Security Considerations

- State parameter validation prevents CSRF attacks
- Tokens are stored securely in localStorage
- API calls include proper authentication headers
- Input validation prevents XSS attacks

## Support

For LINE API documentation, visit:
- [LINE Login API](https://developers.line.biz/en/docs/line-login/)
- [LINE Messaging API](https://developers.line.biz/en/docs/messaging-api/)

## License

This project is for demonstration purposes only.
