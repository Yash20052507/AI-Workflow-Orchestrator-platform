



import React, { useState, useCallback, useEffect } from 'react';
import { Zap, BarChart3, Workflow as WorkflowIcon, FileText, LogOut, Loader2, LayoutDashboard, AlertTriangle, FileCode, Shield } from 'lucide-react';
import type { TabId, Workflow, User } from './types';

import Dashboard from './components/Dashboard';
import WorkflowBuilder from './components/WorkflowBuilder';
import Templates from './components/Templates';
import Analytics from './components/Analytics';
import Compliance from './components/Compliance';
import Login from './components/Login';
import * as api from './services/geminiService';
import { supabase, SUPABASE_CREDENTIALS_SET } from './supabaseClient';
import { Session } from '@supabase/supabase-js';


interface TabInfo {
    id: TabId;
    label: string;
    icon: React.ElementType;
}

const CredentialsNotice: React.FC = () => {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-gray-100 font-sans p-4">
      <div className="w-full max-w-2xl bg-white shadow-xl rounded-2xl border border-gray-200 p-8 text-center">
        <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Configuration Required</h1>
        <p className="text-gray-600 mb-8">
          To run the application, you need to connect it to your Supabase backend.
        </p>
        <div className="text-left bg-gray-50 p-6 rounded-lg border border-gray-200 space-y-4">
          <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <FileCode className="w-6 h-6 text-blue-600" />
            Action Needed: Update Credentials
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-gray-600">
            <li>
              Open the file <code className="bg-gray-200 text-gray-800 font-mono text-sm px-1.5 py-1 rounded">supabaseClient.ts</code> in your editor.
            </li>
            <li>
              In that file, replace the placeholder values for <code className="bg-gray-200 text-gray-800 font-mono text-sm px-1.5 py-1 rounded">supabaseUrl</code> and <code className="bg-gray-200 text-gray-800 font-mono text-sm px-1.5 py-1 rounded">supabaseAnonKey</code> with your actual Supabase project credentials.
            </li>
             <li>
                <span className="text-xs block text-gray-500 mt-1">
                    You can find these keys in your Supabase project dashboard under <strong>Project Settings &gt; API</strong>.
                </span>
            </li>
            <li>
              Save the file. The application will automatically reload with your credentials.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  if (!SUPABASE_CREDENTIALS_SET) {
    return <CredentialsNotice />;
  }

  useEffect(() => {
    // Check for an active session when the app loads
    supabase!.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
    });

    // Listen for changes in auth state (login/logout)
    const { data: { subscription } } = supabase!.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserData = async (currentSession: Session) => {
     if (user && user.id === currentSession.user.id) return; // Already loaded

     setIsLoading(true);
     const appUser: User = {
        id: currentSession.user.id,
        email: currentSession.user.email!,
        name: currentSession.user.user_metadata.full_name || 'Demo User',
        avatar: currentSession.user.user_metadata.avatar_url || `https://i.pravatar.cc/100?u=${currentSession.user.email}`
     };
     setUser(appUser);
     try {
        const userWorkflows = await api.getWorkflows(appUser.id);
        setWorkflows(userWorkflows);
        if (userWorkflows.length > 0) {
            setSelectedWorkflow(userWorkflows[0]);
        }
     } catch (error: any) {
        console.error("Failed to load workflows:", error.message || error);
     } finally {
        setIsLoading(false);
     }
  };
  
  useEffect(() => {
    if (session) {
        loadUserData(session);
    } else {
        // Clear user data on logout
        setUser(null);
        setWorkflows([]);
        setSelectedWorkflow(null);
    }
  }, [session]);


  const handleLogin = () => {
    // This function is now just a trigger. The onAuthStateChange listener handles the logic.
    // We can set loading state here if desired.
    setIsLoading(true);
  };

  const handleLogout = async () => {
    await supabase!.auth.signOut();
    setUser(null);
    setWorkflows([]);
    setSelectedWorkflow(null);
    setActiveTab('dashboard');
  };

  const handleSaveWorkflow = async (workflowToSave: Workflow) => {
    try {
        const savedWorkflow = await api.saveWorkflow(workflowToSave);
        setWorkflows(currentWorkflows =>
            currentWorkflows.map(w => w.id === savedWorkflow.id ? savedWorkflow : w)
        );
        setSelectedWorkflow(savedWorkflow);
        alert('Workflow saved!');
    } catch (error: any) {
        console.error("Failed to save workflow:", error.message || error);
        alert('Error: Could not save workflow.');
    }
  };

  const handleSelectTemplate = useCallback(async (template: Omit<Workflow, 'id'|'userId'>) => {
    if (!user) return;
    const newWorkflowData = {
      ...template,
      name: `${template.name} (Copy)`,
    };
    try {
        const newWorkflow = await api.createWorkflow(user.id, newWorkflowData);
        setWorkflows(current => [...current, newWorkflow]);
        setSelectedWorkflow(newWorkflow);
        setActiveTab('builder');
    } catch (error: any) {
        console.error("Failed to create workflow from template:", error.message || error);
    }
  }, [user]);
  
  const handleCreateCustomWorkflow = useCallback(async () => {
    if (!user) return;
    const newWorkflowData = {
      name: 'Untitled Workflow',
      description: 'A new custom workflow.',
      category: 'Custom',
      config: {
        nodes: [],
        connections: [],
      },
    };
    try {
        const newWorkflow = await api.createWorkflow(user.id, newWorkflowData);
        setWorkflows(current => [...current, newWorkflow]);
        setSelectedWorkflow(newWorkflow);
        setActiveTab('builder');
    } catch (error: any) {
        console.error("Failed to create custom workflow:", error.message || error);
    }
  }, [user]);

  const handleSelectWorkflowFromDashboard = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setActiveTab('builder');
  };

  const TABS: TabInfo[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'builder', label: 'Workflow Builder', icon: WorkflowIcon },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'compliance', label: 'SOC 2 Compliance', icon: Shield },
  ];

  if (isLoading) {
      return (
          <div className="h-screen w-screen flex items-center justify-center bg-gray-100">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          </div>
      )
  }

  if (!session || !user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2.5 rounded-lg shadow-md">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">AI Workflow Orchestrator</h1>
              <p className="text-sm text-gray-500">Your Multi-AI Automation Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">{user.name}</p>
              <p className="text-xs text-gray-500">Free Plan</p>
            </div>
            <img 
              src={user.avatar} 
              alt="User Avatar" 
              className="w-10 h-10 rounded-full border-2 border-blue-500"
            />
            <button onClick={handleLogout} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full" title="Logout">
                <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 px-6">
        <div className="flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'builder' && !selectedWorkflow && workflows.length > 0) {
                    setSelectedWorkflow(workflows[0]);
                }
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 py-3 px-4 -mb-px border-b-2 text-sm font-semibold transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-t-md'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 overflow-hidden">
        {activeTab === 'dashboard' && <Dashboard workflows={workflows} onSelectWorkflow={handleSelectWorkflowFromDashboard} />}
        {activeTab === 'builder' && <WorkflowBuilder workflow={selectedWorkflow} onSave={handleSaveWorkflow} />}
        {activeTab === 'templates' && <Templates onSelectTemplate={handleSelectTemplate} onCreateCustom={handleCreateCustomWorkflow} />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'compliance' && <Compliance user={user} />}
      </main>
    </div>
  );
};

export default App;
