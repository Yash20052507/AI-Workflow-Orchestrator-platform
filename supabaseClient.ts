

import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// IMPORTANT: Replace with your actual Supabase Project URL and Anon Key
const supabaseUrl = 'https://tbwiebpeowpagcfrbnkl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRid2llYnBlb3dwYWdjZnJibmtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3Mjc1NTcsImV4cCI6MjA2OTMwMzU1N30.iQkf4MEXsBzqIwJMvR-AHSIxJXD29uE9u3_U80ccnx0';

// This flag is used by the app to check if credentials have been set.
export const SUPABASE_CREDENTIALS_SET = supabaseUrl && supabaseAnonKey && !supabaseUrl.startsWith('YOUR_') && !supabaseAnonKey.startsWith('YOUR_');

// Conditionally initialize the client to prevent the app from crashing if credentials are not set.
// The main App component will check the SUPABASE_CREDENTIALS_SET flag and show a notice.
export const supabase = SUPABASE_CREDENTIALS_SET
    ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
        db: {
          schema: 'public', // Explicitly define the schema to prevent cache issues.
        },
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
        // Add global error handling for schema cache issues
        global: {
          headers: {
            'X-Client-Info': 'ai-workflow-orchestrator@1.0.0',
          },
        },
      })
    : null;

// Helper function to handle Supabase errors
export const handleSupabaseError = (error: any, context: string = '') => {
  // Improved logging to show the actual error message and details.
  console.error(`Supabase Error [${context}]: ${error.message}`, {
    details: error.details,
    code: error.code,
    hint: error.hint,
  });

  // The automatic schema refresh was unreliable and hid the root cause.
  // It's better to log a clear message guiding the developer to fix the underlying issue.
  if (error.message?.includes('schema cache') || error.message?.includes('failed to find') || error.message?.includes('violates row-level security policy')) {
    console.warn(
`******************************
Potential Mismatch or RLS Issue Detected!
This error often means:
1. A table/column is misspelled or missing from your database.
2. Your database schema doesn't match your TypeScript types in 'types.ts'.
3. A Row-Level Security (RLS) policy is preventing this operation.
Please review your Supabase dashboard (schema and RLS policies) and local type definitions.
******************************`
    );
  }
  
  return {
    error: true,
    message: error.message || 'An unknown error occurred',
    details: error,
  };
};

// Helper function to test database connection
export const testDatabaseConnection = async () => {
  if (!supabase) {
    return { success: false, error: 'Supabase client not initialized' };
  }

  try {
    // Test basic connection
    const { data, error } = await supabase.from('workflows').select('count').limit(1);
    
    if (error) {
      return { 
        success: false, 
        error: error.message,
        suggestion: 'Check if your database tables exist and RLS policies are set up correctly'
      };
    }
    
    return { success: true, message: 'Database connection successful' };
  } catch (err: any) {
    return { 
      success: false, 
      error: err.message,
      suggestion: 'Verify your Supabase credentials and database setup'
    };
  }
};
