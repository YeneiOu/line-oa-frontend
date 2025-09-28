// API service for communicating with the backend
export interface LoginResponse {
  success: boolean;
  token?: string;
  message?: string;
}

export interface BookingData {
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
}

export interface BookingResponse {
  success: boolean;
  bookingId?: string;
  message?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  lineUserId?: string;
}

class ApiService {
  private baseUrl = 'http://localhost:8080/api'; // Backend URL

  // LINE Login flow
  async exchangeCodeForToken(code: string): Promise<LoginResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/line/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      return { success: false, message: 'Network error' };
    }
  }

  // Get user profile
  async getUserProfile(token: string): Promise<UserProfile | null> {
    try {
      const response = await fetch(`${this.baseUrl}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  // Submit booking
  async submitBooking(bookingData: BookingData, token: string): Promise<BookingResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/booking`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookingData),
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error submitting booking:', error);
      return { success: false, message: 'Network error' };
    }
  }

  // Generate LINE login URL
  getLineLoginUrl(): string {
 
    const base = 'http://localhost:3000'
    const clientId = '2008191833'; // Replace with actual Channel ID
    const redirectUri = encodeURIComponent(`${base}/callback`);
    const state = Math.random().toString(36).substring(2, 15);
    
    // Store state for verification
    localStorage.setItem('line_login_state', state);
    
    return `https://access.line.me/oauth2/v2.1/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=profile%20openid`;
  }
}

export const apiService = new ApiService();
