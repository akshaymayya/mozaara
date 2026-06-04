// packages/sdk/api.ts

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ApiClientOptions extends RequestInit {
  tenantSubdomain?: string;
}

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async fetch<T>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
    const headers = new Headers(options.headers);
    if (options.tenantSubdomain) {
      headers.set('X-Tenant-Subdomain', options.tenantSubdomain);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getReits(tenantSubdomain: string = 'global') {
    return this.fetch<any[]>('/api/v1/public/reits', { tenantSubdomain });
  }

  async getYieldTrends(tenantSubdomain: string = 'global') {
    return this.fetch<any[]>('/api/v1/public/yield-trends', { tenantSubdomain });
  }
  
  async getArticles(city?: string, category?: string) {
    const query = new URLSearchParams();
    if (city) query.append('city', city);
    if (category) query.append('category', category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    // Call legacy newsletter api which is now mounted properly
    return this.fetch<any[]>(`/api/newsletter${qs}`);
  }

  async searchProperties(params: { q?: string, city?: string, grade?: string, type?: string }) {
    const query = new URLSearchParams();
    if (params.q) query.append('q', params.q);
    if (params.city && params.city !== 'all') query.append('city', params.city);
    if (params.grade && params.grade !== 'all') query.append('grade', params.grade);
    if (params.type && params.type !== 'all') query.append('type', params.type);
    
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.fetch<any[]>(`/api/v1/public/search${qs}`);
  }

  async subscribeNewsletter(email: string, city_interest: string[]) {
    return this.fetch<any>(`/api/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, city_interest }),
    });
  }
}

export const apiClient = new ApiClient();
