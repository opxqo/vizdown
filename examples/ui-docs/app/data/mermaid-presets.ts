import type { MermaidDiagramSpec } from '@vizdown/spec';

export interface MermaidPreset {
  index: string;
  id: string;
  category: 'flow' | 'engineering' | 'knowledge' | 'data' | 'infrastructure' | 'advanced';
  nameZh: string;
  nameEn: string;
  noteZh: string;
  noteEn: string;
  keyword: string;
  spec: MermaidDiagramSpec;
}

export const MERMAID_PRESETS: MermaidPreset[] = [
  // 01–07 Flow & Sequence
  {
    index: '01',
    id: 'mmd-01-flowchart',
    category: 'flow',
    nameZh: '流程图',
    nameEn: 'Flowchart',
    noteZh: '条件分支、工具调用与评估重试闭环的典型 Agent 执行流程。',
    noteEn: 'Agent execution workflow with branching tool calls and evaluation loop.',
    keyword: 'flowchart TD',
    spec: {
      code: `flowchart TD
    A[User Request] --> B[Task Planning]
    B --> C{Need Tools?}
    C -->|Yes| D[Tool Execution]
    C -->|No| E[Generate Response]
    D --> F[Evaluate Result]
    F -->|Incomplete| B
    F -->|Complete| E
    E --> G[Final Answer]`,
    },
  },
  {
    index: '02',
    id: 'mmd-02-flowchart-lr',
    category: 'flow',
    nameZh: '横向流程图',
    nameEn: 'Horizontal Flowchart',
    noteZh: '自左向右线性推进的流式处理管道。',
    noteEn: 'Left-to-right sequential processing pipeline.',
    keyword: 'flowchart LR',
    spec: {
      code: `flowchart LR
    A[Input] --> B[Planning] --> C[Execution] --> D[Evaluation] --> E[Output]`,
    },
  },
  {
    index: '03',
    id: 'mmd-03-subgraph',
    category: 'flow',
    nameZh: '分组架构图',
    nameEn: 'Subgraph Architecture',
    noteZh: '使用 subgraph 表达子系统边界与模块归属。',
    noteEn: 'System subsystem grouping using Mermaid subgraphs.',
    keyword: 'subgraph',
    spec: {
      code: `flowchart TD
    UI[React Frontend] --> GW[FastAPI Gateway]
    GW --> P
    subgraph Harness[Agent Harness]
      P[Task Planner]
      C[Context Manager]
      M[Memory Manager]
      T[Tool Orchestrator]
      P --> C --> T
      C --> M
    end
    T --> LLM[Model API]
    T --> MCP[MCP Server]
    M --> VDB[(Vector Database)]`,
    },
  },
  {
    index: '04',
    id: 'mmd-04-sequence',
    category: 'flow',
    nameZh: '时序图',
    nameEn: 'Sequence Diagram',
    noteZh: '前后端请求、流式状态推送与 MCP 工具调用顺序。',
    noteEn: 'API calls, streaming updates, and tool execution sequence.',
    keyword: 'sequenceDiagram',
    spec: {
      code: `sequenceDiagram
    actor User
    participant UI as React UI
    participant Agent
    participant Tool

    User->>UI: Submit task
    UI->>Agent: POST /agent/run
    Agent-->>UI: Stream task status
    Agent->>Tool: Execute tool
    Tool-->>Agent: Tool result
    Agent-->>UI: Stream response
    UI-->>User: Render result`,
    },
  },
  {
    index: '05',
    id: 'mmd-05-sequence-advanced',
    category: 'flow',
    nameZh: '高级时序图',
    nameEn: 'Advanced Sequence',
    noteZh: '支持 alt 条件分支、loop 循环迭代与跨参与者注释。',
    noteEn: 'Sequence diagram with alt/else branches, loops, and notes.',
    keyword: 'alt / loop',
    spec: {
      code: `sequenceDiagram
    actor User
    participant Agent
    participant LLM
    participant Tools

    User->>Agent: Submit complex goal
    loop Until task completed
      Agent->>LLM: Plan next step
      alt Tool required
        Agent->>Tools: Call MCP tool
        Tools-->>Agent: Observation JSON
      else Direct response
        LLM-->>Agent: Final synthesis
      end
    end
    Note over Agent,LLM: Verify final result
    Agent-->>User: Stream formatted answer`,
    },
  },
  {
    index: '06',
    id: 'mmd-06-state',
    category: 'flow',
    nameZh: '状态机图',
    nameEn: 'State Diagram',
    noteZh: '任务生命周期状态、子状态嵌套与异常回退转移。',
    noteEn: 'Task lifecycle states with transitions and error handling.',
    keyword: 'stateDiagram-v2',
    spec: {
      code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Planning: submit
    Planning --> Executing: plan_ready
    Executing --> Evaluating: step_done
    Evaluating --> Planning: retry
    Evaluating --> Completed: pass
    Executing --> Failed: timeout
    Completed --> [*]
    Failed --> Idle: reset`,
    },
  },
  {
    index: '07',
    id: 'mmd-07-dag',
    category: 'flow',
    nameZh: '有向无环图',
    nameEn: 'Directed Acyclic Graph',
    noteZh: '多子任务并行扇出与汇总合并的编排依赖图。',
    noteEn: 'Parallel task fan-out and fan-in dependency graph.',
    keyword: 'flowchart LR',
    spec: {
      code: `flowchart LR
    S[Start Goal] --> R[Web Research]
    S --> A[Code Analysis]
    S --> D[Doc Synthesis]
    R --> V[Cross-Check]
    A --> V
    D --> V
    V --> M[Merged Report]`,
    },
  },

  // 08–14 Engineering & Modeling
  {
    index: '08',
    id: 'mmd-08-class',
    category: 'engineering',
    nameZh: 'UML 类图',
    nameEn: 'UML Class Diagram',
    noteZh: '面向对象抽象基类、继承关系与接口组合建模。',
    noteEn: 'Object-oriented inheritance and composition modeling.',
    keyword: 'classDiagram',
    spec: {
      code: `classDiagram
    class BaseAgent {
      <<abstract>>
      +string id
      +run(task) Result
      +stop() void
    }
    class ResearchAgent {
      -Tool[] searchTools
      +search(query) Source[]
    }
    class CodingAgent {
      -Sandbox env
      +execute(code) Output
    }
    class ToolRegistry {
      +register(tool) void
      +invoke(name, args) any
    }
    BaseAgent <|-- ResearchAgent
    BaseAgent <|-- CodingAgent
    BaseAgent o-- ToolRegistry`,
    },
  },
  {
    index: '09',
    id: 'mmd-09-er',
    category: 'engineering',
    nameZh: '实体关系图',
    nameEn: 'ER Diagram',
    noteZh: '数据库表字段、主键外键与一对多基数关系。',
    noteEn: 'Relational database entities, keys, and cardinality.',
    keyword: 'erDiagram',
    spec: {
      code: `erDiagram
    USER ||--o{ SESSION : starts
    SESSION ||--o{ MESSAGE : contains
    MESSAGE ||--o{ TOOL_CALL : triggers

    USER {
      uuid id PK
      string email
      string name
    }
    SESSION {
      uuid id PK
      uuid user_id FK
      timestamp created_at
    }
    MESSAGE {
      uuid id PK
      uuid session_id FK
      string role
      text content
    }
    TOOL_CALL {
      uuid id PK
      uuid message_id FK
      string tool_name
      string status
    }`,
    },
  },
  {
    index: '10',
    id: 'mmd-10-requirement',
    category: 'engineering',
    nameZh: '需求图',
    nameEn: 'Requirement Diagram',
    noteZh: '系统性能需求、功能约束与验证用例追溯。',
    noteEn: 'System requirements and verification traceability.',
    keyword: 'requirementDiagram',
    spec: {
      code: `requirementDiagram
    requirement stream_safety {
      id: 1
      text: Never blank screen during streaming
      risk: high
      verifymethod: test
    }
    functionalRequirement schema_validation {
      id: 2
      text: Validate diagram DSL before swap
      risk: medium
      verifymethod: inspection
    }
    element renderer {
      type: React Component
    }
    renderer - satisfies -> stream_safety
    renderer - satisfies -> schema_validation`,
    },
  },
  {
    index: '11',
    id: 'mmd-11-gitgraph',
    category: 'engineering',
    nameZh: 'Git 分支图',
    nameEn: 'Git Graph',
    noteZh: '多特性分支并行开发、合并与版本发布记录。',
    noteEn: 'Feature branching, commits, and release merges.',
    keyword: 'gitGraph',
    spec: {
      code: `gitGraph
    commit id: "init"
    branch feat/semantic-svg
    checkout feat/semantic-svg
    commit id: "unified-ir"
    commit id: "30-layouts"
    checkout main
    merge feat/semantic-svg tag: "v0.2"
    branch feat/mermaid
    checkout feat/mermaid
    commit id: "chatgpt-theme"
    commit id: "30-presets"
    checkout main
    merge feat/mermaid tag: "v0.3"`,
    },
  },
  {
    index: '12',
    id: 'mmd-12-c4-context',
    category: 'engineering',
    nameZh: 'C4 系统上下文图',
    nameEn: 'C4 System Context',
    noteZh: '顶层角色、核心系统与外部大模型及数据源边界。',
    noteEn: 'Top-level actors, core system, and external dependencies.',
    keyword: 'C4Context',
    spec: {
      code: `C4Context
    title System Context — Vizdown AI Workspace
    Person(user, "Developer", "Builds and tests streaming AI interfaces")
    System(vizdown, "Vizdown Platform", "Streams Markdown, OpenUI cards, and diagrams")
    System_Ext(llm, "LLM API", "Generates structured responses")
    System_Ext(mcp, "MCP Tools", "Provides external data and actions")

    Rel(user, vizdown, "Interacts via Web UI")
    Rel(vizdown, llm, "Streams completions", "SSE")
    Rel(vizdown, mcp, "Invokes tools", "JSON-RPC")`,
    },
  },
  {
    index: '13',
    id: 'mmd-13-c4-container',
    category: 'engineering',
    nameZh: 'C4 容器图',
    nameEn: 'C4 Container Diagram',
    noteZh: '前端应用、API 网关、编排运行时与持久化存储容器划分。',
    noteEn: 'Frontend, gateway, runtime, and database containers.',
    keyword: 'C4Container',
    spec: {
      code: `C4Container
    title Container Diagram — Agent Runtime
    Person(user, "User")
    Container_Boundary(app, "Agent Platform") {
      Container(web, "React Web UI", "TypeScript, Streamdown", "Renders streaming chat and diagrams")
      Container(api, "API Gateway", "FastAPI", "Auth, rate limiting, SSE proxy")
      Container(rt, "Agent Harness", "Python", "Planner, memory, tool orchestration")
      ContainerDb(db, "Vector & State DB", "PostgreSQL + pgvector", "Sessions and embeddings")
    }
    Rel(user, web, "Uses", "HTTPS")
    Rel(web, api, "Streams", "SSE")
    Rel(api, rt, "Dispatches tasks")
    Rel(rt, db, "Reads & writes", "SQL")`,
    },
  },
  {
    index: '14',
    id: 'mmd-14-c4-deployment',
    category: 'engineering',
    nameZh: 'C4 部署图',
    nameEn: 'C4 Deployment Diagram',
    noteZh: '生产云集群、边缘节点、容器实例与托管数据库拓扑。',
    noteEn: 'Cloud cluster nodes, containers, and managed database deployment.',
    keyword: 'C4Deployment',
    spec: {
      code: `C4Deployment
    title Deployment Diagram — Production Cloud
    Deployment_Node(edge, "Edge CDN", "Global PoPs") {
      Container(spa, "Static Docs & UI", "React Router", "Prerendered assets")
    }
    Deployment_Node(k8s, "Kubernetes Cluster", "Auto-scaling") {
      Container(gw, "Gateway Pod", "FastAPI", "Handles SSE streams")
      Container(worker, "Agent Worker", "Python", "Executes tool pipelines")
    }
    Deployment_Node(data, "Managed Storage", "Multi-AZ") {
      ContainerDb(pg, "Primary DB", "PostgreSQL", "Persistent state")
    }
    Rel(spa, gw, "API calls", "HTTPS")
    Rel(gw, worker, "Dispatches", "gRPC")
    Rel(worker, pg, "Queries", "TLS")`,
    },
  },

  // 15–19 Knowledge & Planning
  {
    index: '15',
    id: 'mmd-15-mindmap',
    category: 'knowledge',
    nameZh: '思维导图',
    nameEn: 'Mindmap',
    noteZh: '多层级树状缩进语法自动生成知识发散图谱。',
    noteEn: 'Indentation-driven hierarchical knowledge mindmap.',
    keyword: 'mindmap',
    spec: {
      code: `mindmap
  root((AI Agent))
    Planning
      Task Decomposition
      ReAct Loop
      Reflection
    Memory
      Short-term Context
      Vector Store
      Episodic Log
    Tools
      MCP Protocol
      Code Sandbox
      Web Search
    Rendering
      Streamdown
      Semantic SVG
      Mermaid`,
    },
  },
  {
    index: '16',
    id: 'mmd-16-timeline',
    category: 'knowledge',
    nameZh: '时间线',
    nameEn: 'Timeline',
    noteZh: '阶段里程碑、演进历史与关键版本节点梳理。',
    noteEn: 'Chronological milestones and project evolution.',
    keyword: 'timeline',
    spec: {
      code: `timeline
    title Vizdown Rendering Roadmap
    v0.1 : Streamdown Core : OpenUI Lang Runtime : Studio Workbench
    v0.2 : Fumadocs Showcase : Live CodeMirror Playground : 52 Built-in Components
    v0.3 : Unified Semantic SVG : 30 Diagram Layouts : 8 Visual Themes
    v0.4 : Mermaid 12 Suite : ChatGPT Native Theme : Interactive Zoom`,
    },
  },
  {
    index: '17',
    id: 'mmd-17-gantt',
    category: 'knowledge',
    nameZh: '甘特图',
    nameEn: 'Gantt Chart',
    noteZh: '项目阶段排期、并行任务依赖与关键路径展示。',
    noteEn: 'Project schedule with sections, durations, and dependencies.',
    keyword: 'gantt',
    spec: {
      code: `gantt
    title Agent Feature Release Plan
    dateFormat YYYY-MM-DD
    section Core Engine
    Semantic Schema & IR      :done,    a1, 2026-12-01, 2d
    Layout Compiler           :done,    a2, after a1, 3d
    section Mermaid Suite
    Theme Tokens & Queue      :active,  b1, 2026-12-06, 2d
    30 Presets & Docs         :         b2, after b1, 2d
    section Skills Layer
    LLM Prompt & Benchmarks   :         c1, after b2, 3d`,
    },
  },
  {
    index: '18',
    id: 'mmd-18-journey',
    category: 'knowledge',
    nameZh: '用户旅程图',
    nameEn: 'User Journey',
    noteZh: '按阶段记录用户体验评分与不同角色触点。',
    noteEn: 'Customer experience journey with satisfaction scores.',
    keyword: 'journey',
    spec: {
      code: `journey
    title Developer Experience with Vizdown
    section Discovery
      Browse Component Gallery: 5: Developer
      Inspect Live Previews: 5: Developer
    section Customization
      Test in Live Playground: 5: Developer
      Adjust Theme Tokens: 4: Developer, Designer
    section Integration
      Install Packages: 5: Developer
      Ship Streaming AI UI: 5: Developer, User`,
    },
  },
  {
    index: '19',
    id: 'mmd-19-kanban',
    category: 'knowledge',
    nameZh: '看板图',
    nameEn: 'Kanban Board',
    noteZh: '声明式任务泳道列，适合敏捷迭代与状态同步。',
    noteEn: 'Declarative Kanban columns for sprint tracking.',
    keyword: 'kanban',
    spec: {
      code: `kanban
  todo[Backlog]
    t1[ECharts Extension]
    t2[Skills Layer Prompts]
  wip[In Progress]
    t3[Mermaid 12 Suite]
  review[Pending Review]
    t4[Unified Semantic SVG]
  done[Shipped]
    t5[Fumadocs & Playground]`,
    },
  },

  // 20–26 Data & Charts
  {
    index: '20',
    id: 'mmd-20-pie',
    category: 'data',
    nameZh: '饼图',
    nameEn: 'Pie Chart',
    noteZh: '简洁声明比例分布与自动图例着色。',
    noteEn: 'Proportional breakdown with automatic legend.',
    keyword: 'pie',
    spec: {
      code: `pie showData
    title Agent Tool Call Share
    "Web Search" : 47
    "Code Sandbox" : 28
    "RAG Retrieval" : 15
    "Other Tools" : 10`,
    },
  },
  {
    index: '21',
    id: 'mmd-21-xy-bar',
    category: 'data',
    nameZh: '柱状图',
    nameEn: 'XY Bar Chart',
    noteZh: '按分类或时间维度对比指标柱状分布。',
    noteEn: 'Categorical bar chart rendered via xychart-beta.',
    keyword: 'xychart-beta',
    spec: {
      code: `xychart-beta
    title "Monthly Agent Tasks (k)"
    x-axis [Jul, Aug, Sep, Oct, Nov, Dec]
    y-axis "Tasks (k)" 0 --> 120
    bar [32, 48, 61, 74, 92, 114]`,
    },
  },
  {
    index: '22',
    id: 'mmd-22-xy-combined',
    category: 'data',
    nameZh: '柱线混合图',
    nameEn: 'Combined XY Chart',
    noteZh: '在同一坐标系叠加柱状量级与折线趋势。',
    noteEn: 'Combined bar and line series on shared axes.',
    keyword: 'xychart-beta',
    spec: {
      code: `xychart-beta
    title "Throughput & Success Trend"
    x-axis [W1, W2, W3, W4, W5, W6]
    y-axis "Score" 0 --> 100
    bar [58, 66, 72, 79, 86, 94]
    line [62, 68, 75, 81, 88, 96]`,
    },
  },
  {
    index: '23',
    id: 'mmd-23-quadrant',
    category: 'data',
    nameZh: '四象限图',
    nameEn: 'Quadrant Chart',
    noteZh: '二维散点落位与四象限优先级评估矩阵。',
    noteEn: '2D priority scatter matrix across four strategic quadrants.',
    keyword: 'quadrantChart',
    spec: {
      code: `quadrantChart
    title Agent Feature Prioritization
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact
    quadrant-1 Strategic Bets
    quadrant-2 Quick Wins
    quadrant-3 Fill-ins
    quadrant-4 Deprioritize
    Mermaid Suite: [0.18, 0.88]
    Semantic SVG: [0.38, 0.76]
    Custom Canvas: [0.80, 0.78]
    Legacy Export: [0.74, 0.24]
    Theme Switcher: [0.24, 0.58]`,
    },
  },
  {
    index: '24',
    id: 'mmd-24-sankey',
    category: 'data',
    nameZh: '桑基图',
    nameEn: 'Sankey Diagram',
    noteZh: 'CSV 权重语法快速绘制多级能量与资源分流。',
    noteEn: 'CSV-weighted flow allocation rendered natively by Mermaid.',
    keyword: 'sankey-beta',
    spec: {
      code: `sankey-beta
Tool Calls,Search,47
Tool Calls,Code,28
Tool Calls,RAG,15
Tool Calls,Other,10
Search,Web API,31
Search,Docs Index,16
Code,Python Sandbox,20
Code,Shell Runner,8`,
    },
  },
  {
    index: '25',
    id: 'mmd-25-radar',
    category: 'data',
    nameZh: '雷达图',
    nameEn: 'Radar Chart',
    noteZh: '多维模型或 Agent 能力综合对比蛛网图。',
    noteEn: 'Multi-axis radar chart comparing model capabilities.',
    keyword: 'radar-beta',
    spec: {
      code: `radar-beta
    title Agent Capability Comparison
    axis r["Reasoning"], c["Coding"], s["Speed"], m["Memory"], t["Tool Use"], v["Vision"]
    curve a["Agent A"]{95, 88, 70, 90, 92, 80}
    curve b["Agent B"]{80, 95, 90, 75, 80, 88}
    graticule polygon
    max 100
    min 0`,
    },
  },
  {
    index: '26',
    id: 'mmd-26-treemap',
    category: 'data',
    nameZh: '矩形树图',
    nameEn: 'Treemap',
    noteZh: '按面积直观展示分层资源与 Token 预算占比。',
    noteEn: 'Hierarchical proportional rectangles for Agent resource breakdown.',
    keyword: 'treemap-beta',
    spec: {
      code: `treemap-beta
"Agent Resources"
    "Model Inference"
        "Input Tokens": 40
        "Output Tokens": 25
    "External Tools"
        "Web Search": 15
        "Browser": 8
    "Infrastructure"
        "Database": 7
        "Storage": 5`,
    },
  },

  // 27–30 Infrastructure & Advanced
  {
    index: '27',
    id: 'mmd-27-architecture',
    category: 'infrastructure',
    nameZh: '云架构图',
    nameEn: 'Cloud Architecture',
    noteZh: '使用官方图标与组边界声明云端微服务基础设施。',
    noteEn: 'Declarative cloud topology using architecture-beta.',
    keyword: 'architecture-beta',
    spec: {
      code: `architecture-beta
    group cloud(cloud)[Cloud VPC]
    service gw(internet)[API Gateway] in cloud
    service agent(server)[Agent Runtime] in cloud
    service db(database)[Vector DB] in cloud
    service store(disk)[Object Storage] in cloud

    gw:R -- L:agent
    agent:B -- T:db
    agent:R -- L:store`,
    },
  },
  {
    index: '28',
    id: 'mmd-28-ishikawa',
    category: 'infrastructure',
    nameZh: '鱼骨图',
    nameEn: 'Ishikawa Diagram',
    noteZh: '按维度拆解复杂系统延迟或故障的根因分析图。',
    noteEn: 'Fishbone root-cause analysis diagram for system latency.',
    keyword: 'ishikawa-beta',
    spec: {
      code: `ishikawa-beta
  Slow Agent Response
    Network
      High API Latency
      Rate Limiting
    Context
      Oversized Prompt
      Redundant RAG Chunks
    Tools
      Cold Sandbox Start
      Serial Execution
    Model
      Long Reasoning Chain
      Token Throttling`,
    },
  },
  {
    index: '29',
    id: 'mmd-29-packet',
    category: 'infrastructure',
    nameZh: '网络数据包图',
    nameEn: 'Packet Diagram',
    noteZh: '按比特位精确可视化协议帧与报头结构。',
    noteEn: 'Bit-level protocol frame and packet header layout.',
    keyword: 'packet-beta',
    spec: {
      code: `packet-beta
0-7: "Version"
8-15: "Frame Type"
16-31: "Payload Length"
32-63: "Stream Session ID"
64-95: "Sequence Number"
96-127: "Payload Data (UTF-8 / JSON)"`,
    },
  },
  {
    index: '30',
    id: 'mmd-30-unified-arch',
    category: 'infrastructure',
    nameZh: '统一多引擎渲染架构',
    nameEn: 'Unified Rendering Architecture',
    noteZh: 'AI Agent 场景下 Markdown、Mermaid、语义化矢量图与数据图表的协同架构。',
    noteEn: 'Multi-engine AI rendering router combining Streamdown, Mermaid, and Semantic SVG.',
    keyword: 'flowchart TD',
    spec: {
      code: `flowchart TD
    LLM[LLM Streaming Output] --> Router{Content Type}
    Router -->|Markdown| SD[Streamdown]
    Router -->|Mermaid DSL| MM[Mermaid Engine]
    Router -->|Semantic Spec| SVG[Unified Semantic SVG]
    Router -->|Interactive UI| OUI[OpenUI Components]
    SD --> UI[Unified Chat Interface]
    MM --> UI
    SVG --> UI
    OUI --> UI`,
    },
  },

  // 31–33 Engineering & Modeling
  {
    index: '31',
    id: 'mmd-31-c4-component',
    category: 'engineering',
    nameZh: '组件架构图',
    nameEn: 'C4 Component Diagram',
    noteZh: '展示智能体运行时内任务规划、工具调度与记忆管理的依赖。',
    noteEn: 'Shows the planner, tool manager, and memory manager inside the agent runtime.',
    keyword: 'C4Component',
    spec: {
      code: `C4Component
    title Agent Runtime Components
    Container_Boundary(runtime, "Agent Runtime") {
      Component(planner, "Planner", "Python", "Breaks down tasks")
      Component(tools, "Tool Manager", "Python", "Runs tools")
      Component(memory, "Memory Manager", "Python", "Keeps context")
    }
    Rel(planner, tools, "Dispatches")
    Rel(planner, memory, "Reads context")
    Rel(tools, memory, "Stores results")
    UpdateRelStyle(planner, tools, $offsetX="-32", $offsetY="-19")
    UpdateRelStyle(planner, memory, $offsetX="12")
    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")`,
    },
  },
  {
    index: '32',
    id: 'mmd-32-c4-dynamic',
    category: 'engineering',
    nameZh: '动态架构图',
    nameEn: 'C4 Dynamic Diagram',
    noteZh: '按四个步骤标出任务提交、运行时推理和结果回传。',
    noteEn: 'Traces task submission, inference, and the streamed result in four steps.',
    keyword: 'C4Dynamic',
    spec: {
      code: `C4Dynamic
    title Agent Task Execution
    Person(user, "User")
    Container(ui, "Web UI", "React")
    Container(runtime, "Agent Runtime", "Python")
    System_Ext(model, "Model API")
    RelIndex(1, user, ui, "Submits task")
    RelIndex(2, ui, runtime, "Starts run")
    RelIndex(3, runtime, model, "Requests inference")
    RelIndex(4, runtime, ui, "Streams result")
    UpdateRelStyle(user, ui, $offsetX="-43", $offsetY="-20")
    UpdateRelStyle(ui, runtime, $offsetX="-35", $offsetY="-24")
    UpdateRelStyle(runtime, model, $offsetX="-46", $offsetY="-57")
    UpdateRelStyle(runtime, ui, $offsetX="14", $offsetY="22")
    UpdateLayoutConfig($c4ShapeInRow="2")`,
    },
  },
  {
    index: '33',
    id: 'mmd-33-usecase',
    category: 'engineering',
    nameZh: '用例图',
    nameEn: 'UML Use Case Diagram',
    noteZh: '区分用户与管理员在智能体平台上的用例。',
    noteEn: 'Separates user and administrator use cases for the agent platform.',
    keyword: 'usecase-beta',
    spec: {
      code: `usecase-beta
    direction LR
    actor User
    actor Admin
    systemBoundary "Agent Platform"
      submit("Submit Task")
      chat("Chat with Agent")
      tools("Manage Tools")
      logs("View Logs")
    end
    User --> submit
    User --> chat
    Admin --> tools
    Admin --> logs`,
    },
  },

  // 34–35 Data & Charts
  {
    index: '34',
    id: 'mmd-34-xy-line',
    category: 'data',
    nameZh: '折线图',
    nameEn: 'XY Line Chart',
    noteZh: '在零至五百毫秒的坐标轴上呈现半年平均响应延迟。',
    noteEn: 'Shows six months of average response latency on a 0–500 ms scale.',
    keyword: 'xychart-beta',
    spec: {
      code: `xychart-beta
    title "Average Response Latency"
    x-axis [Jul, Aug, Sep, Oct, Nov, Dec]
    y-axis "Latency (ms)" 0 --> 500
    line [420, 360, 385, 295, 240, 210]`,
    },
  },
  {
    index: '35',
    id: 'mmd-35-venn',
    category: 'data',
    nameZh: '韦恩图',
    nameEn: 'Venn Diagram',
    noteZh: '通过模型、调度框架与工具的交集说明智能体的能力来源。',
    noteEn: 'Maps agent capabilities to the overlaps between the model, harness, and tools.',
    keyword: 'venn-beta',
    spec: {
      code: `venn-beta
    title AI Agent Capabilities
    set Model
    set Harness
    set Tools
    union Model,Harness["Planning"]
    union Harness,Tools["Execution"]
    union Model,Tools["Function Calling"]
    union Model,Harness,Tools["AI Agent"]`,
    },
  },

  // 36–38 Infrastructure
  {
    index: '36',
    id: 'mmd-36-block',
    category: 'infrastructure',
    nameZh: '块状架构图',
    nameEn: 'Block Diagram',
    noteZh: '按层排列前端、网关、智能体模块与底层服务，并标出依赖。',
    noteEn: 'Lays out the frontend, gateway, agent modules, and backing services in rows.',
    keyword: 'block-beta',
    spec: {
      code: `block-beta
    columns 4
    frontend["React Frontend"]:4
    gateway["FastAPI Gateway"]:4
    planner["Planner"] tools["Tools"] memory["Memory"]:2
    model["LLM Provider"] database["Database"] redis["Redis"] vectors["Vector DB"]
    frontend --> gateway
    gateway --> planner
    gateway --> tools
    gateway --> memory
    planner --> model
    tools --> database
    memory --> redis
    memory --> vectors`,
    },
  },
  {
    index: '37',
    id: 'mmd-37-treeview',
    category: 'infrastructure',
    nameZh: '文件目录树',
    nameEn: 'File Tree View',
    noteZh: '展开智能体平台的前后端目录及部署文件。',
    noteEn: 'Expands the frontend and backend folders and deployment files.',
    keyword: 'treeView-beta',
    spec: {
      code: `treeView-beta
    agent-platform/
      frontend/
        src/
          components/
          hooks/
          renderers/
      backend/
        agents/
        tools/
        schemas/
      docker-compose.yml
      README.md`,
    },
  },
  {
    index: '38',
    id: 'mmd-38-swimlane',
    category: 'infrastructure',
    nameZh: '泳道图',
    nameEn: 'Swimlane Diagram',
    noteZh: '分泳道追踪用户、前端和智能体之间的任务交接。',
    noteEn: 'Tracks handoffs among the user, frontend, and agent.',
    keyword: 'swimlane-beta',
    spec: {
      code: `swimlane-beta TB
    subgraph User
      submit[Submit Task]
      review[Review Report]
    end
    subgraph Frontend
      send[Send Request]
      render[Render Result]
    end
    subgraph Agent
      plan[Plan Task]
      execute[Execute Tools]
    end
    submit --> send --> plan --> execute --> render --> review`,
    },
  },

  // 39–44 Advanced Modeling
  {
    index: '39',
    id: 'mmd-39-wardley',
    category: 'advanced',
    nameZh: '沃德利战略地图',
    nameEn: 'Wardley Map',
    noteZh: '按演进程度和用户可见性定位智能体平台的技术依赖。',
    noteEn: 'Positions agent platform dependencies by evolution and user visibility.',
    keyword: 'wardley-beta',
    spec: {
      code: `wardley-beta
    title AI Agent Technology Strategy
    size [720, 390]
    evolution Genesis -> Custom Built -> Product -> Commodity
    anchor User Experience [0.91, 0.31]
    component Agent Harness [0.70, 0.40]
    component Model API [0.53, 0.67]
    component Vector Database [0.37, 0.57]
    component Cloud Hosting [0.16, 0.84] label [-13, 20]
    User Experience -> Agent Harness
    Agent Harness -> Model API
    Agent Harness -> Vector Database
    Model API -> Cloud Hosting
    Vector Database -> Cloud Hosting`,
    },
  },
  {
    index: '40',
    id: 'mmd-40-cynefin',
    category: 'advanced',
    nameZh: '塞纳芬决策框架图',
    nameEn: 'Cynefin Framework',
    noteZh: '把自主研究、架构设计、生产故障与常规请求分到五个决策情境。',
    noteEn: 'Places research, architecture, incidents, and routine requests in five decision domains.',
    keyword: 'cynefin-beta',
    spec: {
      code: `cynefin-beta
    title Agent Decision Framework
    complex
      "Autonomous Research"
    complicated
      "System Architecture"
    chaotic
      "Production Outage"
    clear
      "Standard API Requests"
    confusion
      "Unclear Goal"`,
    },
  },
  {
    index: '41',
    id: 'mmd-41-eventmodeling',
    category: 'advanced',
    nameZh: '事件建模图',
    nameEn: 'Event Modeling',
    noteZh: '沿时间线追踪提交任务、工具完成、生成报告和结果预览。',
    noteEn: 'Follows task submission, tool completion, report creation, and result preview over time.',
    keyword: 'eventmodeling',
    spec: {
      code: `eventmodeling
    tf 01 ui ChatInterface
    tf 02 cmd SubmitTask
    tf 03 evt TaskCreated
    tf 04 pcr ExecuteAgent
    tf 05 evt ToolCompleted
    tf 06 evt ReportGenerated
    tf 07 rmo TaskResult
    tf 08 ui ResultPreview`,
    },
  },
  {
    index: '42',
    id: 'mmd-42-agentflow',
    category: 'advanced',
    nameZh: '智能体专用流程图',
    nameEn: 'Agentflow Diagram',
    noteZh: '把请求交给研究与编程智能体，在两段流程完成后交付报告。',
    noteEn: 'Passes a request through research and coding agents to produce a final report.',
    keyword: 'agentflow-beta',
    spec: {
      code: `agentflow-beta TB
    request["User Request"]@{ shape: input }
    flow research["Research Agent"]
      gather["Gather evidence"]@{ shape: task }
    end
    flow coding["Coding Agent"]
      check["Validate findings"]@{ shape: task }
    end
    report["Final Report"]@{ shape: action }
    request --> research --> coding --> report`,
    },
  },
  {
    index: '43',
    id: 'mmd-43-railroad',
    category: 'advanced',
    nameZh: '铁路语法图',
    nameEn: 'Railroad Diagram',
    noteZh: '以铁路语法图展示命令的可选开关与三个动作分支。',
    noteEn: 'Visualizes a command with an optional flag and three alternative actions.',
    keyword: 'railroad-ebnf-beta',
    spec: {
      code: `railroad-ebnf-beta
    command = "agent", action, ["--verbose"];
    action = "run" | "stop" | "status";`,
    },
  },
  {
    index: '44',
    id: 'mmd-44-info',
    category: 'advanced',
    nameZh: '版本信息图',
    nameEn: 'Mermaid Version Info',
    noteZh: '直接显示当前渲染引擎的版本。',
    noteEn: 'Displays the version reported by the installed rendering engine.',
    keyword: 'info',
    spec: { code: 'info' },
  },
];

export function serializeMermaidToOpenUI(spec: MermaidDiagramSpec): string {
  const hasOpts = Boolean(spec.options && Object.keys(spec.options).length > 0);
  const lines: string[] = [];
  lines.push(hasOpts ? 'root = MermaidDiagram(code, options)' : 'root = MermaidDiagram(code)');
  lines.push(`code = ${JSON.stringify(spec.code)}`);
  if (hasOpts && spec.options) {
    const entries = Object.entries(spec.options)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
    lines.push(`options = {${entries.join(', ')}}`);
  }
  return lines.join('\n');
}
