import type { AIProvider, Workflow } from './types';
import type { AIProviderId } from './types';

export const AI_PROVIDERS: Record<AIProviderId, AIProvider> = {
  google: {
    name: 'Google Gemini',
    icon: '✨',
    models: ['gemini-2.5-flash'],
    pricing: { input: 0.000125, output: 0.000375 },
    capabilities: ['text', 'multimodal', 'vision', 'reasoning'],
  },
  openai: {
      name: 'OpenAI',
      icon: '🤖',
      models: ['gpt-4', 'gpt-3.5-turbo'],
      pricing: { input: 0.01, output: 0.03 },
      capabilities: ['text', 'code'],
  },
  anthropic: {
      name: 'Anthropic',
      icon: '📚',
      models: ['claude-3-sonnet', 'claude-3-haiku'],
      pricing: { input: 0.00025, output: 0.00125 },
      capabilities: ['text', 'reasoning'],
  }
};

export const WORKFLOW_TEMPLATES: Omit<Workflow, 'id' | 'userId'>[] = [
  {
    name: 'Content Marketing Pipeline',
    description: 'Generate blog posts with social media content from a single topic.',
    category: 'Content Creation',
    config: {
      nodes: [
        { id: 'input', type: 'input', data: { label: 'Blog Topic', inputType: 'text' }, position: { x: 50, y: 200 } },
        { id: 'outline', type: 'ai', data: { label: 'Generate Outline', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Create a detailed blog post outline for the topic: {{input}}' }, position: { x: 300, y: 200 } },
        { id: 'content', type: 'ai', data: { label: 'Write Content', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Write a comprehensive, engaging, and SEO-friendly blog post using this outline: {{outline}}' }, position: { x: 550, y: 200 } },
        { id: 'social', type: 'ai', data: { label: 'Create Social Posts', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Create 3 distinct and engaging social media posts (for Twitter, LinkedIn, and Facebook) to promote this blog content: {{content}}' }, position: { x: 800, y: 200 } },
        { id: 'output', type: 'output', data: { label: 'Publish Ready', outputType: 'webhook' }, position: { x: 1050, y: 200 } }
      ],
      connections: [
        { from: 'input', to: 'outline' },
        { from: 'outline', to: 'content' },
        { from: 'content', to: 'social' },
        { from: 'social', to: 'output' }
      ]
    }
  },
  {
    name: 'Sentiment-Based Support Routing',
    description: 'Analyze customer inquiries and route them based on sentiment.',
    category: 'Customer Support',
    config: {
        nodes: [
            { id: 'ticket', type: 'input', data: { label: 'Support Ticket', inputType: 'email' }, position: { x: 50, y: 200 } },
            { id: 'analyze', type: 'ai', data: { label: 'Analyze Sentiment', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Analyze this customer inquiry and return only one word: POSITIVE, NEUTRAL, or NEGATIVE. Inquiry: {{ticket}}' }, position: { x: 300, y: 200 } },
            { id: 'logic', type: 'logic', data: { label: 'Is Urgent?', conditionType: 'contains', conditionValue: 'NEGATIVE' }, position: { x: 550, y: 200 } },
            { id: 'escalate', type: 'output', data: { label: 'Escalate to Senior Support', outputType: 'email' }, position: { x: 800, y: 100 } },
            { id: 'standard_reply', type: 'output', data: { label: 'Send Standard Reply', outputType: 'email' }, position: { x: 800, y: 300 } },
        ],
        connections: [
            { from: 'ticket', to: 'analyze' },
            { from: 'analyze', to: 'logic' },
            { from: 'logic', to: 'escalate', sourceHandle: 'true' },
            { from: 'logic', to: 'standard_reply', sourceHandle: 'false' },
        ]
    }
  },
  {
    name: 'Customer Support Assistant',
    description: 'Analyze customer inquiries and generate helpful responses.',
    category: 'Customer Support',
    config: {
      nodes: [
        { id: 'ticket', type: 'input', data: { label: 'Support Ticket', inputType: 'email' }, position: { x: 50, y: 200 } },
        { id: 'analyze', type: 'ai', data: { label: 'Analyze Inquiry', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Analyze the sentiment (positive, negative, neutral), identify the core issue, and determine the urgency (high, medium, low) of this customer support ticket: {{ticket}}' }, position: { x: 300, y: 200 } },
        { id: 'respond', type: 'ai', data: { label: 'Generate Response', provider: 'google', model: 'gemini-2.5-flash', prompt: 'Based on the following analysis, draft a polite, empathetic, and helpful response to the customer. Analysis: {{analyze}}' }, position: { x: 550, y: 200 } },
        { id: 'send', type: 'output', data: { label: 'Send Email', outputType: 'email' }, position: { x: 800, y: 200 } }
      ],
      connections: [
        { from: 'ticket', to: 'analyze' },
        { from: 'analyze', to: 'respond' },
        { from: 'respond', to: 'send' }
      ]
    }
  }
];