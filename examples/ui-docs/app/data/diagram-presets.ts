import type { DiagramSpec } from '@/extensions/diagram/schema';

export interface DiagramPreset {
  index: string;
  id: string;
  category: 'architecture' | 'workflow' | 'structure' | 'algorithms' | 'analytics';
  nameZh: string;
  nameEn: string;
  noteEn: string;
  spec: DiagramSpec;
}

export const DIAGRAM_PRESETS: DiagramPreset[] = [
  // 01–06 Architecture
  {
    index: '01',
    id: 'diag-01-hierarchical',
    category: 'architecture',
    nameZh: '层级架构图',
    nameEn: 'Hierarchical Architecture',
    noteEn: 'Module hierarchy, top-down dependencies, and system structure.',
    spec: {
      layout: 'hierarchy',
      nodes: [
        { id: 'ui', label: 'User Interface', sub: 'React · TypeScript', tone: 'neutral' },
        { id: 'rt', label: 'Agent Runtime', sub: 'Orchestration Engine', tone: 'blue' },
        { id: 'model', label: 'Model', sub: 'Inference', tone: 'purple' },
        { id: 'tools', label: 'Tools', sub: 'Execution', tone: 'purple' },
        { id: 'mem', label: 'Memory', sub: 'Context', tone: 'purple' },
      ],
      edges: [
        { from: 'ui', to: 'rt', arrow: 'none' },
        { from: 'rt', to: 'model', arrow: 'none' },
        { from: 'rt', to: 'tools', arrow: 'none' },
        { from: 'rt', to: 'mem', arrow: 'none' },
      ],
    },
  },
  {
    index: '02',
    id: 'diag-02-layered',
    category: 'architecture',
    nameZh: '分层架构图',
    nameEn: 'Layered Architecture',
    noteEn: 'Software layers, frontend/backend stack, and clean boundaries.',
    spec: {
      layout: 'stack',
      nodes: [
        { id: 'l1', badge: '01', label: 'Presentation Layer', sub: 'React · Streamdown · UI', tone: 'neutral' },
        { id: 'l2', badge: '02', label: 'Application Layer', sub: 'FastAPI · REST · SSE', tone: 'blue' },
        { id: 'l3', badge: '03', label: 'Agent Layer', sub: 'Planning · Reasoning · Tools', tone: 'purple' },
        { id: 'l4', badge: '04', label: 'Infrastructure Layer', sub: 'PostgreSQL · Redis · Vector DB', tone: 'green' },
      ],
    },
  },
  {
    index: '03',
    id: 'diag-03-modular',
    category: 'architecture',
    nameZh: '模块分组架构图',
    nameEn: 'Modular Architecture',
    noteEn: 'Subsystem boundary grouping for Agent Harness or microservices.',
    spec: {
      layout: 'hierarchy',
      groups: [{ id: 'harness', label: 'Agent Harness', style: 'dashed', columns: 2 }],
      nodes: [
        { id: 'gw', label: 'API Gateway', tone: 'blue' },
        { id: 'planner', label: 'Task Planner', group: 'harness', tone: 'purple' },
        { id: 'ctx', label: 'Context Manager', group: 'harness', tone: 'purple' },
        { id: 'tool', label: 'Tool Orchestrator', group: 'harness', tone: 'purple' },
        { id: 'mem', label: 'Memory Manager', group: 'harness', tone: 'purple' },
        { id: 'llm', label: 'LLM', tone: 'green' },
        { id: 'tools', label: 'Tools', tone: 'green' },
        { id: 'kb', label: 'Knowledge', tone: 'green' },
      ],
      edges: [
        { from: 'gw', to: 'harness', arrow: 'none' },
        { from: 'harness', to: 'llm', arrow: 'none' },
        { from: 'harness', to: 'tools', arrow: 'none' },
        { from: 'harness', to: 'kb', arrow: 'none' },
      ],
    },
  },
  {
    index: '04',
    id: 'diag-04-microservices',
    category: 'architecture',
    nameZh: '微服务拓扑图',
    nameEn: 'Microservices Topology',
    noteEn: 'Distributed backend services paired with dedicated data stores.',
    spec: {
      layout: 'hierarchy',
      nodes: [
        { id: 'client', label: 'Client', tone: 'neutral' },
        { id: 'gw', label: 'API Gateway / Load Balancer', tone: 'blue' },
        { id: 'auth', label: 'Auth Service', tone: 'purple' },
        { id: 'agent', label: 'Agent Service', tone: 'blue' },
        { id: 'task', label: 'Task Service', tone: 'amber' },
        { id: 'db1', label: 'User DB', shape: 'cylinder', tone: 'green' },
        { id: 'db2', label: 'Vector DB', shape: 'cylinder', tone: 'green' },
        { id: 'db3', label: 'Task DB', shape: 'cylinder', tone: 'green' },
      ],
      edges: [
        { from: 'client', to: 'gw', arrow: 'none' },
        { from: 'gw', to: 'auth', arrow: 'none' },
        { from: 'gw', to: 'agent', arrow: 'none' },
        { from: 'gw', to: 'task', arrow: 'none' },
        { from: 'auth', to: 'db1', arrow: 'none' },
        { from: 'agent', to: 'db2', arrow: 'none' },
        { from: 'task', to: 'db3', arrow: 'none' },
      ],
    },
  },
  {
    index: '05',
    id: 'diag-05-hub-spoke',
    category: 'architecture',
    nameZh: '中心辐射架构图',
    nameEn: 'Hub-and-Spoke',
    noteEn: 'Central runtime connected to satellite models, tools, and services.',
    spec: {
      layout: 'radial',
      nodes: [
        { id: 'hub', label: 'Agent', sub: 'Runtime', shape: 'circle', tone: 'neutral' },
        { id: 'llm', label: 'LLM', tone: 'blue' },
        { id: 'tools', label: 'Tools', tone: 'purple' },
        { id: 'mem', label: 'Memory', tone: 'green' },
        { id: 'store', label: 'Storage', tone: 'green' },
        { id: 'browser', label: 'Browser', tone: 'amber' },
        { id: 'search', label: 'Search', tone: 'purple' },
      ],
    },
  },
  {
    index: '06',
    id: 'diag-06-deployment',
    category: 'architecture',
    nameZh: '部署架构图',
    nameEn: 'Deployment Diagram',
    noteEn: 'Cloud boundary, ingress proxy, containers, and persistent storage.',
    spec: {
      layout: 'hierarchy',
      groups: [{ id: 'cloud', label: 'CLOUD INFRASTRUCTURE', tone: 'blue', style: 'dashed' }],
      nodes: [
        { id: 'net', label: 'Internet / Clients', tone: 'neutral' },
        { id: 'proxy', label: 'Reverse Proxy', group: 'cloud', tone: 'blue' },
        { id: 'c1', label: 'Container A', sub: 'Agent API', group: 'cloud', tone: 'purple' },
        { id: 'c2', label: 'Container B', sub: 'Worker', group: 'cloud', tone: 'purple' },
        { id: 'store', label: 'Persistent Storage', group: 'cloud', tone: 'green' },
      ],
      edges: [
        { from: 'net', to: 'cloud', arrow: 'none' },
        { from: 'proxy', to: 'c1', arrow: 'none' },
        { from: 'proxy', to: 'c2', arrow: 'none' },
        { from: 'c1', to: 'store', arrow: 'none' },
        { from: 'c2', to: 'store', arrow: 'none' },
      ],
    },
  },

  // 07–12 Workflow
  {
    index: '07',
    id: 'diag-07-pipeline',
    category: 'workflow',
    nameZh: '线性流程图',
    nameEn: 'Linear Pipeline',
    noteEn: 'Sequential numbered stages connected from input to output.',
    spec: {
      layout: 'flow',
      nodes: [
        { id: 's1', badge: '01', label: 'Input', sub: 'Request', tone: 'neutral' },
        { id: 's2', badge: '02', label: 'Plan', sub: 'Reasoning', tone: 'blue' },
        { id: 's3', badge: '03', label: 'Execute', sub: 'Tools', tone: 'purple' },
        { id: 's4', badge: '04', label: 'Output', sub: 'Result', tone: 'green' },
      ],
      edges: [
        { from: 's1', to: 's2', arrow: 'end' },
        { from: 's2', to: 's3', arrow: 'end' },
        { from: 's3', to: 's4', arrow: 'end' },
      ],
      options: { footer: 'SEQUENTIAL EXECUTION' },
    },
  },
  {
    index: '08',
    id: 'diag-08-flowchart',
    category: 'workflow',
    nameZh: '条件分支流程图',
    nameEn: 'Decision Flowchart',
    noteEn: 'Diamond decision node branching into alternative paths and merging.',
    spec: {
      layout: 'hierarchy',
      nodes: [
        { id: 'start', label: 'Start Task', shape: 'pill', tone: 'neutral' },
        { id: 'check', label: 'Need Tool?', sub: 'Decision', shape: 'diamond', tone: 'amber' },
        { id: 'yes', label: 'Call Tool', tone: 'purple' },
        { id: 'no', label: 'Direct Answer', tone: 'blue' },
        { id: 'end', label: 'Final Response', shape: 'pill', tone: 'green' },
      ],
      edges: [
        { from: 'start', to: 'check', arrow: 'none' },
        { from: 'check', to: 'yes', label: 'Yes', tone: 'green', arrow: 'none' },
        { from: 'check', to: 'no', label: 'No', tone: 'amber', arrow: 'none' },
        { from: 'yes', to: 'end', arrow: 'none' },
        { from: 'no', to: 'end', arrow: 'none' },
      ],
    },
  },
  {
    index: '09',
    id: 'diag-09-loop',
    category: 'workflow',
    nameZh: '循环流程图',
    nameEn: 'ReAct Loop',
    noteEn: 'Cyclic reasoning-action-observation loop around a central core.',
    spec: {
      layout: 'cycle',
      nodes: [
        { id: 'r', label: 'Reason', tone: 'blue' },
        { id: 'a', label: 'Act', tone: 'purple' },
        { id: 'o', label: 'Observe', tone: 'green' },
        { id: 'e', label: 'Evaluate', tone: 'amber' },
      ],
      options: { centerLabel: 'ReAct', centerSub: 'Agent Loop' },
    },
  },
  {
    index: '10',
    id: 'diag-10-dag',
    category: 'workflow',
    nameZh: '有向无环图',
    nameEn: 'Directed Acyclic Graph',
    noteEn: 'Parallel task orchestration with automatic topological ranking.',
    spec: {
      layout: 'flow',
      nodes: [
        { id: 'start', label: 'Start', tone: 'neutral' },
        { id: 'research', label: 'Research', tone: 'purple' },
        { id: 'analysis', label: 'Analysis', tone: 'purple' },
        { id: 'coding', label: 'Coding', tone: 'purple' },
        { id: 'merge', label: 'Merge', tone: 'green' },
      ],
      edges: [
        { from: 'start', to: 'research', arrow: 'none' },
        { from: 'start', to: 'analysis', arrow: 'none' },
        { from: 'start', to: 'coding', arrow: 'none' },
        { from: 'research', to: 'merge', arrow: 'none' },
        { from: 'analysis', to: 'merge', arrow: 'none' },
        { from: 'coding', to: 'merge', arrow: 'none' },
      ],
      options: { footer: 'PARALLEL TASK EXECUTION' },
    },
  },
  {
    index: '11',
    id: 'diag-11-swimlane',
    category: 'workflow',
    nameZh: '泳道图',
    nameEn: 'Swimlane Diagram',
    noteEn: 'Cross-role responsibilities across horizontal lanes.',
    spec: {
      layout: 'lanes',
      groups: [
        { id: 'user', label: 'User', tone: 'neutral', style: 'lane' },
        { id: 'agent', label: 'Agent', tone: 'blue', style: 'lane' },
        { id: 'tools', label: 'Tools', tone: 'purple', style: 'lane' },
      ],
      nodes: [
        { id: 's1', label: 'Request', group: 'user' },
        { id: 's2', label: 'Planning', group: 'agent' },
        { id: 's3', label: 'Execute', group: 'tools' },
        { id: 's4', label: 'Analyze', group: 'agent' },
        { id: 's5', label: 'Result', group: 'user', tone: 'green' },
      ],
      edges: [
        { from: 's1', to: 's2', arrow: 'none' },
        { from: 's2', to: 's3', arrow: 'none' },
        { from: 's3', to: 's4', arrow: 'none' },
        { from: 's4', to: 's5', arrow: 'none' },
      ],
    },
  },
  {
    index: '12',
    id: 'diag-12-sequence',
    category: 'workflow',
    nameZh: '时序图',
    nameEn: 'Sequence Diagram',
    noteEn: 'Lifelines, activation bars, and message exchanges across actors.',
    spec: {
      layout: 'sequence',
      nodes: [
        { id: 'user', label: 'User', shape: 'actor', tone: 'neutral' },
        { id: 'agent', label: 'Agent', shape: 'actor', tone: 'blue' },
        { id: 'tool', label: 'Tool', shape: 'actor', tone: 'purple' },
      ],
      edges: [
        { from: 'user', to: 'agent', label: 'Submit task' },
        { from: 'agent', to: 'tool', label: 'Call tool' },
        { from: 'tool', to: 'agent', label: 'Tool result', style: 'dashed' },
        { from: 'agent', to: 'user', label: 'Final response', style: 'dashed' },
      ],
    },
  },

  // 13–18 Structure
  {
    index: '13',
    id: 'diag-13-tree',
    category: 'structure',
    nameZh: '树状结构图',
    nameEn: 'Tree Diagram',
    noteEn: 'Recursive tree taxonomy with automatic horizontal spacing.',
    spec: {
      layout: 'tree',
      nodes: [
        { id: 'root', label: 'AI System', tone: 'blue' },
        { id: 'model', label: 'Model', tone: 'purple' },
        { id: 'harness', label: 'Harness', tone: 'purple' },
        { id: 'llm', label: 'LLM', tone: 'green' },
        { id: 'vlm', label: 'VLM', tone: 'green' },
        { id: 'tools', label: 'Tools', tone: 'green' },
        { id: 'mem', label: 'Memory', tone: 'green' },
      ],
      edges: [
        { from: 'root', to: 'model' },
        { from: 'root', to: 'harness' },
        { from: 'model', to: 'llm' },
        { from: 'model', to: 'vlm' },
        { from: 'harness', to: 'tools' },
        { from: 'harness', to: 'mem' },
      ],
      options: { footer: 'HIERARCHICAL STRUCTURE' },
    },
  },
  {
    index: '14',
    id: 'diag-14-mindmap',
    category: 'structure',
    nameZh: '思维导图',
    nameEn: 'Mind Map',
    noteEn: 'Balanced left/right concept branches around a core topic.',
    spec: {
      layout: 'mindmap',
      nodes: [
        { id: 'core', label: 'AI Agent', sub: 'Core Concepts', tone: 'neutral' },
        { id: 'l1', label: 'Planning', side: 'left', tone: 'blue' },
        { id: 'l2', label: 'Reasoning', side: 'left', tone: 'purple' },
        { id: 'l3', label: 'Memory', side: 'left', tone: 'green' },
        { id: 'r1', label: 'Tool Use', side: 'right', tone: 'amber' },
        { id: 'r2', label: 'Execution', side: 'right', tone: 'green' },
        { id: 'r3', label: 'Evaluation', side: 'right', tone: 'blue' },
      ],
    },
  },
  {
    index: '15',
    id: 'diag-15-mesh',
    category: 'structure',
    nameZh: '网状拓扑图',
    nameEn: 'Mesh Network',
    noteEn: 'Peer-to-peer fully interconnected multi-agent topology.',
    spec: {
      layout: 'mesh',
      nodes: [
        { id: 'a', label: 'Agent A', shape: 'circle', tone: 'purple' },
        { id: 'b', label: 'Agent B', shape: 'circle', tone: 'purple' },
        { id: 'c', label: 'Agent C', shape: 'circle', tone: 'purple' },
        { id: 'd', label: 'Agent D', shape: 'circle', tone: 'purple' },
        { id: 'e', label: 'Agent E', shape: 'circle', tone: 'purple' },
      ],
      options: { centerLabel: 'Peer-to-Peer', centerSub: 'Distributed Agents' },
    },
  },
  {
    index: '16',
    id: 'diag-16-knowledge-graph',
    category: 'structure',
    nameZh: '知识图谱',
    nameEn: 'Knowledge Graph',
    noteEn: 'Central entity connected to related nodes via labeled semantic edges.',
    spec: {
      layout: 'radial',
      nodes: [
        { id: 'agent', label: 'AI Agent', sub: 'Entity', shape: 'circle', tone: 'blue' },
        { id: 'py', label: 'Python', shape: 'circle', tone: 'blue' },
        { id: 'api', label: 'FastAPI', shape: 'circle', tone: 'green' },
        { id: 'ui', label: 'React', shape: 'circle', tone: 'green' },
        { id: 'mcp', label: 'MCP', shape: 'circle', tone: 'amber' },
        { id: 'lc', label: 'LangChain', shape: 'circle', tone: 'purple' },
      ],
      edges: [
        { from: 'agent', to: 'py', label: 'uses', arrow: 'none' },
        { from: 'agent', to: 'api', label: 'serves via', arrow: 'none' },
        { from: 'agent', to: 'ui', label: 'UI', arrow: 'none' },
        { from: 'agent', to: 'mcp', label: 'protocol', arrow: 'none' },
        { from: 'agent', to: 'lc', label: 'built with', arrow: 'none' },
      ],
    },
  },
  {
    index: '17',
    id: 'diag-17-er',
    category: 'structure',
    nameZh: '实体关系图',
    nameEn: 'ER Diagram',
    noteEn: 'Database tables with PK/FK fields and cardinality labels.',
    spec: {
      layout: 'flow',
      nodes: [
        { id: 'user', label: 'User', shape: 'table', tone: 'blue', fields: ['PK  id', '    username', '    email'] },
        { id: 'agent', label: 'Agent', shape: 'table', tone: 'purple', fields: ['PK  id', 'FK  user_id', '    agent_name'] },
        { id: 'msg', label: 'Message', shape: 'table', tone: 'green', branch: 'bottom', fields: ['PK  id · FK user_id', 'FK  agent_id'] },
      ],
      edges: [
        { from: 'user', to: 'agent', label: '1 : N', arrow: 'none' },
        { from: 'user', to: 'msg', label: '1 : N', arrow: 'none' },
        { from: 'agent', to: 'msg', label: '1 : N', arrow: 'none' },
      ],
    },
  },
  {
    index: '18',
    id: 'diag-18-class',
    category: 'structure',
    nameZh: '类图',
    nameEn: 'Class Diagram',
    noteEn: 'Three-compartment class boxes with UML inheritance arrows.',
    spec: {
      layout: 'hierarchy',
      nodes: [
        { id: 'base', label: 'BaseAgent', badge: 'Abstract Class', shape: 'class', tone: 'blue', fields: ['- id: string'], methods: ['+ run(task)', '+ stop()'] },
        { id: 'research', label: 'ResearchAgent', shape: 'class', tone: 'purple', fields: ['- tools: Tool[]'], methods: ['+ search(query)'] },
        { id: 'coding', label: 'CodingAgent', shape: 'class', tone: 'purple', fields: ['- tools: Tool[]'], methods: ['+ execute(code)'] },
      ],
      edges: [
        { from: 'research', to: 'base', arrow: 'hollow' },
        { from: 'coding', to: 'base', arrow: 'hollow' },
      ],
    },
  },

  // 19–24 Algorithms & Data
  {
    index: '19',
    id: 'diag-19-dfd',
    category: 'algorithms',
    nameZh: '数据流图',
    nameEn: 'Data Flow Diagram',
    noteEn: 'External source, process transform, output, and persistent data store.',
    spec: {
      layout: 'flow',
      nodes: [
        { id: 'src', label: 'Raw Data', tone: 'neutral' },
        { id: 'proc', label: 'Transform', sub: 'ETL Process', tone: 'blue' },
        { id: 'out', label: 'Output', tone: 'green' },
        { id: 'store', label: 'Data Store', shape: 'cylinder', tone: 'purple', branch: 'bottom' },
      ],
      edges: [
        { from: 'src', to: 'proc', label: 'Read', arrow: 'end' },
        { from: 'proc', to: 'out', label: 'Send', arrow: 'end' },
        { from: 'proc', to: 'store', label: 'Write', arrow: 'end' },
      ],
    },
  },
  {
    index: '20',
    id: 'diag-20-rag',
    category: 'algorithms',
    nameZh: '检索增强生成架构图',
    nameEn: 'RAG Architecture',
    noteEn: 'Dual-track Indexing and Retrieval & Generation with shared Vector DB.',
    spec: {
      layout: 'hierarchy',
      groups: [
        { id: 'idx', label: 'INDEXING', tone: 'purple', style: 'section', direction: 'row' },
        { id: 'ret', label: 'RETRIEVAL & GENERATION', tone: 'blue', style: 'section', direction: 'row' },
      ],
      nodes: [
        { id: 'doc', label: 'Documents', group: 'idx', tone: 'purple' },
        { id: 'chunk', label: 'Chunking', group: 'idx', tone: 'purple' },
        { id: 'embed', label: 'Embedding', group: 'idx', tone: 'purple' },
        { id: 'vdb', label: 'Vector DB', shape: 'cylinder', tone: 'purple' },
        { id: 'q', label: 'Query', group: 'ret', tone: 'neutral' },
        { id: 'r', label: 'Retriever', group: 'ret', tone: 'blue' },
        { id: 'gen', label: 'LLM', group: 'ret', tone: 'green' },
        { id: 'ans', label: 'Answer', tone: 'green' },
      ],
      edges: [
        { from: 'doc', to: 'chunk', arrow: 'end' },
        { from: 'chunk', to: 'embed', arrow: 'end' },
        { from: 'embed', to: 'vdb', arrow: 'none' },
        { from: 'vdb', to: 'r', arrow: 'none' },
        { from: 'q', to: 'r', arrow: 'none' },
        { from: 'r', to: 'gen', arrow: 'none' },
        { from: 'gen', to: 'ans', arrow: 'none' },
      ],
    },
  },
  {
    index: '21',
    id: 'diag-21-neural-network',
    category: 'algorithms',
    nameZh: '神经网络结构图',
    nameEn: 'Neural Network',
    noteEn: 'Multi-layer fully connected neuron topology.',
    spec: {
      layout: 'neural',
      nodes: [
        { id: 'in', label: 'Input', count: 3, tone: 'neutral' },
        { id: 'h1', label: 'Hidden 1', count: 5, tone: 'blue' },
        { id: 'h2', label: 'Hidden 2', count: 4, tone: 'purple' },
        { id: 'out', label: 'Output', count: 2, tone: 'green' },
      ],
    },
  },
  {
    index: '22',
    id: 'diag-22-transformer',
    category: 'algorithms',
    nameZh: '注意力块结构图',
    nameEn: 'Transformer Block',
    noteEn: 'Post-Norm Transformer block with attention, FFN, and residual skip paths.',
    spec: {
      layout: 'hierarchy',
      groups: [{ id: 'blk', label: 'TRANSFORMER BLOCK × N', tone: 'purple', style: 'dashed', direction: 'col' }],
      nodes: [
        { id: 'emb', label: 'Token Embedding', tone: 'neutral' },
        { id: 'mha', label: 'Multi-Head Attention', group: 'blk', tone: 'blue' },
        { id: 'n1', label: 'Add & Norm', group: 'blk', tone: 'neutral' },
        { id: 'ffn', label: 'Feed Forward Network', group: 'blk', tone: 'purple' },
        { id: 'n2', label: 'Add & Norm', group: 'blk', tone: 'neutral' },
        { id: 'out', label: 'Output Representation', tone: 'green' },
      ],
      edges: [
        { from: 'emb', to: 'mha', arrow: 'none' },
        { from: 'mha', to: 'n1', arrow: 'none' },
        { from: 'mha', to: 'n1', curve: 'skip', arrow: 'none' },
        { from: 'n1', to: 'ffn', arrow: 'none' },
        { from: 'ffn', to: 'n2', arrow: 'none' },
        { from: 'ffn', to: 'n2', curve: 'skip', arrow: 'none' },
        { from: 'n2', to: 'out', arrow: 'none' },
      ],
    },
  },
  {
    index: '23',
    id: 'diag-23-state-machine',
    category: 'algorithms',
    nameZh: '有限状态机',
    nameEn: 'Finite State Machine',
    noteEn: 'Lifecycle states with transition event labels and rollback loop.',
    spec: {
      layout: 'flow',
      nodes: [
        { id: 'idle', label: 'Idle', shape: 'pill', tone: 'neutral' },
        { id: 'run', label: 'Running', shape: 'pill', tone: 'blue' },
        { id: 'done', label: 'Completed', shape: 'pill', tone: 'green', branch: 'bottom' },
        { id: 'fail', label: 'Failed', shape: 'pill', tone: 'rose', branch: 'bottom' },
      ],
      edges: [
        { from: 'idle', to: 'run', label: 'start', arrow: 'end' },
        { from: 'run', to: 'idle', label: 'cancel', arrow: 'end' },
        { from: 'run', to: 'done', label: 'success', tone: 'green', arrow: 'end' },
        { from: 'run', to: 'fail', label: 'error', tone: 'rose', arrow: 'end' },
      ],
      options: { startDot: true },
    },
  },
  {
    index: '24',
    id: 'diag-24-event-driven',
    category: 'algorithms',
    nameZh: '事件驱动架构图',
    nameEn: 'Event-Driven Architecture',
    noteEn: 'Producers emitting typed events onto a shared bus for consumers.',
    spec: {
      layout: 'hierarchy',
      groups: [{ id: 'bus', label: 'Event Bus', tone: 'blue', style: 'solid', columns: 4 }],
      nodes: [
        { id: 'p1', label: 'Agent', tone: 'purple' },
        { id: 'p2', label: 'Tools', tone: 'purple' },
        { id: 'p3', label: 'Runtime', tone: 'purple' },
        { id: 'e1', label: 'text.delta', group: 'bus', tone: 'blue' },
        { id: 'e2', label: 'tool.result', group: 'bus', tone: 'blue' },
        { id: 'e3', label: 'task.status', group: 'bus', tone: 'blue' },
        { id: 'e4', label: 'artifact', group: 'bus', tone: 'blue' },
        { id: 'c1', label: 'Chat UI', sub: 'Text Renderer', tone: 'green' },
        { id: 'c2', label: 'Dashboard', sub: 'State Renderer', tone: 'green' },
        { id: 'c3', label: 'Storage', sub: 'Persistence', tone: 'green' },
      ],
      edges: [
        { from: 'p1', to: 'bus', arrow: 'none' },
        { from: 'p2', to: 'bus', arrow: 'none' },
        { from: 'p3', to: 'bus', arrow: 'none' },
        { from: 'bus', to: 'c1', arrow: 'end' },
        { from: 'bus', to: 'c2', arrow: 'end' },
        { from: 'bus', to: 'c3', arrow: 'end' },
      ],
    },
  },

  // 25–30 Analytics
  {
    index: '25',
    id: 'diag-25-timeline',
    category: 'analytics',
    nameZh: '时间轴',
    nameEn: 'Timeline',
    noteEn: 'Alternating milestone stems along a horizontal execution axis.',
    spec: {
      layout: 'timeline',
      nodes: [
        { id: 'm1', badge: '01', label: 'Initialize', sub: '0 ms', tone: 'neutral' },
        { id: 'm2', badge: '02', label: 'Planning', sub: '120 ms', tone: 'blue' },
        { id: 'm3', badge: '03', label: 'Execution', sub: '840 ms', tone: 'purple' },
        { id: 'm4', badge: '04', label: 'Complete', sub: '1,280 ms', tone: 'green' },
      ],
    },
  },
  {
    index: '26',
    id: 'diag-26-gantt',
    category: 'analytics',
    nameZh: '甘特图',
    nameEn: 'Gantt Chart',
    noteEn: 'Time-scaled task bars overlaid on full-width schedule tracks.',
    spec: {
      layout: 'gantt',
      nodes: [
        { id: 't1', label: 'Planning', start: 0, duration: 1, tone: 'blue' },
        { id: 't2', label: 'Search', start: 1, duration: 2, tone: 'purple' },
        { id: 't3', label: 'Analysis', start: 2, duration: 2, tone: 'green' },
        { id: 't4', label: 'Report', start: 4, duration: 1, tone: 'amber' },
      ],
      options: { ticks: ['0s', '1s', '2s', '3s', '4s', '5s'], xAxis: 'Execution Time' },
    },
  },
  {
    index: '27',
    id: 'diag-27-funnel',
    category: 'analytics',
    nameZh: '漏斗图',
    nameEn: 'Funnel Diagram',
    noteEn: 'Progressive narrowing trapezoid stages with conversion counts.',
    spec: {
      layout: 'funnel',
      nodes: [
        { id: 'f1', label: 'Received Requests', sub: '1,000', tone: 'blue' },
        { id: 'f2', label: 'Validated', sub: '850', tone: 'purple' },
        { id: 'f3', label: 'Executed', sub: '720', tone: 'purple' },
        { id: 'f4', label: 'Completed', sub: '600', tone: 'green' },
      ],
    },
  },
  {
    index: '28',
    id: 'diag-28-quadrant',
    category: 'analytics',
    nameZh: '四象限矩阵',
    nameEn: 'Quadrant Matrix',
    noteEn: '2×2 evaluation matrix framed by Value and Ease of Implementation axes.',
    spec: {
      layout: 'quadrant',
      nodes: [
        { id: 'q1', label: 'Strategic', sub: 'High value · High effort', tone: 'blue' },
        { id: 'q2', label: 'Quick Wins', sub: 'High value · Low effort', tone: 'green' },
        { id: 'q3', label: 'Deprioritize', sub: 'Low value · High effort', tone: 'neutral' },
        { id: 'q4', label: 'Fill-ins', sub: 'Low value · Low effort', tone: 'purple' },
      ],
      options: { xAxis: 'Ease of Implementation', yAxis: 'Value' },
    },
  },
  {
    index: '29',
    id: 'diag-29-venn',
    category: 'analytics',
    nameZh: '韦恩图',
    nameEn: 'Venn Diagram',
    noteEn: 'Translucent overlapping sets highlighting their shared intersection.',
    spec: {
      layout: 'venn',
      nodes: [
        { id: 'v1', label: 'Model', tone: 'blue' },
        { id: 'v2', label: 'Harness', tone: 'purple' },
        { id: 'v3', label: 'Tools', tone: 'green' },
      ],
      options: { centerLabel: 'AI Agent' },
    },
  },
  {
    index: '30',
    id: 'diag-30-sankey',
    category: 'analytics',
    nameZh: '桑基图',
    nameEn: 'Sankey Diagram',
    noteEn: 'Slim vertical bars connected by proportional Bezier flow ribbons.',
    spec: {
      layout: 'sankey',
      nodes: [
        { id: 'src', label: 'Tool Calls', tone: 'neutral' },
        { id: 't1', label: 'Search', sub: '47%', tone: 'blue' },
        { id: 't2', label: 'Code', sub: '28%', tone: 'purple' },
        { id: 't3', label: 'RAG', sub: '15%', tone: 'green' },
        { id: 't4', label: 'Other', sub: '10%', tone: 'amber' },
      ],
      edges: [
        { from: 'src', to: 't1', weight: 47 },
        { from: 'src', to: 't2', weight: 28 },
        { from: 'src', to: 't3', weight: 15 },
        { from: 'src', to: 't4', weight: 10 },
      ],
      options: { footer: 'RESOURCE DISTRIBUTION' },
    },
  },
];

/**
 * Serializes a unified DiagramSpec into clean, human-readable OpenUI Lang:
 *   root = SemanticDiagram("layout", nodes, edges, groups, options)
 */
export function serializeSpecToOpenUI(spec: DiagramSpec): string {
  const lines: string[] = [];
  const hasEdges = Boolean(spec.edges && spec.edges.length > 0);
  const hasGroups = Boolean(spec.groups && spec.groups.length > 0);
  const hasOptions = Boolean(spec.options && Object.keys(spec.options).length > 0);

  const args: string[] = [JSON.stringify(spec.layout), 'nodes'];
  if (hasEdges || hasGroups || hasOptions) args.push(hasEdges ? 'edges' : 'null');
  if (hasGroups || hasOptions) args.push(hasGroups ? 'groups' : 'null');
  if (hasOptions) args.push('options');

  lines.push(`root = SemanticDiagram(${args.join(', ')})`);
  lines.push(`nodes = ${toOpenUILiteral(spec.nodes)}`);
  if (hasEdges) lines.push(`edges = ${toOpenUILiteral(spec.edges)}`);
  if (hasGroups) lines.push(`groups = ${toOpenUILiteral(spec.groups)}`);
  if (hasOptions) lines.push(`options = ${toOpenUILiteral(spec.options)}`);
  return lines.join('\n');
}

function toOpenUILiteral(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[${value.map(toOpenUILiteral).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    return `{${entries.map(([k, v]) => `${k}: ${toOpenUILiteral(v)}`).join(', ')}}`;
  }
  return 'null';
}
