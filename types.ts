

export type TabId = 'dashboard' | 'builder' | 'templates' | 'analytics' | 'compliance';

export type AIProviderId = 'google' | 'openai' | 'anthropic';

export interface AIProvider {
  name: string;
  icon: string;
  models: string[];
  pricing: { input: number; output: number };
  capabilities: string[];
}

export type NodeType = 'input' | 'ai' | 'output' | 'logic';

export interface NodeData {
  label: string;
  // Input specific
  inputType?: 'text' | 'file' | 'email';
  // AI specific
  provider?: AIProviderId;
  model?: string;
  prompt?: string;
  // Output specific
  outputType?: 'webhook' | 'email';
  // Logic specific
  conditionType?: 'contains' | 'not_contains' | 'starts_with';
  conditionValue?: string;
}

export interface Node {
  id: string;
  type: NodeType;
  data: NodeData;
  position: { x: number; y: number };
}

export interface Connection {
  from: string;
  to: string;
  sourceHandle?: string; // For logic nodes ('true' or 'false')
}

export interface WorkflowConfig {
  nodes: Node[];
  connections: Connection[];
}

export interface Workflow {
  id:string;
  userId: string;
  name: string;
  description: string;
  category: string;
  config: WorkflowConfig;
  isActive?: boolean;
  isTemplate?: boolean;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

// This type represents the structure of the 'workflows' table in your Supabase database.
// It uses snake_case for column names, as is common in PostgreSQL.
export type WorkflowDbRow = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  config: Json; // Use the specific type for the Row for better type-safety.
  is_active: boolean | null;
  is_template: boolean | null;
  version: number | null;
  created_at: string;
  updated_at: string | null;
}


export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

export interface ExecutionResult {
  nodeId: string;
  status: ExecutionStatus;
  input?: DbJson;
  output?: DbJson;
  error?: string;
  cost?: number;
  duration?: number;
}

// For Realtime Communication from the backend
export interface ExecutionUpdate {
    type: 'node:update' | 'edge:active' | 'edge:inactive' | 'execution:complete' | 'execution:error';
    payload: ExecutionResult | { edgeId: string } | { error: string } | {};
}


export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

// Add a non-recursive version of Json for the Supabase schema definition
// to prevent "type instantiation is excessively deep" errors.
type DbJson =
  | string
  | number
  | boolean
  | null
  | { [key: string]: any }
  | any[];


// ===== Compliance Feature Types =====
export interface CompanyInfo {
  name: string;
  domain: string;
  industry: string;
  description: string;
}

export interface StepResult {
  title: string;
  description: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  output?: DbJson | null;
  error?: string | null;
}

export interface ComplianceRun {
  id: string;
  userId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  steps: StepResult[];
  companyInfo: CompanyInfo;
  createdAt: string;
  updatedAt: string | null;
}

// Define a type for your database schema. This gives you type safety.
export type Database = {
  public: {
    Tables: {
      workflows: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          category: string;
          config: DbJson;
          is_active: boolean | null;
          is_template: boolean | null;
          version: number | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          user_id: string;
          name: string;
          description: string;
          category: string;
          config: DbJson;
          is_active?: boolean | null;
          is_template?: boolean | null;
          version?: number | null;
        };
        Update: {
          name?: string;
          description?: string;
          category?: string;
          config?: DbJson;
          is_active?: boolean | null;
          is_template?: boolean | null;
          version?: number | null;
          updated_at?: string;
        };
      };
      executions: {
        Row: {
          id: string;
          user_id: string;
          workflow_id: string;
          status: 'running' | 'completed' | 'failed';
          initial_input: string | null;
          results: DbJson;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          user_id: string;
          workflow_id: string;
          status: 'running' | 'completed' | 'failed';
          initial_input?: string | null;
          results?: DbJson;
        };
        Update: {
          status?: 'running' | 'completed' | 'failed';
          results?: DbJson;
          updated_at?: string | null;
        };
      };
      compliance_runs: {
        Row: {
          id: string;
          user_id: string;
          status: 'pending' | 'running' | 'completed' | 'failed';
          steps: DbJson;
          company_info: DbJson;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          user_id: string;
          status: 'pending' | 'running' | 'completed' | 'failed';
          steps: DbJson;
          company_info: DbJson;
        };
        Update: {
          status?: 'pending' | 'running' | 'completed' | 'failed';
          steps?: DbJson;
          updated_at?: string | null;
        };
      };
    };
    Functions: {
      'execute-workflow': {
        Args: {
          workflowId: string,
          initialInput: string,
        },
        Returns: {
          executionId: string,
        },
      },
    };
  };
};