// API Service para ConectLove
const API_BASE_URL = 'http://localhost:3001/api'; // Ajuste para seu IP/servidor

interface ApiResponse<T = any> {
  ok: boolean;
  data?: T;
  error?: string;
}

interface LikeRequest {
  targetUserId: string;
  action: 'like' | 'pass';
}

interface LikeResponse {
  likeId: number;
  matched: boolean;
  matchId?: number;
  action: string;
}

interface Profile {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
  interests: string[];
  gender: 'Masculino' | 'Feminino' | 'Outro';
  seeking: string[];
  location: string;
  is_verified: boolean;
}

interface Match {
  id: number;
  user1_id: number;
  user2_id: number;
  match_name: string;
  match_email: string;
  match_user_id: number;
  created_at: string;
}

interface Message {
  id: number;
  match_id: number;
  sender_id: number;
  sender_name: string;
  content: string;
  created_at: string;
}

class ApiService {
  private userId: string | null = null;

  setUserId(userId: string) {
    this.userId = userId;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_BASE_URL}${endpoint}`;
      const headers = {
        'Content-Type': 'application/json',
        ...(this.userId && { 'x-user-id': this.userId }),
        ...options.headers,
      };

      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          ok: false,
          error: data.error || `HTTP ${response.status}`,
        };
      }

      return {
        ok: true,
        data,
      };
    } catch (error: any) {
      return {
        ok: false,
        error: error.message || 'Network error',
      };
    }
  }

  // Health check
  async checkHealth(): Promise<ApiResponse> {
    return this.request('/health');
  }

  async checkDatabaseHealth(): Promise<ApiResponse> {
    return this.request('/health/db');
  }

  // Likes
  async createLike(likeData: LikeRequest): Promise<ApiResponse<LikeResponse>> {
    return this.request('/likes', {
      method: 'POST',
      body: JSON.stringify(likeData),
    });
  }

  async getLikes(type: 'sent' | 'received' = 'sent'): Promise<ApiResponse<any[]>> {
    return this.request(`/likes?type=${type}`);
  }

  // Profiles
  async getProfiles(filters?: {
    gender?: string;
    seeking?: string;
    limit?: number;
  }): Promise<ApiResponse<Profile[]>> {
    const params = new URLSearchParams();
    if (filters?.gender) params.append('gender', filters.gender);
    if (filters?.seeking) params.append('seeking', filters.seeking);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    return this.request(`/users/profiles${queryString ? `?${queryString}` : ''}`);
  }

  async getUser(userId: string): Promise<ApiResponse<Profile>> {
    return this.request(`/users/${userId}`);
  }

  async updateUser(userId: string, data: Partial<Profile>): Promise<ApiResponse> {
    return this.request(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Matches
  async getMatches(): Promise<ApiResponse<Match[]>> {
    return this.request('/matches');
  }

  async getMatch(matchId: number): Promise<ApiResponse<Match>> {
    return this.request(`/matches/${matchId}`);
  }

  // Chats
  async getChats(): Promise<ApiResponse<any[]>> {
    return this.request('/chats');
  }

  async getMessages(matchId: number, page = 1, limit = 50): Promise<ApiResponse<Message[]>> {
    return this.request(`/chats/${matchId}/messages?page=${page}&limit=${limit}`);
  }

  async sendMessage(matchId: number, content: string): Promise<ApiResponse<Message>> {
    return this.request(`/chats/${matchId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }
}

// Instância singleton
export const apiService = new ApiService();

// Hook para usar o serviço no React
export const useApiService = () => {
  return apiService;
};

export default ApiService;
