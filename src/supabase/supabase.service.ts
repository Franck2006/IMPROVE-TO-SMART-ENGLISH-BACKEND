import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  public client: SupabaseClient;

  private readonly supabaseUrl: string;
  private readonly supabaseKey: string;
  readonly mediaBucket: string;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    const mediaBucket = process.env.BUCKET_NAME;

    if (!supabaseUrl || !supabaseKey || !mediaBucket) {
      throw new Error('SUPABASE_URL, SUPABASE_ANON_KEY, and BUCKET_NAME must be set');
    }

    this.supabaseUrl = supabaseUrl;
    this.supabaseKey = supabaseKey;
    this.mediaBucket = mediaBucket;
    this.client = this.createClient();
  }

  createClient(accessToken?: string): SupabaseClient {
    return createClient(this.supabaseUrl, this.supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      ...(accessToken
        ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
        : {}),
    });
  }

}
