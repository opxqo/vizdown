(function(GenUI, DIL) {
  "use strict";
  const __modelGenUI = undefined;
function __dilSafe(evaluate,failureValue){try{return evaluate()}catch{return failureValue}}

DIL.render(
@(()=>{const __dilConstants=DIL.useConstants();const __dilModelDataBindings=DIL.useAppData((appData)=>appData.opGenui?.modelDataBindings??{});const [favorite,setFavorite]=DIL.useState(false,{key:"favorite"})
const [tab,setTab]=DIL.useState("overview",{key:"tab"})
const [agentName,setAgentName]=DIL.useState("Research Agent",{key:"agentName"})
const [prompt,setPrompt]=DIL.useState("分析 AI Agent 的技术发展趋势。",{key:"prompt"})
const [model,setModel]=DIL.useState("auto",{key:"model"})
const [mode,setMode]=DIL.useState("balanced",{key:"mode"})
const [temperature,setTemperature]=DIL.useState(0.7,{key:"temperature"})
const [webSearch,setWebSearch]=DIL.useState(true,{key:"webSearch"})
const [codeExecution,setCodeExecution]=DIL.useState(false,{key:"codeExecution"})
const [memory,setMemory]=DIL.useState(true,{key:"memory"})
const [selectedDate,setSelectedDate]=DIL.useState("2026-12-09",{key:"selectedDate"})
const [expanded,setExpanded]=DIL.useState(false,{key:"expanded"})
const [query,setQuery]=DIL.useState("",{key:"query"})
const [sort,setSort]=DIL.useState("desc",{key:"sort"})
const [progress,setProgress]=DIL.useState(65,{key:"progress"})
const [stage,setStage]=DIL.useState(2,{key:"stage"})
const [approval,setApproval]=DIL.useState("pending",{key:"approval"})
const [retryState,setRetryState]=DIL.useState("failed",{key:"retryState"})
const [toolDetail,setToolDetail]=DIL.useState(false,{key:"toolDetail"})
const [choice,setChoice]=DIL.useState("summary",{key:"choice"})
const [showConfig,setShowConfig]=DIL.useState(false,{key:"showConfig"})
const [page,setPage]=DIL.useState(1,{key:"page"})
const [feedback,setFeedback]=DIL.useState("",{key:"feedback"})
const [saved,setSaved]=DIL.useState(false,{key:"saved"})
const [checkedTasks,setCheckedTasks]=DIL.useState([true,true,false,false],{key:"checkedTasks"})
const demoConfig=__dilSafe(()=>({name:agentName,model,mode,temperature,tools:{webSearch,codeExecution,memory},task:prompt}),undefined)
const serviceRows=__dilSafe(()=>([{name:"Research Agent",tasks:1280,status:"Online"},{name:"Coding Agent",tasks:2160,status:"Online"},{name:"Browser Agent",tasks:1640,status:"Offline"},{name:"Analysis Agent",tasks:1920,status:"Online"},{name:"Writing Agent",tasks:960,status:"Online"}].filter(n=>n.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="desc"?b.tasks-a.tasks:a.tasks-b.tasks)),undefined)
const workflowSteps=__dilSafe(()=>([{n:"Understanding Request",d:"理解用户需求与输出约束"},{n:"Task Planning",d:"制定任务执行计划"},{n:"Tool Execution",d:"模拟调用外部工具"},{n:"Result Validation",d:"模拟验证执行结果"},{n:"Final Response",d:"完成模拟任务"}]),undefined)
return 
@(__dil.Fragment,null,
@("title",{"size":"xl"},"ChatGPT 结构化卡片与交互组件全景展示"),
@("text",{"color":"secondary","size":"sm"},"Rich Components · Generative UI · Agent Interaction Showcase"),
@("text",null,"你截图中的这一类内容，已经不属于普通 Markdown、Mermaid 或数据图表了，而是属于 ",
@("bold",null,"Generative UI（生成式用户界面）"),"。"),
@("text",null,"它可以根据用户的任务动态生成信息卡片、操作按钮、表单、选择器、任务进度和结果预览，让 AI 的回答从单纯的信息输出，变成可以实际操作的应用界面。"),
@("box",{"border":true,"radius":"xl","padding":4,"gap":3},
@("svg",{"viewBox":"0 0 340 173","width":"100%"},
@("rect",{"x":"99","y":"4","width":"142","height":"36","rx":"8","stroke":"#94a3b8","fill":"#94a3b8","fillOpacity":".08"}),
@("text",{"x":"170","y":"19","fontSize":"12","fontWeight":"600","textAnchor":"middle","fill":"currentColor"},"AI Response"),
@("text",{"x":"170","y":"32","fontSize":"9","textAnchor":"middle","fill":"currentColor","opacity":".6"},"Intelligent Output"),
@("path",{"d":"M170 40 V61 H83 V74 M170 61 H257 V74","stroke":"#94a3b8","fill":"none","strokeWidth":"1.4"}),__dilSafe(()=>(([{x:5,n:"Traditional UI",s:"Markdown Rendering",c:"#94a3b8"},{x:179,n:"Generative UI",s:"Dynamic Components",c:"#3b82f6"}]).map((n)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":n.x,"y":"74","width":"156","height":"42","rx":"7","fill":n.c,"fillOpacity":".08","stroke":n.c})),null),__dilSafe(()=>(
@("text",{"x":n.x+78,"y":"91","fontSize":"12","textAnchor":"middle","fontWeight":"600","fill":"currentColor"},n.n)),null),__dilSafe(()=>(
@("text",{"x":n.x+78,"y":"105","fontSize":"9","textAnchor":"middle","opacity":".6","fill":"currentColor"},n.s)),null))),null))),[]),
@("path",{"d":"M257 116 V128 H193 V137 M257 128 H306 V137","fill":"none","stroke":"#94a3b8"}),
@("rect",{"x":"143","y":"137","width":"100","height":"28","rx":"6","fill":"#8b5cf6","fillOpacity":".08","stroke":"#8b5cf6"}),
@("text",{"x":"193","y":"155","fontSize":"10","textAnchor":"middle","fill":"currentColor"},"Interactive Data"),
@("rect",{"x":"265","y":"137","width":"70","height":"28","rx":"6","fill":"#10b981","fillOpacity":".08","stroke":"#10b981"}),
@("text",{"x":"300","y":"155","fontSize":"10","textAnchor":"middle","fill":"currentColor"},"Actions"))),
@("text",null,"下面继续按照前面 SVG、Mermaid、数据图表的展示方式，实际呈现这一类 UI 组件的常见形态。可操作的控件均提供相应的交互逻辑，Agent 执行状态和业务数据则明确作为模拟示例。"),
@("divider",null),
@("title",{"size":"xl"},"一、基础信息卡片"),
@("caption",null,"Information & Content Cards"),
@("title",{"size":"lg"},"01. 结构化信息卡片 · Information Card"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"48px","radius":"xl","align":"center","justify":"center"},
@("icon",{"name":"bot","size":"2xl"})),
@("box",{"flex":1,"gap":0},
@("title",{"size":"lg"},"Research Agent"),
@("caption",null,"Autonomous Research Assistant")),
@("badge",{"color":"success"},"Ready")),
@("text",null,"具备联网检索、知识提取、数据分析与研究报告生成能力的智能体。"),
@("divider",null),__dilSafe(()=>(([{k:"运行模式",v:"Autonomous"},{k:"可用工具",v:"8 Tools"},{k:"上下文窗口",v:"128K Tokens"}]).map((n)=>__dilSafe(()=>(
@("row",{"align":"center"},__dilSafe(()=>(
@("caption",null,n.k)),null),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"sm","weight":"medium"},n.v)),null))),null))),[]),
@("divider",null),__dilSafe(()=>(
@("button",{"block":true,"onClick":()=>GenUI.copy(JSON.stringify({name:"Research Agent",mode:"Autonomous",tools:8,contextWindow:128000},null,2))},
@("icon",{"name":"copy","size":"sm"})," 复制 Agent 配置")),null)),
@("text",null,"这是你截图中的标准结构，适合展示 Agent、模型、插件、服务器和其他结构化对象。"),
@("title",{"size":"lg"},"02. 对象详情卡片 · Detail Card"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"48px","background":"surface-secondary","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"server","size":"2xl"})),
@("box",{"flex":1,"gap":0},
@("title",{"size":"lg"},"Agent Runtime Server"),
@("caption",null,"Ubuntu · Production Instance")),
@("row",{"align":"center","gap":1},
@("box",{"size":"7px","radius":"full","background":"#16a34a"}),
@("text",{"size":"sm","color":"success"},"Online"))),
@("divider",null),
@("grid",{"columns":3},
@("grid-item",null,
@("caption",null,"CPU"),
@("title",{"size":"xl"},"4 vCPU")),
@("grid-item",null,
@("caption",null,"Memory"),
@("title",{"size":"xl"},"8 GB")),
@("grid-item",null,
@("caption",null,"Storage"),
@("title",{"size":"xl"},"80 GB"))),
@("divider",null),__dilSafe(()=>(([{k:"Operating System",v:"Ubuntu 24.04 LTS"},{k:"Region",v:"US East"},{k:"Uptime",v:"32 days"},{k:"Environment",v:"Production"}]).map((n)=>__dilSafe(()=>(
@("row",null,__dilSafe(()=>(
@("caption",null,n.k)),null),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"sm"},n.v)),null))),null))),[])),
@("text",null,"适合设备信息、商品参数、软件配置、API 实体详情。"),
@("title",{"size":"lg"},"03. 数值指标卡片 · KPI Card"),
@("grid",{"columns":2,"gap":3},__dilSafe(()=>(([{name:"Total Requests",value:"86,420",change:"+24.8%",icon:"activity"},{name:"Success Rate",value:"98.6%",change:"+2.1%",icon:"circle-check"},{name:"Average Latency",value:"86 ms",change:"−18.4%",icon:"zap"},{name:"Active Agents",value:"128",change:"+12.5%",icon:"bot"}]).map((n)=>__dilSafe(()=>(
@("grid-item",null,
@("card",{"gap":2},
@("row",{"align":"center"},__dilSafe(()=>(
@("caption",null,n.name)),null),
@("spacer",null),__dilSafe(()=>(
@("icon",{"name":n.icon,"color":"secondary"})),null)),__dilSafe(()=>(
@("title",{"size":"2xl","tabularNums":true},n.value)),null),
@("text",{"size":"xs","color":"success"},__dilSafe(()=>(n.change),null)," vs last month")))),null))),[])),
@("text",null,"适合 Dashboard、服务器监控、数据分析报告和关键业务指标展示。"),
@("title",{"size":"lg"},"04. 收藏卡片 · Favorite Card"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"48px","radius":"lg","background":"surface-secondary","align":"center","justify":"center"},
@("icon",{"name":"brain","size":"2xl"})),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Advanced Reasoning Agent")),
@("caption",null,"Reasoning · Planning · Research")),__dilSafe(()=>(
@("button",{"variant":"ghost","size":"lg","onClick":()=>setFavorite(!favorite)},__dilSafe(()=>(
@("icon",{"name":favorite?"bookmark-check":"bookmark","color":favorite?"success":"secondary","size":"xl"})),null))),null)),"面向复杂研究任务的高级推理智能体。",
@("row",null,
@("caption",null,"支持 12 种工具"),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"sm","color":favorite?"success":"secondary"},favorite?"已收藏至演示列表":"尚未收藏")),null))),
@("text",null,"右上角的收藏按钮可以实际切换状态，但不会写入你的真实账户收藏列表。"),
@("title",{"size":"lg"},"05. 功能入口卡片 · Feature Cards"),
@("grid",{"columns":2,"gap":3},__dilSafe(()=>(([{n:"Deep Research",d:"深度检索与研究报告",i:"search",q:"介绍如何实现 Deep Research 智能体"},{n:"Code Assistant",d:"代码生成与调试",i:"code",q:"介绍如何实现 Code Assistant 智能体"},{n:"Data Analysis",d:"数据处理与可视化",i:"chart-no-axes-combined",q:"介绍如何实现 Data Analysis 智能体"},{n:"Browser Agent",d:"网页理解与自动化",i:"globe",q:"介绍如何实现 Browser Agent 智能体"}]).map((n)=>__dilSafe(()=>(
@("grid-item",null,__dilSafe(()=>(
@("pressable",{"border":true,"radius":"xl","padding":3,"gap":3,"onClick":()=>GenUI.issueNewTurn(n.q)},
@("box",{"size":"38px","radius":"md","background":"surface-secondary","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n.i,"size":"xl"})),null)),
@("text",null,__dilSafe(()=>(
@("bold",null,n.n)),null)),__dilSafe(()=>(
@("caption",null,n.d)),null),
@("row",{"align":"center"},
@("text",{"size":"sm","color":"secondary"},"了解详情"),
@("spacer",null),
@("icon",{"name":"arrow-up-right","size":"sm"})))),null))),null))),[])),
@("text",null,"整张卡片均可点击，点击后会实际提交对应的新对话请求。"),
@("title",{"size":"lg"},"06. 结构化列表 · Rich List"),
@("box",{"gap":3},__dilSafe(()=>(([{name:"Knowledge Retrieval",desc:"Vector search and semantic matching",icon:"database",version:"v2.1"},{name:"Web Search",desc:"Real-time information retrieval",icon:"globe",version:"v1.8"},{name:"Code Runtime",desc:"Isolated Python execution environment",icon:"terminal",version:"v3.0"},{name:"File Processing",desc:"PDF, document and spreadsheet parsing",icon:"files",version:"v1.5"}]).map((n,i)=>__dilSafe(()=>(
@(__dil.Fragment,null,
@("row",{"align":"center"},
@("box",{"size":"44px","background":"surface-secondary","radius":"lg","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n.icon,"size":"xl"})),null)),
@("box",{"flex":1,"gap":1},
@("text",null,__dilSafe(()=>(
@("bold",null,n.name)),null)),__dilSafe(()=>(
@("caption",null,n.desc)),null)),__dilSafe(()=>(
@("caption",null,n.version)),null)),(__dilSafe(()=>(i<3),false))?
@("divider",null):null)),null))),[])),
@("text",null,"相比每个对象都使用独立卡片，结构化列表更紧凑，适合工具清单、应用列表和搜索结果。"),
@("title",{"size":"lg"},"07. 横向轮播卡片 · Carousel"),
@("carousel",null,__dilSafe(()=>(([{name:"Research",icon:"search",desc:"知识检索与分析",color:"#3b82f6"},{name:"Coding",icon:"code",desc:"代码编写与调试",color:"#8b5cf6"},{name:"Browser",icon:"globe",desc:"网页交互与浏览",color:"#14b8a6"},{name:"Writing",icon:"pen-line",desc:"文章与文档创作",color:"#f59e0b"},{name:"Analysis",icon:"chart-no-axes-combined",desc:"数据分析与统计",color:"#6366f1"}]).map((n)=>__dilSafe(()=>(
@("carousel-item",{"width":"172px"},
@("box",{"gap":3},
@("box",{"height":"100px","radius":"lg","background":"surface-secondary","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n.icon,"size":"3xl","color":n.color})),null)),
@("text",null,
@("bold",null,__dilSafe(()=>(n.name),null)," Agent")),__dilSafe(()=>(
@("caption",null,n.desc)),null),__dilSafe(()=>(
@("button",{"block":true,"size":"sm","variant":"outline","onClick":()=>GenUI.copy(n.name+" Agent")},"复制名称")),null)))),null))),[])),
@("text",null,"适合 Agent 市场、应用推荐、资源浏览以及多结果展示。可以横向滑动查看更多卡片。"),
@("title",{"size":"lg"},"08. 选项卡卡片 · Tabs"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("icon",{"name":"box","size":"xl"}),
@("title",null,"Agent Runtime")),__dilSafe(()=>(
@("segmented-control",{"value":tab,"onChange":setTab,"options":[{"label": "概览", "value": "overview"}, {"label": "工具", "value": "tools"}, {"label": "配置", "value": "settings"}]})),null),(__dilSafe(()=>(tab==="overview"),false))?
@(__dil.Fragment,null,
@("text",null,
@("bold",null,"Runtime Overview")),
@("text",null,"Agent Runtime 负责管理任务规划、模型推理、工具调用及上下文。"),
@("grid",{"columns":2},
@("grid-item",null,
@("caption",null,"当前 Agent"),
@("title",{"size":"xl"},"8")),
@("grid-item",null,
@("caption",null,"已执行任务"),
@("title",{"size":"xl"},"1,280")))):(__dilSafe(()=>(tab==="tools"),false))?
@(__dil.Fragment,null,
@("text",null,
@("bold",null,"Available Tools")),__dilSafe(()=>((["Web Search","Python Runtime","Vector Database","File Parser"]).map((n)=>__dilSafe(()=>(
@("row",{"align":"center"},
@("icon",{"name":"wrench","color":"secondary"}),__dilSafe(()=>(
@("text",{"size":"sm"},n)),null),
@("spacer",null),
@("text",{"color":"success","size":"xs"},"Enabled"))),null))),[])):
@(__dil.Fragment,null,
@("text",null,
@("bold",null,"Runtime Configuration")),
@("table",null,
@("table-row",null,
@("table-cell",{"header":true},
@("text",null,"参数")),
@("table-cell",{"header":true},
@("text",null,"当前值"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"Max steps")),
@("table-cell",null,
@("text",null,"10"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"Timeout")),
@("table-cell",null,
@("text",null,"120s"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"Concurrency")),
@("table-cell",null,
@("text",null,"4"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"Retry")),
@("table-cell",null,
@("text",null,"3")))))),
@("text",null,"点击不同选项卡，可以实际切换卡片内部的信息内容。"),
@("divider",null),
@("title",{"size":"xl"},"二、状态提示与反馈组件"),
@("caption",null,"Status, Feedback & Notifications"),
@("title",{"size":"lg"},"09. 状态指示器 · Status Indicators"),
@("box",{"border":true,"radius":"lg","padding":3,"gap":3},__dilSafe(()=>(([{n:"Completed",d:"任务已成功完成",i:"circle-check",c:"success"},{n:"Running",d:"任务正在执行",i:"loader",c:"info"},{n:"Pending",d:"等待任务调度",i:"clock",c:"secondary"},{n:"Warning",d:"存在需要关注的问题",i:"alert-triangle",c:"warning"},{n:"Failed",d:"任务执行失败",i:"circle-x",c:"danger"},{n:"Paused",d:"任务已暂停",i:"pause-circle",c:"secondary"}]).map((n,i)=>__dilSafe(()=>(
@(__dil.Fragment,null,
@("row",{"align":"center"},__dilSafe(()=>(
@("icon",{"name":n.i,"color":n.c,"size":"lg"})),null),
@("box",{"flex":1,"gap":0},
@("text",null,__dilSafe(()=>(
@("bold",null,n.n)),null)),__dilSafe(()=>(
@("caption",null,n.d)),null)),__dilSafe(()=>(
@("text",{"size":"xs","color":n.c},n.n)),null)),(__dilSafe(()=>(i<5),false))?
@("divider",null):null)),null))),[])),
@("text",null,"通过图标、文字和语义色表达状态，而不是仅依赖颜色。"),
@("title",{"size":"lg"},"10. 提示与警告 · Alert"),
@("box",{"gap":3},
@("row",{"align":"start"},
@("icon",{"name":"info","size":"lg","color":"info"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"系统提示")),
@("text",{"color":"secondary","size":"sm"},"当前任务启用了知识库检索，可提供更丰富的上下文信息。"))),
@("divider",null),
@("row",{"align":"start"},
@("icon",{"name":"circle-check","size":"lg","color":"success"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"操作成功")),
@("text",{"color":"secondary","size":"sm"},"Agent 配置已通过验证。"))),
@("divider",null),
@("row",{"align":"start"},
@("icon",{"name":"alert-triangle","size":"lg","color":"warning"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"资源警告")),
@("text",{"color":"secondary","size":"sm"},"上下文窗口使用率接近 90%，建议压缩历史消息。"))),
@("divider",null),
@("row",{"align":"start"},
@("icon",{"name":"circle-x","size":"lg","color":"danger"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"执行失败")),
@("text",{"color":"secondary","size":"sm"},"外部工具请求超时，请检查网络连接。")))),
@("text",null,"以上为通知样式示例，不代表实际系统出现异常。"),
@("title",{"size":"lg"},"11. 动态进度条 · Progress Bar"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"Document Processing")),__dilSafe(()=>(
@("caption",null,progress===100?"Processing complete":"Processing documents")),null)),
@("title",{"size":"2xl","tabularNums":true},__dilSafe(()=>(progress),null),"%")),
@("box",{"height":"8px","background":"surface-tertiary","radius":"full","clip":true},__dilSafe(()=>(
@("box",{"height":"8px","width":`${progress}%`,"background":progress===100?"#16a34a":"#3b82f6","radius":"full"})),null)),__dilSafe(()=>(
@("slider",{"min":0,"max":100,"step":1,"value":progress,"onChange":setProgress})),null),
@("row",{"align":"center"},
@("caption",null,"已处理 ",__dilSafe(()=>(progress),null)," / 100 个文件"),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>setProgress(0)},"重置")),null),__dilSafe(()=>(
@("button",{"size":"sm","onClick":()=>setProgress(100)},"完成")),null))),
@("text",null,"可拖动滑块来改变模拟任务进度。"),
@("title",{"size":"lg"},"12. 多指标资源进度 · Resource Monitor"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("icon",{"name":"activity","size":"xl"}),
@("title",null,"Resource Utilization")),__dilSafe(()=>(([{n:"Context Window",v:68,s:"87,040 / 128,000 tokens",c:"#3b82f6"},{n:"Memory Usage",v:42,s:"3.36 / 8 GB",c:"#8b5cf6"},{n:"CPU Utilization",v:84,s:"3.36 / 4 vCPU",c:"#f59e0b"},{n:"Storage Usage",v:26,s:"20.8 / 80 GB",c:"#10b981"}]).map((n)=>__dilSafe(()=>(
@("box",{"gap":1},
@("row",null,__dilSafe(()=>(
@("text",{"size":"sm","weight":"medium"},n.n)),null),
@("spacer",null),
@("text",{"size":"sm","tabularNums":true},__dilSafe(()=>(n.v),null),"%")),
@("box",{"height":"7px","background":"surface-tertiary","radius":"full","clip":true},__dilSafe(()=>(
@("box",{"height":"7px","width":`${n.v}%`,"background":n.c,"radius":"full"})),null)),__dilSafe(()=>(
@("caption",null,n.s)),null))),null))),[])),
@("text",null,"适合服务器运维、Token 配额、API 用量及任务资源监控。"),
@("title",{"size":"lg"},"13. 可折叠详情 · Accordion / Collapsible"),
@("card",{"gap":2},__dilSafe(()=>(
@("pressable",{"onClick":()=>setExpanded(!expanded)},
@("row",{"align":"center"},
@("icon",{"name":"terminal","color":"secondary"}),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Execution Details")),
@("caption",null,"查看任务执行详细日志")),__dilSafe(()=>(
@("icon",{"name":expanded?"chevron-up":"chevron-down"})),null)))),null),(__dilSafe(()=>(expanded),false))?
@(__dil.Fragment,null,
@("divider",null),
@("box",{"background":"surface-secondary","radius":"md","padding":3,"gap":2},__dilSafe(()=>((["[INFO] Runtime initialized","[INFO] Model connection established","[INFO] Tool registry loaded","[INFO] Task execution completed"]).map((n)=>__dilSafe(()=>(
@("text",{"size":"sm"},__dilSafe(()=>(
@("code",null,n)),null))),null))),[])),
@("caption",null,"示例日志，仅用于展示展开和收起效果。")):null),
@("text",null,"点击标题即可展开或收起。这种组件尤其适合工具参数、技术细节和执行记录，能避免对话页面被大量日志占满。"),
@("title",{"size":"lg"},"14. 弹出式解释 · Popover"),
@("card",{"gap":3},
@("title",null,"Model Parameters"),__dilSafe(()=>(([{name:"Temperature",value:"0.7",desc:"用于调节模型采样的随机程度。具体效果与模型实现有关。"},{name:"Context Window",value:"128K",desc:"模型能够处理的上下文范围，以 Token 为单位。"},{name:"Max Steps",value:"10",desc:"本示例 Agent 工作流所允许的最大执行步数。"}]).map((n)=>__dilSafe(()=>(
@("row",{"align":"center"},__dilSafe(()=>(
@("text",{"size":"sm"},n.name)),null),
@("popover",null,
@("popover-trigger",null,
@("icon",{"name":"info","color":"secondary","size":"sm"})),
@("popover-content",null,
@("text",null,__dilSafe(()=>(
@("bold",null,n.name)),null)),__dilSafe(()=>(
@("text",null,n.desc)),null))),
@("spacer",null),__dilSafe(()=>(
@("text",{"tabularNums":true,"weight":"medium"},n.value)),null))),null))),[])),
@("text",null,"点击信息图标，可实际查看对应参数说明。"),
@("divider",null),
@("title",{"size":"xl"},"三、输入控件与交互表单"),
@("caption",null,"Input Controls & Form Components"),
@("title",{"size":"lg"},"15. 单行输入框 · Input"),
@("box",{"gap":2},
@("label",null,"Agent Name"),__dilSafe(()=>(
@("input",{"value":agentName,"onChange":setAgentName,"placeholder":"请输入智能体名称"})),null),
@("caption",null,"当前输入值：",__dilSafe(()=>(agentName||"未填写"),null))),
@("text",null,"输入内容会实时更新下方文本。"),
@("title",{"size":"lg"},"16. 多行文本输入框 · Textarea"),
@("box",{"gap":2},
@("label",null,"Task Prompt"),__dilSafe(()=>(
@("textarea",{"rows":4,"value":prompt,"onChange":setPrompt,"placeholder":"请描述你希望 Agent 完成的任务……"})),null),
@("row",{"align":"center"},
@("caption",null,"已输入 ",__dilSafe(()=>(prompt.length),null)," 个字符"),
@("spacer",null),__dilSafe(()=>(
@("button",{"size":"sm","variant":"outline","onClick":()=>setPrompt("")},"清空")),null),__dilSafe(()=>(
@("button",{"size":"sm","variant":"outline","onClick":()=>GenUI.copy(prompt)},
@("icon",{"name":"copy","size":"sm"})," 复制")),null))),
@("text",null,"适合提示词编辑、需求填写、代码输入和文本修改。"),
@("title",{"size":"lg"},"17. 下拉选择器 · Select"),
@("box",{"gap":2},
@("label",null,"选择模型供应商"),__dilSafe(()=>(
@("select",{"value":model,"onChange":setModel,"options":[{"label": "Auto · 自动选择", "value": "auto"}, {"label": "OpenAI · GPT", "value": "openai"}, {"label": "Anthropic · Claude", "value": "anthropic"}, {"label": "Google · Gemini", "value": "google"}, {"label": "DeepSeek", "value": "deepseek"}, {"label": "Local Model · 本地模型", "value": "local"}]})),null),
@("caption",null,"当前选择：",__dilSafe(()=>(model),null))),
@("text",null,"这里只是在设置示例 Agent 的模型供应商，并不会改变当前 ChatGPT 模型。"),
@("title",{"size":"lg"},"18. 分段选择器 · Segmented Control"),
@("card",{"gap":3},
@("label",null,"Execution Mode"),__dilSafe(()=>(
@("segmented-control",{"value":mode,"onChange":setMode,"options":[{"label": "快速", "value": "fast"}, {"label": "均衡", "value": "balanced"}, {"label": "深度", "value": "deep"}]})),null),__dilSafe(()=>(([{id:"fast",title:"Fast Mode",desc:"优先响应速度，适合简单问答与短任务。",icon:"zap"},{id:"balanced",title:"Balanced Mode",desc:"平衡处理速度、执行成本与任务质量。",icon:"scale"},{id:"deep",title:"Deep Mode",desc:"优先任务分析和多步骤执行，适合复杂研究。",icon:"brain"}].filter(n=>n.id===mode)).map((n)=>__dilSafe(()=>(
@("row",{"align":"center"},
@("box",{"size":"44px","radius":"lg","background":"surface-secondary","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n.icon,"size":"xl"})),null)),
@("box",{"flex":1,"gap":1},
@("text",null,__dilSafe(()=>(
@("bold",null,n.title)),null)),__dilSafe(()=>(
@("caption",null,n.desc)),null)))),null))),[])),
@("text",null,"适合多个互斥选项之间的快速切换。"),
@("title",{"size":"lg"},"19. 单选框 · Radio Group"),
@("card",{"gap":3},
@("text",null,
@("bold",null,"选择报告输出形式")),__dilSafe(()=>(
@("radio-group",{"value":choice,"onChange":setChoice},
@("radio",{"value":"summary"},
@("box",{"gap":1},
@("text",null,
@("bold",null,"简要摘要")),
@("caption",null,"只包含核心结论与重点信息。"))),
@("radio",{"value":"detailed"},
@("box",{"gap":1},
@("text",null,
@("bold",null,"详细报告")),
@("caption",null,"包含分析过程、数据及参考来源。"))),
@("radio",{"value":"academic"},
@("box",{"gap":1},
@("text",null,
@("bold",null,"学术研究格式")),
@("caption",null,"采用研究背景、方法、结果与讨论结构。"))))),null),
@("divider",null),
@("caption",null,"已选择：",__dilSafe(()=>(({summary:"简要摘要",detailed:"详细报告",academic:"学术研究格式"})[choice]),null))),
@("text",null,"适合需要说明选项差异的单选场景。"),
@("title",{"size":"lg"},"20. 多选框 · Checkbox"),
@("card",{"gap":3},
@("text",null,
@("bold",null,"Agent Tool Permissions")),__dilSafe(()=>(
@("checkbox",{"checked":webSearch,"onChange":setWebSearch},
@("box",{"gap":1},
@("text",null,
@("bold",null,"Web Search")),
@("caption",null,"允许智能体进行联网信息检索。")))),null),__dilSafe(()=>(
@("checkbox",{"checked":codeExecution,"onChange":setCodeExecution},
@("box",{"gap":1},
@("text",null,
@("bold",null,"Code Execution")),
@("caption",null,"允许智能体使用代码运行环境。")))),null),__dilSafe(()=>(
@("checkbox",{"checked":memory,"onChange":setMemory},
@("box",{"gap":1},
@("text",null,
@("bold",null,"Memory System")),
@("caption",null,"允许智能体使用上下文记忆。")))),null),
@("divider",null),
@("caption",null,"已启用 ",__dilSafe(()=>([webSearch,codeExecution,memory].filter(Boolean).length),null)," / 3 项示例权限")),
@("title",{"size":"lg"},"21. 任务检查清单 · Interactive Checklist"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"Project Launch Checklist")),
@("caption",null,"项目发布前检查")),
@("title",{"size":"lg","tabularNums":true},__dilSafe(()=>(checkedTasks.filter(Boolean).length),null),"/4")),
@("box",{"height":"6px","radius":"full","background":"surface-tertiary","clip":true},__dilSafe(()=>(
@("box",{"height":"6px","radius":"full","background":"#16a34a","width":`${checkedTasks.filter(Boolean).length*25}%`})),null)),__dilSafe(()=>((["完成 Agent 后端开发","完成前端富文本渲染","完成工具权限与安全检查","完成生产环境部署"]).map((n,i)=>__dilSafe(()=>(__dilSafe(()=>(
@("checkbox",{"checked":checkedTasks[i],"lineThrough":checkedTasks[i],"onChange":v=>setCheckedTasks(old=>old.map((x,j)=>i===j?v:x))},n)),null)),null))),[]),__dilSafe(()=>(
@("caption",null,checkedTasks.every(Boolean)?"所有检查项均已完成。":"勾选项目可实时更新完成进度。")),null)),
@("text",null,"与普通 Markdown 任务清单不同，这里的复选框可以实际修改状态，并与进度条联动。"),
@("title",{"size":"lg"},"22. 滑块控件 · Slider"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Temperature")),
@("caption",null,"示例模型采样参数")),__dilSafe(()=>(
@("title",{"size":"2xl","tabularNums":true},temperature.toFixed(1))),null)),__dilSafe(()=>(
@("slider",{"min":0,"max":2,"step":0.1,"value":temperature,"onChange":setTemperature})),null),
@("row",{"justify":"between"},
@("caption",null,"更确定"),
@("caption",null,"更多随机性")),
@("divider",null),
@("row",{"align":"center"},
@("caption",null,"参数预设"),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>setTemperature(0.2)},"0.2")),null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>setTemperature(0.7)},"0.7")),null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>setTemperature(1.2)},"1.2")),null))),
@("text",null,"适合数值参数、模型配置、计算器和资源分配。"),
@("title",{"size":"lg"},"23. 日期选择器 · Date Picker"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("icon",{"name":"calendar","size":"xl"}),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Report Schedule")),
@("caption",null,"选择报告计划日期"))),__dilSafe(()=>(
@("date-picker",{"block":true,"value":selectedDate,"onChange":setSelectedDate})),null),
@("row",null,
@("caption",null,"当前日期选择"),
@("spacer",null),
@("text",null,__dilSafe(()=>(
@("bold",null,selectedDate||"尚未选择")),null))),
@("caption",null,"仅演示日期选择，不会创建日历事件或后台任务。")),
@("title",{"size":"lg"},"24. 联动配置面板 · Configuration Panel"),
@("text",null,"前面的名称、模型、执行模式、权限与 Temperature 都是独立控件。下面将它们组合起来，形成真正的参数联动界面。"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"40px","background":"surface-secondary","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"settings","size":"xl"})),
@("box",{"flex":1,"gap":0},
@("title",{"size":"lg"},"Agent Settings"),
@("caption",null,"Runtime Configuration"))),
@("divider",null),
@("label",null,"Agent 名称"),__dilSafe(()=>(
@("input",{"value":agentName,"onChange":v=>{setAgentName(v);setSaved(false)}})),null),
@("label",null,"模型供应商"),__dilSafe(()=>(
@("select",{"value":model,"onChange":v=>{setModel(v);setSaved(false)},"options":[{"label": "Auto", "value": "auto"}, {"label": "OpenAI", "value": "openai"}, {"label": "Anthropic", "value": "anthropic"}, {"label": "Google", "value": "google"}, {"label": "DeepSeek", "value": "deepseek"}, {"label": "Local Model", "value": "local"}]})),null),
@("label",null,"执行模式"),__dilSafe(()=>(
@("segmented-control",{"value":mode,"onChange":v=>{setMode(v);setSaved(false)},"options":[{"label": "Fast", "value": "fast"}, {"label": "Balanced", "value": "balanced"}, {"label": "Deep", "value": "deep"}]})),null),
@("row",null,
@("label",null,"Temperature"),
@("spacer",null),
@("text",null,__dilSafe(()=>(
@("bold",null,temperature.toFixed(1))),null))),__dilSafe(()=>(
@("slider",{"min":0,"max":2,"step":0.1,"value":temperature,"onChange":v=>{setTemperature(v);setSaved(false)}})),null),
@("divider",null),
@("text",null,
@("bold",null,"工具权限")),__dilSafe(()=>(
@("checkbox",{"checked":webSearch,"onChange":v=>{setWebSearch(v);setSaved(false)}},"Web Search")),null),__dilSafe(()=>(
@("checkbox",{"checked":codeExecution,"onChange":v=>{setCodeExecution(v);setSaved(false)}},"Code Execution")),null),__dilSafe(()=>(
@("checkbox",{"checked":memory,"onChange":v=>{setMemory(v);setSaved(false)}},"Memory System")),null),
@("divider",null),
@("row",null,__dilSafe(()=>(
@("button",{"variant":"outline","onClick":()=>{setAgentName("Research Agent");setModel("auto");setMode("balanced");setTemperature(0.7);setWebSearch(true);setCodeExecution(false);setMemory(true);setPrompt("分析 AI Agent 的技术发展趋势。");setSaved(false)}},"恢复默认")),null),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"outline","onClick":()=>setShowConfig(!showConfig)},showConfig?"收起 JSON":"预览 JSON")),null),__dilSafe(()=>(
@("button",{"onClick":()=>{setSaved(true);setShowConfig(true)}},"确认配置")),null)),(__dilSafe(()=>(saved),false))?
@("row",{"align":"center"},
@("icon",{"name":"circle-check","color":"success"}),
@("text",{"color":"success","size":"sm"},"已确认演示配置，未写入外部服务。")):null,(__dilSafe(()=>(showConfig),false))?
@("box",{"background":"surface-secondary","radius":"lg","padding":3,"gap":1},
@("row",{"align":"center"},
@("text",null,
@("bold",null,"Configuration JSON")),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"ghost","size":"sm","onClick":()=>GenUI.copy(JSON.stringify(demoConfig,null,2))},
@("icon",{"name":"copy","size":"sm"})," 复制")),null)),__dilSafe(()=>((JSON.stringify(demoConfig,null,2).split("\n")).map((line)=>__dilSafe(()=>(
@("text",{"size":"xs","preserveWhitespace":true},__dilSafe(()=>(
@("code",null,line)),null))),null))),[])):null),
@("text",null,"这个配置面板已经具备基本的双向数据绑定、参数管理、JSON 生成与复制能力。"),
@("divider",null),
@("title",{"size":"xl"},"四、结构化数据与结果浏览"),
@("caption",null,"Structured Data & Result Browsing"),
@("title",{"size":"lg"},"25. 可搜索、可排序的数据表格"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":0},
@("title",null,"Agent Performance"),
@("caption",null,"示例运行性能数据")),
@("icon",{"name":"table","color":"secondary","size":"lg"})),
@("row",{"align":"center"},
@("box",{"flex":1},__dilSafe(()=>(
@("input",{"placeholder":"搜索 Agent 名称","value":query,"onChange":setQuery})),null)),
@("box",{"width":"132px"},__dilSafe(()=>(
@("select",{"size":"md","value":sort,"onChange":setSort,"options":[{"label": "任务量降序", "value": "desc"}, {"label": "任务量升序", "value": "asc"}]})),null))),
@("table",null,
@("table-row",null,
@("table-cell",null,"Agent"),
@("table-cell",null,"状态"),
@("table-cell",{"align":"end"},"任务量")),__dilSafe(()=>((serviceRows).map((n)=>__dilSafe(()=>(
@("table-row",null,
@("table-cell",null,__dilSafe(()=>(
@("text",{"size":"sm","weight":"medium"},n.name)),null)),
@("table-cell",null,
@("row",{"align":"center","gap":1},__dilSafe(()=>(
@("box",{"size":"6px","radius":"full","background":n.status==="Online"?"#16a34a":"#94a3b8"})),null),__dilSafe(()=>(
@("text",{"size":"xs","color":"secondary"},n.status)),null))),
@("table-cell",{"align":"end"},__dilSafe(()=>(
@("text",{"size":"sm","tabularNums":true},n.tasks.toLocaleString())),null)))),null))),[])),(__dilSafe(()=>(serviceRows.length===0),false))?
@("box",{"align":"center","padding":4,"gap":2},
@("icon",{"name":"search-x","color":"secondary","size":"2xl"}),
@("text",null,
@("bold",null,"没有匹配结果")),
@("caption",null,"尝试修改搜索关键词。")):null,
@("row",{"align":"center"},
@("caption",null,"共 ",__dilSafe(()=>(serviceRows.length),null)," 条记录"),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>GenUI.copy("Agent,Status,Tasks\n"+serviceRows.map(n=>`${n.name},${n.status},${n.tasks}`).join("\n"))},
@("icon",{"name":"copy","size":"sm"})," 复制 CSV")),null))),
@("text",null,"你可以实际搜索、排序，以及复制筛选后的数据。这比 GFM Markdown 表格更接近真实数据管理界面。"),
@("title",{"size":"lg"},"26. 分页数据列表 · Pagination"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("title",null,"Execution History"),
@("spacer",null),
@("caption",null,"共 12 条模拟记录")),__dilSafe(()=>((Array.from({length:4},(_,i)=>i+(page-1)*4+1)).map((n)=>__dilSafe(()=>(
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"36px","radius":"md","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n%3===0?"file-code":"file-text","color":"secondary"})),null)),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Task-",__dilSafe(()=>(String(n).padStart(4,"0")),null))),__dilSafe(()=>(
@("caption",null,["Research","Analysis","Code Execution"][n%3])),null)),
@("text",{"color":"success","size":"xs"},"Completed"))),null))),[]),
@("divider",null),
@("row",{"align":"center","justify":"center"},__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","disabled":page===1,"onClick":()=>setPage(page-1)},
@("icon",{"name":"chevron-left","size":"sm"}))),null),__dilSafe(()=>(([1,2,3]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(
@("button",{"size":"sm","variant":page===n?"solid":"outline","onClick":()=>setPage(n)},n)),null)),null))),[]),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","disabled":page===3,"onClick":()=>setPage(page+1)},
@("icon",{"name":"chevron-right","size":"sm"}))),null))),
@("text",null,"适合历史记录、长列表、搜索结果和大量工具输出。"),
@("title",{"size":"lg"},"27. 空状态 · Empty State"),
@("box",{"border":true,"radius":"xl","padding":5,"align":"center","gap":3},
@("box",{"size":"64px","background":"surface-secondary","radius":"xl","align":"center","justify":"center"},
@("icon",{"name":"folder-open","size":"3xl","color":"secondary"})),
@("title",{"size":"lg"},"No tasks yet"),
@("text",{"color":"secondary","textAlign":"center","size":"sm"},"当前演示工作区没有任务。创建一个新任务，即可开始使用智能体。"),__dilSafe(()=>(
@("button",{"onClick":()=>GenUI.issueNewTurn("帮我规划一个 AI Agent 开发任务，并拆分为具体执行步骤。")},
@("icon",{"name":"plus","size":"sm"})," 创建任务计划")),null)),
@("text",null,"空状态不应只有一行“暂无数据”，还应该让用户知道下一步能够做什么。"),
@("title",{"size":"lg"},"28. 文件附件卡片 · Artifact Card"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"48px","background":"surface-secondary","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"file-json","size":"2xl"})),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"agent-card-demo.json")),
@("caption",null,"JSON Configuration · 164 B")),
@("icon",{"name":"circle-check","color":"success"})),
@("text",{"size":"sm","color":"secondary"},"Research Agent 的示例配置文件，包含运行模式、最大执行步数、工具权限及审批设置。"),
@("divider",null),
@("row",{"align":"center"},
@("text",null,__dilSafe(()=>(
@(Link,{"url":"sandbox:/mnt/data/agent-card-demo.json","title":"下载 JSON 文件","__resolutionId":"25bfac6e-fbcd-5e68-a028-1e13eb99de53"})),null)),
@("spacer",null),__dilSafe(()=>(
@("button",{"size":"sm","variant":"outline","onClick":()=>GenUI.copy(JSON.stringify({name:"Research Agent",mode:"balanced",maxSteps:10,tools:["web_search","knowledge_retrieval"],requireApproval:true,demo:true},null,2))},
@("icon",{"name":"copy","size":"sm"})," 复制内容")),null))),
@("text",null,"这个文件已经真实创建并通过 JSON 格式检查，可以实际下载，而不是模拟文件附件。"),
@("title",{"size":"lg"},"29. 外部资源链接卡片 · Resource Card"),
@("box",{"gap":3},
@("row",{"align":"center"},
@("favicon",{"url":"https://react.dev","size":"28px"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://react.dev/","__resolutionId":"dedf923e-efb9-5796-821d-1bd07d4a9183"},"React Documentation")),null))),
@("caption",null,"React 官方文档 · 组件与状态管理")),__dilSafe(()=>(
@("button",{"variant":"ghost","size":"sm","onClick":()=>GenUI.openUrl("https://react.dev/")},
@("icon",{"name":"external-link"}))),null)),
@("divider",null),
@("row",{"align":"center"},
@("favicon",{"url":"https://streamdown.ai","size":"28px"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://streamdown.ai/","__resolutionId":"4ddbf0e3-3cd8-5180-91fb-b24f383fd167"},"Streamdown")),null))),
@("caption",null,"面向流式 Markdown 的渲染工具")),__dilSafe(()=>(
@("button",{"variant":"ghost","size":"sm","onClick":()=>GenUI.openUrl("https://streamdown.ai/")},
@("icon",{"name":"external-link"}))),null)),
@("divider",null),
@("row",{"align":"center"},
@("favicon",{"url":"https://ui.shadcn.com","size":"28px"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://ui.shadcn.com/","__resolutionId":"3e979f04-30fe-57ef-933b-57fafb04a40e"},"shadcn/ui")),null))),
@("caption",null,"可定制的 React UI 组件集合")),__dilSafe(()=>(
@("button",{"variant":"ghost","size":"sm","onClick":()=>GenUI.openUrl("https://ui.shadcn.com/")},
@("icon",{"name":"external-link"}))),null))),
@("text",null,"这类组件适用于参考资料、知识检索结果、应用推荐及文献列表。这里是外部资源入口，并非本轮实际检索产生的引用。"),
@("divider",null),
@("title",{"size":"xl"},"五、AI Agent 专用交互组件"),
@("caption",null,"Agent-Native Interaction Components"),
@("text",null,"这部分是整套组件体系中最值得关注的地方。普通 React 管理后台也有卡片和表单，但 Agent 应用还需要把任务规划、工具调用、执行反馈与用户操作结合起来。"),
@("title",{"size":"lg"},"30. 任务规划卡片 · Task Plan"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"40px","radius":"lg","background":"surface-secondary","align":"center","justify":"center"},
@("icon",{"name":"list-checks","size":"xl"})),
@("box",{"flex":1,"gap":0},
@("title",null,"Research Plan"),
@("caption",null,"AI Agent 技术发展研究任务"))),
@("divider",null),
@("list",{"marker":"number","gap":3},
@("list-item",null,
@("text",null,
@("bold",null,"确定研究范围")),
@("caption",null,"明确核心概念、研究目标与输出要求。")),
@("list-item",null,
@("text",null,
@("bold",null,"检索相关资料")),
@("caption",null,"收集技术文档、开源项目及研究文献。")),
@("list-item",null,
@("text",null,
@("bold",null,"分析技术路线")),
@("caption",null,"比较 Model、Harness、RAG 和工具调用方案。")),
@("list-item",null,
@("text",null,
@("bold",null,"生成研究报告")),
@("caption",null,"输出结构化分析结果及参考来源。"))),
@("divider",null),__dilSafe(()=>(
@("button",{"block":true,"onClick":()=>GenUI.issueNewTurn("按照以下计划开展 AI Agent 技术发展研究：确定研究范围、检索相关资料、分析技术路线、生成研究报告。")},"按此计划开始研究 ",
@("icon",{"name":"arrow-right","size":"sm"}))),null)),
@("text",null,"这类卡片让用户在复杂任务真正开始前，了解 Agent 准备完成哪些工作。"),
@("title",{"size":"lg"},"31. 动态任务执行时间线 · Execution Timeline"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":1},
@("title",{"size":"lg"},"Agent Execution"),
@("caption",null,"任务生命周期交互演示")),
@("title",{"size":"xl","tabularNums":true},__dilSafe(()=>(stage*20),null),"%")),
@("box",{"background":"surface-tertiary","height":"6px","radius":"full","clip":true},__dilSafe(()=>(
@("box",{"background":stage===5?"#16a34a":"#3b82f6","height":"6px","width":`${stage*20}%`,"radius":"full"})),null)),
@("list",{"connector":"solid","gap":4},__dilSafe(()=>((workflowSteps).map((n,i)=>__dilSafe(()=>(
@("list-item",{"marker":
@("box",{"size":"29px","radius":"full","background":"surface-secondary","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":i<stage?"check":i===stage?"loader":"circle","color":i<stage?"success":i===stage?"info":"secondary","size":"sm"})),null))},
@("row",{"align":"center"},__dilSafe(()=>(
@("text",{"size":"sm","weight":"medium"},n.n)),null),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"xs","color":i<stage?"success":i===stage?"info":"secondary"},i<stage?"Completed":i===stage?"Running":"Pending")),null)),__dilSafe(()=>(
@("caption",null,n.d)),null))),null))),[])),
@("divider",null),
@("row",null,__dilSafe(()=>(
@("button",{"variant":"outline","onClick":()=>setStage(0)},
@("icon",{"name":"rotate-ccw","size":"sm"})," 重置")),null),
@("spacer",null),__dilSafe(()=>(
@("button",{"disabled":stage===5,"onClick":()=>setStage(Math.min(5,stage+1))},__dilSafe(()=>(stage===5?"任务已完成":"执行下一步"),null)," ",
@("icon",{"name":"chevron-right","size":"sm"}))),null))),
@("text",null,"点击执行下一步，时间线、状态图标和进度条会同步改变。这是实际可操作的任务状态模拟，并没有在后台自动执行研究。"),
@("title",{"size":"lg"},"32. Agent 工作摘要 · Reasoning Summary"),
@("box",{"gap":3},
@("row",{"align":"center"},
@("icon",{"name":"brain","color":"secondary","size":"lg"}),
@("text",{"weight":"medium"},"任务分析摘要"),
@("spacer",null),
@("caption",null,"示例")),
@("box",{"padding":{"left": 4},"border":{"left": {"size": 2, "color": "subtle"}},"gap":3},
@("box",{"gap":1},
@("text",null,
@("bold",null,"识别任务目标")),
@("caption",null,"用户希望建立一套支持 Markdown、图表及动态交互组件的 Agent 渲染系统。")),
@("box",{"gap":1},
@("text",null,
@("bold",null,"划分渲染职责")),
@("caption",null,"将文本渲染、结构化数据、可视化与操作控件分离。")),
@("box",{"gap":1},
@("text",null,
@("bold",null,"确定实现方案")),
@("caption",null,"采用 React 组件体系、流式事件与结构化组件描述，实现动态界面。")))),
@("text",null,"这里展示的是可以向用户公开的任务分析与工作摘要，而不是模型内部的私有思维链。"),
@("title",{"size":"lg"},"33. 工具调用卡片 · Tool Call"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","radius":"lg","size":"40px","align":"center","justify":"center"},
@("icon",{"name":"search","size":"xl"})),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"web","_","search")),
@("caption",null,"Tool Invocation · 模拟调用")),
@("badge",{"color":"success"},"Success")),
@("box",{"background":"surface-secondary","radius":"md","padding":3,"gap":2},
@("caption",null,"Input Arguments"),__dilSafe(()=>((['{','  "query": "AI Agent architecture",','  "max_results": 10,','  "language": "en"','}']).map((n)=>__dilSafe(()=>(
@("text",{"size":"sm","preserveWhitespace":true},__dilSafe(()=>(
@("code",null,n)),null))),null))),[])),__dilSafe(()=>(
@("pressable",{"onClick":()=>setToolDetail(!toolDetail)},
@("row",{"align":"center"},
@("text",{"size":"sm","weight":"medium"},"查看调用详情"),
@("spacer",null),__dilSafe(()=>(
@("icon",{"name":toolDetail?"chevron-up":"chevron-down","size":"sm"})),null)))),null),(__dilSafe(()=>(toolDetail),false))?
@(__dil.Fragment,null,
@("divider",null),__dilSafe(()=>(([{k:"Call ID",v:"demo_call_001"},{k:"Protocol",v:"Function Calling"},{k:"Execution Time",v:"1,280 ms"},{k:"Response",v:"10 simulated results"}]).map((n)=>__dilSafe(()=>(
@("row",null,__dilSafe(()=>(
@("caption",null,n.k)),null),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"sm"},n.v)),null))),null))),[])):null),
@("text",null,"适合 MCP Tool、Function Calling、API 请求及其他 Agent 工具调用过程。"),
@("title",{"size":"lg"},"34. 工具执行结果 · Tool Result"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"40px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"terminal","size":"xl"})),
@("box",{"flex":1,"gap":0},
@("text",null,
@("bold",null,"Python Execution")),
@("caption",null,"模拟数据处理任务")),
@("icon",{"name":"circle-check","color":"success","size":"lg"})),
@("grid",{"columns":3},
@("grid-item",null,
@("caption",null,"Exit Code"),
@("title",{"size":"xl"},"0")),
@("grid-item",null,
@("caption",null,"Duration"),
@("title",{"size":"xl"},"842ms")),
@("grid-item",null,
@("caption",null,"Records"),
@("title",{"size":"xl"},"1,280"))),
@("box",{"background":"surface-secondary","padding":3,"radius":"md","gap":1},
@("caption",null,"STDOUT"),__dilSafe(()=>((["Loading dataset...","Processing 1280 records...","Validation passed.","Analysis completed."]).map((n)=>__dilSafe(()=>(
@("text",{"size":"sm"},__dilSafe(()=>(
@("code",null,n)),null))),null))),[])),__dilSafe(()=>(
@("button",{"variant":"outline","block":true,"onClick":()=>GenUI.copy("Loading dataset...\nProcessing 1280 records...\nValidation passed.\nAnalysis completed.")},
@("icon",{"name":"copy","size":"sm"})," 复制输出结果")),null)),
@("text",null,"工具结果不仅可以返回一段文字，还可以显示运行指标、标准输出、错误输出、文件及结构化数据。"),
@("title",{"size":"lg"},"35. 错误处理与重试 · Error & Retry"),
@("card",{"gap":3},
@("row",{"align":"center"},__dilSafe(()=>(
@("icon",{"name":retryState==="failed"?"circle-x":"circle-check","color":retryState==="failed"?"danger":"success","size":"2xl"})),null),
@("box",{"flex":1,"gap":1},__dilSafe(()=>(
@("title",null,retryState==="failed"?"Tool execution failed":"Tool execution recovered")),null),
@("caption",null,"错误恢复交互模拟"))),(__dilSafe(()=>(retryState==="failed"),false))?
@(__dil.Fragment,null,
@("box",{"background":"surface-secondary","radius":"md","padding":3,"gap":2},
@("text",{"color":"danger","weight":"medium","size":"sm"},"ConnectionTimeout"),
@("text",{"size":"sm"},"The upstream API did not respond within 30 seconds."),
@("caption",null,"Error code: ETIMEDOUT")),
@("row",null,__dilSafe(()=>(
@("button",{"variant":"outline","onClick":()=>GenUI.copy("ConnectionTimeout: ETIMEDOUT (30s)")},"复制错误")),null),
@("spacer",null),__dilSafe(()=>(
@("button",{"onClick":()=>setRetryState("success")},
@("icon",{"name":"refresh-cw","size":"sm"})," 模拟重试")),null))):
@(__dil.Fragment,null,
@("text",{"color":"success","size":"sm"},"模拟重试成功，任务状态已恢复。"),__dilSafe(()=>(
@("button",{"block":true,"variant":"outline","onClick":()=>setRetryState("failed")},"重新模拟故障")),null))),
@("text",null,"这一类组件在生产级 Agent 中非常重要：不仅要告诉用户失败了，还要提供可执行的恢复路径。"),
@("title",{"size":"lg"},"36. 多 Agent 协作状态 · Multi-Agent Collaboration"),
@("card",{"gap":3},
@("svg",{"viewBox":"0 0 340 150","width":"100%"},
@("rect",{"x":"95","y":"5","width":"150","height":"38","rx":"8","fill":"#3b82f6","fillOpacity":".09","stroke":"#3b82f6"}),
@("text",{"x":"170","y":"21","textAnchor":"middle","fontSize":"12","fontWeight":"600","fill":"#3b82f6"},"Supervisor Agent"),
@("text",{"x":"170","y":"34","textAnchor":"middle","fontSize":"9","fill":"currentColor","opacity":".6"},"Task Coordination"),
@("path",{"d":"M170 43 V60 H57 V76 M170 60 V76 M170 60 H283 V76","stroke":"#94a3b8","strokeWidth":"1.4","fill":"none"}),__dilSafe(()=>(([{x:5,n:"Research",c:"#10b981",s:"Completed"},{x:118,n:"Coding",c:"#3b82f6",s:"Running"},{x:231,n:"Writing",c:"#94a3b8",s:"Pending"}]).map((n)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":n.x,"y":"76","width":"104","height":"50","rx":"7","fill":n.c,"fillOpacity":".08","stroke":n.c})),null),__dilSafe(()=>(
@("text",{"x":n.x+52,"y":"96","fontSize":"12","fontWeight":"600","textAnchor":"middle","fill":"currentColor"},n.n)),null),__dilSafe(()=>(
@("text",{"x":n.x+52,"y":"112","fontSize":"9","textAnchor":"middle","fill":n.c},n.s)),null))),null))),[])),
@("divider",null),__dilSafe(()=>(([{n:"Research Agent",d:"Information retrieval",v:100,c:"#10b981"},{n:"Coding Agent",d:"Implementation",v:65,c:"#3b82f6"},{n:"Writing Agent",d:"Report generation",v:0,c:"#94a3b8"}]).map((n)=>__dilSafe(()=>(
@("box",{"gap":1},
@("row",{"align":"center"},
@("box",{"flex":1,"gap":0},__dilSafe(()=>(
@("text",{"weight":"medium","size":"sm"},n.n)),null),__dilSafe(()=>(
@("caption",null,n.d)),null)),
@("text",{"size":"sm","tabularNums":true},__dilSafe(()=>(n.v),null),"%")),
@("box",{"height":"5px","radius":"full","background":"surface-tertiary","clip":true},__dilSafe(()=>(
@("box",{"height":"5px","radius":"full","width":`${n.v}%`,"background":n.c})),null)))),null))),[])),
@("text",null,"这里将前面展示的 SVG 架构图、状态卡片和进度条组合成了一个多 Agent 监控界面。数据为静态模拟。"),
@("title",{"size":"lg"},"37. 人工审批卡片 · Human-in-the-loop"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"size":"44px","background":"surface-secondary","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"shield-check","size":"2xl"})),
@("box",{"flex":1,"gap":0},
@("title",null,"Permission Required"),
@("caption",null,"Agent 请求用户授权")),(__dilSafe(()=>(approval==="pending"),false))?
@("badge",{"color":"warning"},"待审批"):__dilSafe(()=>(
@("text",{"color":approval==="approved"?"success":"danger","size":"sm"},approval==="approved"?"已批准":"已拒绝")),null)),"Agent 请求执行以下操作，请确认操作范围。",
@("box",{"background":"surface-secondary","radius":"md","padding":3,"gap":3},__dilSafe(()=>(([{k:"操作",v:"生成研究报告"},{k:"目标文件",v:"research-report.md"},{k:"权限范围",v:"演示工作区"},{k:"外部数据变更",v:"无"}]).map((n)=>__dilSafe(()=>(
@("row",null,__dilSafe(()=>(
@("caption",null,n.k)),null),
@("spacer",null),__dilSafe(()=>(
@("text",{"size":"sm","weight":"medium"},n.v)),null))),null))),[])),(__dilSafe(()=>(approval==="pending"),false))?
@("row",null,__dilSafe(()=>(
@("button",{"block":true,"variant":"outline","onClick":()=>setApproval("rejected")},"拒绝")),null),__dilSafe(()=>(
@("button",{"block":true,"onClick":()=>setApproval("approved")},
@("icon",{"name":"check","size":"sm"})," 批准执行")),null)):
@("row",{"align":"center"},__dilSafe(()=>(
@("caption",null,approval==="approved"?"已记录本地审批结果，未执行外部操作。":"已拒绝此演示操作。")),null),
@("spacer",null),__dilSafe(()=>(
@("button",{"variant":"outline","size":"sm","onClick":()=>setApproval("pending")},"重置审批")),null))),
@("text",null,"这就是 Agent 系统中常见的 ",
@("bold",null,"Human-in-the-loop（人类参与决策）")," 设计。真实应用中，部署代码、发送邮件、修改数据库等操作的审批结果应当由后端验证，而不是仅靠前端按钮状态。"),
@("title",{"size":"lg"},"38. 任务结果预览 · Result Preview"),
@("card",{"gap":3},
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"48px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"file-check","size":"2xl","color":"success"})),
@("box",{"flex":1,"gap":0},
@("title",{"size":"lg"},"AI Agent Research Report"),
@("caption",null,"示例研究报告 · 结果预览"))),
@("box",{"border":true,"radius":"lg","padding":3,"gap":2},
@("caption",null,"RESEARCH REPORT / 01"),
@("title",{"size":"xl"},"AI Agent System Architecture"),
@("divider",null),
@("text",null,
@("bold",null,"Executive Summary")),
@("text",null,"现代 AI Agent 应用通常由模型能力、任务编排、上下文管理、工具执行及用户交互层组成。"),
@("svg",{"viewBox":"0 0 300 83","width":"100%"},__dilSafe(()=>(([{x:2,n:"Model",c:"#3b82f6"},{x:104,n:"Harness",c:"#8b5cf6"},{x:206,n:"Tools",c:"#10b981"}]).map((n)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":n.x,"y":"17","width":"92","height":"37","rx":"7","fill":n.c,"fillOpacity":".1","stroke":n.c})),null),__dilSafe(()=>(
@("text",{"x":n.x+46,"y":"39","fontSize":"12","textAnchor":"middle","fill":"currentColor"},n.n)),null))),null))),[]),
@("path",{"d":"M94 35 H104 M196 35 H206","stroke":"#94a3b8"}),
@("text",{"x":"150","y":"74","textAnchor":"middle","fontSize":"9","fill":"currentColor","opacity":".6"},"CORE AGENT COMPONENTS")),
@("text",null,
@("bold",null,"Key Findings")),
@("text",null,"结构化事件通信与组件化渲染，是构建可操作 Agent 界面的重要基础。")),
@("row",null,__dilSafe(()=>(
@("button",{"block":true,"variant":"outline","onClick":()=>GenUI.copy("AI Agent System Architecture\n\n现代 AI Agent 应用通常由模型能力、任务编排、上下文管理、工具执行及用户交互层组成。")},"复制摘要")),null),__dilSafe(()=>(
@("button",{"block":true,"onClick":()=>GenUI.issueNewTurn("请扩展 AI Agent System Architecture，生成一份包含研究背景、技术架构、核心模块和实现建议的完整报告。")},"生成完整报告")),null))),
@("text",null,"这种设计适合文档、代码项目、研究报告和数据分析结果的快速预览。"),
@("title",{"size":"lg"},"39. 用户反馈组件 · Feedback"),
@("box",{"border":true,"radius":"lg","padding":3,"gap":3},
@("text",null,
@("bold",null,"本次 Agent 执行结果是否符合你的预期？")),
@("row",null,__dilSafe(()=>(
@("button",{"block":true,"variant":feedback==="positive"?"solid":"outline","onClick":()=>setFeedback("positive")},
@("icon",{"name":"thumbs-up","size":"sm"})," 满意")),null),__dilSafe(()=>(
@("button",{"block":true,"variant":feedback==="negative"?"solid":"outline","onClick":()=>setFeedback("negative")},
@("icon",{"name":"thumbs-down","size":"sm"})," 不满意")),null)),
@("text",null,(__dilSafe(()=>(feedback!==""),false))?
@("caption",null,__dilSafe(()=>(feedback==="positive"?"你选择了满意。":"你选择了不满意。"),null)," 此反馈仅保存在本次交互演示中。"):null)),
@("text",null,"真实项目可以将用户反馈与任务 ID、模型版本、工具执行结果关联，用于后续质量评估。"),
@("title",{"size":"lg"},"40. 后续操作组件 · Follow-up Actions"),
@("box",{"gap":2},__dilSafe(()=>(
@("pressable",{"border":true,"radius":"lg","padding":3,"onClick":()=>GenUI.issueNewTurn("为我设计一套 React + Streamdown 的 Generative UI 组件系统。")},
@("row",{"align":"center"},
@("icon",{"name":"component","size":"xl"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"生成 React 组件系统")),
@("caption",null,"组件目录、数据类型及前端实现方案")),
@("icon",{"name":"arrow-up-right","color":"secondary"})))),null),__dilSafe(()=>(
@("pressable",{"border":true,"radius":"lg","padding":3,"onClick":()=>GenUI.issueNewTurn("为 AI Agent 设计一套基于 FastAPI、SSE 和 TypeScript 的结构化事件协议。")},
@("row",{"align":"center"},
@("icon",{"name":"workflow","size":"xl"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"设计 Agent 事件协议")),
@("caption",null,"Tool Call、Tool Result、Task Progress 与 UI Events")),
@("icon",{"name":"arrow-up-right","color":"secondary"})))),null),__dilSafe(()=>(
@("pressable",{"border":true,"radius":"lg","padding":3,"onClick":()=>GenUI.issueNewTurn("设计一套完整的 AI Agent Generative UI 前端渲染引擎架构。")},
@("row",{"align":"center"},
@("icon",{"name":"layers","size":"xl"}),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,"设计完整渲染引擎")),
@("caption",null,"Markdown、SVG、Mermaid、Chart、Rich Components")),
@("icon",{"name":"arrow-up-right","color":"secondary"})))),null)),
@("text",null,"这是非常实用的一种生成式 UI：根据当前回答动态产生下一步操作入口。点击任意卡片均会实际发起新一轮对话。"),
@("divider",null),
@("title",{"size":"xl"},"六、结构化 UI 组件完整索引"),
@("table",null,
@("table-row",null,
@("table-cell",{"header":true,"align":"end"},
@("text",null,"编号")),
@("table-cell",{"header":true},
@("text",null,"组件名称")),
@("table-cell",{"header":true},
@("text",null,"英文名称")),
@("table-cell",{"header":true},
@("text",null,"交互能力"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"01")),
@("table-cell",null,
@("text",null,"信息卡片")),
@("table-cell",null,
@("text",null,"Information Card")),
@("table-cell",null,
@("text",null,"复制"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"02")),
@("table-cell",null,
@("text",null,"对象详情")),
@("table-cell",null,
@("text",null,"Detail Card")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"03")),
@("table-cell",null,
@("text",null,"指标卡片")),
@("table-cell",null,
@("text",null,"KPI Card")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"04")),
@("table-cell",null,
@("text",null,"收藏卡片")),
@("table-cell",null,
@("text",null,"Favorite Card")),
@("table-cell",null,
@("text",null,"状态切换"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"05")),
@("table-cell",null,
@("text",null,"功能入口")),
@("table-cell",null,
@("text",null,"Feature Card")),
@("table-cell",null,
@("text",null,"点击操作"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"06")),
@("table-cell",null,
@("text",null,"结构化列表")),
@("table-cell",null,
@("text",null,"Rich List")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"07")),
@("table-cell",null,
@("text",null,"横向轮播")),
@("table-cell",null,
@("text",null,"Carousel")),
@("table-cell",null,
@("text",null,"滑动浏览"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"08")),
@("table-cell",null,
@("text",null,"选项卡")),
@("table-cell",null,
@("text",null,"Tabs")),
@("table-cell",null,
@("text",null,"内容切换"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"09")),
@("table-cell",null,
@("text",null,"状态指示器")),
@("table-cell",null,
@("text",null,"Status Indicator")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"10")),
@("table-cell",null,
@("text",null,"提示警告")),
@("table-cell",null,
@("text",null,"Alert")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"11")),
@("table-cell",null,
@("text",null,"进度条")),
@("table-cell",null,
@("text",null,"Progress Bar")),
@("table-cell",null,
@("text",null,"动态更新"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"12")),
@("table-cell",null,
@("text",null,"资源监控")),
@("table-cell",null,
@("text",null,"Resource Monitor")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"13")),
@("table-cell",null,
@("text",null,"折叠面板")),
@("table-cell",null,
@("text",null,"Collapsible")),
@("table-cell",null,
@("text",null,"展开收起"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"14")),
@("table-cell",null,
@("text",null,"弹出说明")),
@("table-cell",null,
@("text",null,"Popover")),
@("table-cell",null,
@("text",null,"点击查看"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"15")),
@("table-cell",null,
@("text",null,"单行输入")),
@("table-cell",null,
@("text",null,"Input")),
@("table-cell",null,
@("text",null,"文本输入"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"16")),
@("table-cell",null,
@("text",null,"多行输入")),
@("table-cell",null,
@("text",null,"Textarea")),
@("table-cell",null,
@("text",null,"文本编辑"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"17")),
@("table-cell",null,
@("text",null,"下拉选择")),
@("table-cell",null,
@("text",null,"Select")),
@("table-cell",null,
@("text",null,"选项选择"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"18")),
@("table-cell",null,
@("text",null,"分段选择")),
@("table-cell",null,
@("text",null,"Segmented Control")),
@("table-cell",null,
@("text",null,"状态切换"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"19")),
@("table-cell",null,
@("text",null,"单选框")),
@("table-cell",null,
@("text",null,"Radio Group")),
@("table-cell",null,
@("text",null,"互斥选择"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"20")),
@("table-cell",null,
@("text",null,"多选框")),
@("table-cell",null,
@("text",null,"Checkbox")),
@("table-cell",null,
@("text",null,"多项选择"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"21")),
@("table-cell",null,
@("text",null,"检查清单")),
@("table-cell",null,
@("text",null,"Checklist")),
@("table-cell",null,
@("text",null,"进度联动"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"22")),
@("table-cell",null,
@("text",null,"滑块")),
@("table-cell",null,
@("text",null,"Slider")),
@("table-cell",null,
@("text",null,"数值调整"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"23")),
@("table-cell",null,
@("text",null,"日期选择器")),
@("table-cell",null,
@("text",null,"Date Picker")),
@("table-cell",null,
@("text",null,"日期选择"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"24")),
@("table-cell",null,
@("text",null,"配置面板")),
@("table-cell",null,
@("text",null,"Configuration Panel")),
@("table-cell",null,
@("text",null,"多参数联动"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"25")),
@("table-cell",null,
@("text",null,"数据表格")),
@("table-cell",null,
@("text",null,"Data Table")),
@("table-cell",null,
@("text",null,"搜索排序"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"26")),
@("table-cell",null,
@("text",null,"分页列表")),
@("table-cell",null,
@("text",null,"Pagination")),
@("table-cell",null,
@("text",null,"页面切换"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"27")),
@("table-cell",null,
@("text",null,"空状态")),
@("table-cell",null,
@("text",null,"Empty State")),
@("table-cell",null,
@("text",null,"后续操作"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"28")),
@("table-cell",null,
@("text",null,"文件卡片")),
@("table-cell",null,
@("text",null,"Artifact Card")),
@("table-cell",null,
@("text",null,"下载复制"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"29")),
@("table-cell",null,
@("text",null,"外部资源")),
@("table-cell",null,
@("text",null,"Resource Card")),
@("table-cell",null,
@("text",null,"网页跳转"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"30")),
@("table-cell",null,
@("text",null,"任务计划")),
@("table-cell",null,
@("text",null,"Task Plan")),
@("table-cell",null,
@("text",null,"启动任务"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"31")),
@("table-cell",null,
@("text",null,"执行时间线")),
@("table-cell",null,
@("text",null,"Execution Timeline")),
@("table-cell",null,
@("text",null,"状态联动"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"32")),
@("table-cell",null,
@("text",null,"工作摘要")),
@("table-cell",null,
@("text",null,"Reasoning Summary")),
@("table-cell",null,
@("text",null,"展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"33")),
@("table-cell",null,
@("text",null,"工具调用")),
@("table-cell",null,
@("text",null,"Tool Call")),
@("table-cell",null,
@("text",null,"详情展开"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"34")),
@("table-cell",null,
@("text",null,"工具结果")),
@("table-cell",null,
@("text",null,"Tool Result")),
@("table-cell",null,
@("text",null,"结果复制"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"35")),
@("table-cell",null,
@("text",null,"错误恢复")),
@("table-cell",null,
@("text",null,"Error & Retry")),
@("table-cell",null,
@("text",null,"模拟重试"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"36")),
@("table-cell",null,
@("text",null,"多 Agent 协作")),
@("table-cell",null,
@("text",null,"Multi-Agent Collaboration")),
@("table-cell",null,
@("text",null,"状态展示"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"37")),
@("table-cell",null,
@("text",null,"人工审批")),
@("table-cell",null,
@("text",null,"Human-in-the-loop")),
@("table-cell",null,
@("text",null,"审批状态"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"38")),
@("table-cell",null,
@("text",null,"结果预览")),
@("table-cell",null,
@("text",null,"Result Preview")),
@("table-cell",null,
@("text",null,"查看与继续生成"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"39")),
@("table-cell",null,
@("text",null,"用户反馈")),
@("table-cell",null,
@("text",null,"Feedback")),
@("table-cell",null,
@("text",null,"状态记录"))),
@("table-row",null,
@("table-cell",{"align":"end"},
@("text",null,"40")),
@("table-cell",null,
@("text",null,"后续操作")),
@("table-cell",null,
@("text",null,"Follow-up Actions")),
@("table-cell",null,
@("text",null,"提交新请求")))),
@("text",null,"本次共展示 ",
@("bold",null,"40 种结构化 UI 组件及组合形态"),"。其中既包括基础控件，也包括多个基础控件组合而成的 Agent 专用业务组件。"),
@("divider",null),
@("title",{"size":"xl"},"七、Generative UI 的实现方式"),
@("title",{"size":"lg"},"7.1 普通 UI 与生成式 UI 的区别"),
@("grid",{"columns":2,"gap":3},
@("grid-item",null,
@("box",{"border":true,"radius":"lg","padding":3,"gap":2},
@("text",null,
@("bold",null,"Traditional UI")),
@("caption",null,"传统用户界面"),
@("svg",{"viewBox":"0 0 150 166","width":"100%"},
@("rect",{"x":"6","y":"6","width":"138","height":"150","rx":"6","stroke":"#94a3b8","fill":"#94a3b8","fillOpacity":".04"}),
@("rect",{"x":"6","y":"6","width":"138","height":"19","rx":"4","fill":"#94a3b8","fillOpacity":".15"}),
@("rect",{"x":"13","y":"32","width":"30","height":"115","rx":"3","fill":"#94a3b8","fillOpacity":".13"}),__dilSafe(()=>(([32,71,110]).map((y)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":"50","y":y,"width":"86","height":"32","rx":"4","fill":"#94a3b8","fillOpacity":".08","stroke":"#94a3b8","strokeOpacity":".5"})),null),__dilSafe(()=>(
@("path",{"d":`M57 ${y+9} H93 M57 ${y+17} H126 M57 ${y+23} H113`,"stroke":"#94a3b8","opacity":".6"})),null))),null))),[])),
@("caption",null,"开发者预先定义页面、布局和操作流程。"))),
@("grid-item",null,
@("box",{"border":true,"radius":"lg","padding":3,"gap":2},
@("text",null,
@("bold",null,"Generative UI")),
@("caption",null,"生成式用户界面"),
@("svg",{"viewBox":"0 0 150 166","width":"100%"},
@("rect",{"x":"6","y":"6","width":"138","height":"150","rx":"6","stroke":"#3b82f6","fill":"#3b82f6","fillOpacity":".03"}),
@("rect",{"x":"65","y":"15","width":"70","height":"16","rx":"5","fill":"#94a3b8","fillOpacity":".25"}),
@("path",{"d":"M15 41 H100 M15 48 H128","stroke":"#94a3b8","strokeWidth":"2","opacity":".6"}),
@("rect",{"x":"15","y":"57","width":"120","height":"45","rx":"5","fill":"#3b82f6","fillOpacity":".09","stroke":"#3b82f6","strokeOpacity":".5"}),__dilSafe(()=>(([15,24,18,30,25]).map((h,i)=>__dilSafe(()=>(__dilSafe(()=>(
@("rect",{"x":26+i*20,"y":93-h,"width":"13","height":h,"rx":"2","fill":"#3b82f6","fillOpacity":".65"})),null)),null))),[]),
@("rect",{"x":"15","y":"110","width":"120","height":"35","rx":"5","fill":"#8b5cf6","fillOpacity":".08","stroke":"#8b5cf6","strokeOpacity":".6"}),
@("path",{"d":"M22 120 H91","stroke":"#94a3b8"}),
@("rect",{"x":"22","y":"128","width":"106","height":"10","rx":"4","fill":"#8b5cf6","fillOpacity":".5"})),
@("caption",null,"根据用户意图动态选择内容、图表与操作组件。")))),
@("table",null,
@("table-row",null,
@("table-cell",{"header":true},
@("text",null,"特性")),
@("table-cell",{"header":true},
@("text",null,"Traditional UI")),
@("table-cell",{"header":true},
@("text",null,"Generative UI"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"页面布局")),
@("table-cell",null,
@("text",null,"预先定义")),
@("table-cell",null,
@("text",null,"动态组合"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"组件选择")),
@("table-cell",null,
@("text",null,"开发者指定")),
@("table-cell",null,
@("text",null,"根据任务选择"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"交互流程")),
@("table-cell",null,
@("text",null,"固定为主")),
@("table-cell",null,
@("text",null,"根据上下文变化"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"数据来源")),
@("table-cell",null,
@("text",null,"API")),
@("table-cell",null,
@("text",null,"模型、API、工具"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"内容组织")),
@("table-cell",null,
@("text",null,"页面驱动")),
@("table-cell",null,
@("text",null,"任务与对话驱动"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"用户操作")),
@("table-cell",null,
@("text",null,"固定入口")),
@("table-cell",null,
@("text",null,"动态生成入口")))),
@("title",{"size":"lg"},"7.2 推荐的 React 组件技术栈"),
@("box",{"gap":4},
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"component","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://ui.shadcn.com/","__resolutionId":"3e979f04-30fe-57ef-933b-57fafb04a40e"},"shadcn/ui")),null))),
@("caption",null,"Card、Button、Input、Select、Table 等基础 UI 组件"))),
@("divider",null),
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"layers","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://www.radix-ui.com/","__resolutionId":"a517026a-f527-57b2-baac-bce3110104a1"},"Radix UI")),null))),
@("caption",null,"Popover、Dialog、Tabs、Accordion 等交互基础"))),
@("divider",null),
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"palette","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://tailwindcss.com/","__resolutionId":"9585d04c-d99c-5f6a-b2c6-bf3666979b46"},"Tailwind CSS")),null))),
@("caption",null,"主题、间距、圆角、配色及响应式设计"))),
@("divider",null),
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"shapes","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://lucide.dev/","__resolutionId":"05cf746e-e22c-51fd-8ada-3bf559716798"},"Lucide React")),null))),
@("caption",null,"统一的线性图标体系"))),
@("divider",null),
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"table","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://tanstack.com/table/latest","__resolutionId":"942925b5-27e4-5ff3-9291-fc0c09d4195d"},"TanStack Table")),null))),
@("caption",null,"复杂表格、排序、过滤、分页及数据管理"))),
@("divider",null),
@("row",{"align":"center"},
@("box",{"background":"surface-secondary","size":"44px","radius":"lg","align":"center","justify":"center"},
@("icon",{"name":"bot","size":"2xl"})),
@("box",{"flex":1,"gap":1},
@("text",null,
@("bold",null,__dilSafe(()=>(
@(Link,{"url":"https://ai-sdk.dev/","__resolutionId":"6b119e4f-0eba-5d21-8ea8-0c369eff09bd"},"AI SDK")),null))),
@("caption",null,"模型交互、流式消息、工具调用与生成式 UI 开发基础")))),
@("title",{"size":"lg"},"7.3 建议的 Generative UI 组件注册机制"),
@("text",null,"不建议直接让 LLM 输出任意 React 源代码并在主应用中执行，而是让模型生成经过验证的组件描述，再由前端选择已注册的组件。"),
@("svg",{"viewBox":"0 0 340 340","width":"100%"},__dilSafe(()=>(([{y:5,n:"AI Agent / LLM",d:"Task Understanding",c:"#94a3b8"},{y:61,n:"Structured UI Description",d:"JSON Schema",c:"#3b82f6"},{y:117,n:"Validation & Permission",d:"Schema · Allowlist · Security",c:"#f59e0b"},{y:173,n:"Component Registry",d:"Predefined React Components",c:"#8b5cf6"}]).map((n)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":"53","y":n.y,"width":"234","height":"40","rx":"8","stroke":n.c,"fill":n.c,"fillOpacity":".08"})),null),__dilSafe(()=>(
@("text",{"x":"170","y":n.y+17,"fontSize":"12","fontWeight":"600","textAnchor":"middle","fill":"currentColor"},n.n)),null),__dilSafe(()=>(
@("text",{"x":"170","y":n.y+30,"fontSize":"9","textAnchor":"middle","fill":"currentColor","opacity":".6"},n.d)),null))),null))),[]),__dilSafe(()=>(([45,101,157]).map((y)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("path",{"d":`M170 ${y} V${y+16}`,"stroke":"#94a3b8","strokeWidth":"1.3"})),null),__dilSafe(()=>(
@("path",{"d":`M166 ${y+10} L170 ${y+16} L174 ${y+10}`,"fill":"#94a3b8"})),null))),null))),[]),
@("path",{"d":"M170 213 V231 H43 V246 M128 231 V246 M213 231 V246 M170 231 H297 V246","stroke":"#94a3b8","strokeWidth":"1.3","fill":"none"}),__dilSafe(()=>(([{x:3,n:"Cards"},{x:88,n:"Forms"},{x:173,n:"Charts"},{x:258,n:"Actions"}]).map((n)=>__dilSafe(()=>(
@(__dil.Fragment,null,__dilSafe(()=>(
@("rect",{"x":n.x,"y":"246","width":"79","height":"29","rx":"6","stroke":"#8b5cf6","fill":"#8b5cf6","fillOpacity":".08"})),null),__dilSafe(()=>(
@("text",{"x":n.x+39.5,"y":"264","fontSize":"11","textAnchor":"middle","fill":"currentColor"},n.n)),null))),null))),[]),
@("path",{"d":"M43 275 V290 H297 V275 M128 275 V290 M213 275 V290 M170 290 V300","stroke":"#94a3b8","strokeWidth":"1.3","fill":"none"}),
@("rect",{"x":"60","y":"300","width":"220","height":"35","rx":"8","fill":"#10b981","fillOpacity":".08","stroke":"#10b981"}),
@("text",{"x":"170","y":"322","fontSize":"12","fontWeight":"600","textAnchor":"middle","fill":"currentColor"},"Interactive Agent UI")),
@("text",null,"例如，可以为自己的项目设计如下组件数据类型："),(null==null?
@("__chatgptClientDefinedWidget",{"key":"cdw:0","invocationId":"bd99204b-1388-58d6-afc6-c1789f307dab"}):null.type==="math"?
@("math",{"key":"cdw:0","value":null.value}):null.type==="text"?
@("text",{"key":"cdw:0"},null.value):null),
@("text",null,"前端通过组件注册表进行分发："),(null==null?
@("__chatgptClientDefinedWidget",{"key":"cdw:1","invocationId":"9a40ba3f-fbc0-5c0b-96a9-4b7cfafad352"}):null.type==="math"?
@("math",{"key":"cdw:1","value":null.value}):null.type==="text"?
@("text",{"key":"cdw:1"},null.value):null),
@("text",null,"这样能够保证模型自由组织信息的同时，界面的样式、安全性和交互行为仍由应用控制。上述代码是建议的架构片段，并非完整可运行项目，也不是 ChatGPT 的内部实现。"),
@("divider",null),
@("title",{"size":"xl"},"八、前面所有渲染能力的统一分类"),
@("text",null,"经过前面几轮测试，现在已经可以将整个 AI Agent 前端渲染体系划分为以下五大模块。"),
@("box",{"border":true,"radius":"xl","padding":3,"gap":3},__dilSafe(()=>(([{n:"Rich Text Rendering",zh:"富文本渲染",d:"Markdown · GFM · Code · LaTeX",i:"file-text",c:"#94a3b8"},{n:"Semantic Diagram Rendering",zh:"语义矢量绘图",d:"SVG · ELK.js · React Flow",i:"network",c:"#3b82f6"},{n:"Declarative Diagram Rendering",zh:"声明式图表",d:"Mermaid · Flowchart · UML",i:"workflow",c:"#8b5cf6"},{n:"Data Visualization",zh:"数据可视化",d:"ECharts · Recharts · D3.js",i:"chart-no-axes-combined",c:"#14b8a6"},{n:"Generative UI",zh:"生成式交互界面",d:"Cards · Forms · Tools · Actions",i:"component",c:"#f59e0b"}]).map((n,i)=>__dilSafe(()=>(
@(__dil.Fragment,null,
@("row",{"align":"center","gap":3},
@("box",{"size":"44px","radius":"lg","background":"surface-secondary","align":"center","justify":"center"},__dilSafe(()=>(
@("icon",{"name":n.i,"color":n.c,"size":"xl"})),null)),
@("box",{"flex":1,"gap":1},
@("text",null,__dilSafe(()=>(
@("bold",null,n.n)),null)),__dilSafe(()=>(
@("text",{"size":"sm"},n.zh)),null),__dilSafe(()=>(
@("caption",null,n.d)),null))),(__dilSafe(()=>(i<4),false))?
@("divider",null):null)),null))),[])),
@("table",null,
@("table-row",null,
@("table-cell",{"header":true},
@("text",null,"渲染体系")),
@("table-cell",{"header":true},
@("text",null,"主要解决的问题")),
@("table-cell",{"header":true},
@("text",null,"推荐技术"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"富文本渲染")),
@("table-cell",null,
@("text",null,"AI 流式文字内容")),
@("table-cell",null,
@("text",null,"Streamdown"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"SVG 绘图")),
@("table-cell",null,
@("text",null,"精细技术架构图")),
@("table-cell",null,
@("text",null,"React SVG + ELK.js"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"Mermaid 绘图")),
@("table-cell",null,
@("text",null,"自动化流程和结构图")),
@("table-cell",null,
@("text",null,"Mermaid"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"数据可视化")),
@("table-cell",null,
@("text",null,"统计分析与交互图表")),
@("table-cell",null,
@("text",null,"ECharts"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"生成式 UI")),
@("table-cell",null,
@("text",null,"动态界面与任务操作")),
@("table-cell",null,
@("text",null,"React + shadcn/ui"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"状态通信")),
@("table-cell",null,
@("text",null,"工具事件与任务进度")),
@("table-cell",null,
@("text",null,"FastAPI + SSE"))),
@("table-row",null,
@("table-cell",null,
@("text",null,"安全验证")),
@("table-cell",null,
@("text",null,"组件及操作参数校验")),
@("table-cell",null,
@("text",null,"Zod / JSON Schema")))),
@("title",{"size":"lg"},"能力边界"),
@("text",null,"本次展示的输入、选择、筛选、排序、展开、状态联动、复制和新请求按钮均配置了实际交互行为；但没有逐项自动化测试你的浏览器。"),
@("text",null,"真正的原生开关组件、模态对话框、全局 Toast 通知、拖拽布局、复杂可编辑数据网格、跨会话状态持久化等能力，本次没有验证。Agent 执行、工具日志和审批结果均为本地模拟，不能视为真实后端操作。"),
@("divider",null),
@("text",null,
@("bold",null,"Generative UI 是整个 AI Agent 渲染系统中，将 AI 从信息提供者转变为交互式应用的重要一层。")),
@("text",null,"Markdown 解决的是 AI ",
@("bold",null,"说什么"),"，数据可视化解决的是 AI ",
@("bold",null,"如何展示数据"),"，而 Generative UI 解决的是 AI ",
@("bold",null,"如何让用户查看、配置、操作并继续完成任务"),"。"));},{"key":"body:28"}));
})(...(function(handlers, runtimeDIL) {
  "use strict";
  const GenUI = Object.create(null);
  const DIL = Object.assign(Object.create(null), runtimeDIL);
  function discardHostCompletion(result) {
    // The host owns action outcome feedback; frame callbacks return RPC promises.
    void Promise.resolve(result).catch(() => undefined);
  }
  const runAction = handlers.runAction;
  const runPluginTool = handlers.runPluginTool;
  if (typeof runAction === "function") {
    GenUI.useAction = function() {
      throw new TypeError('GenUI.useAction requires a direct {@body const value = GenUI.useAction(...)} declaration');
    };
  }
  if (typeof runAction === "function") {
    const isActionJson = (function h(a,b){let c=new Set,d=b?.maxJsonLength??1/0;function e(a){return!b||("string"!=typeof a||!(a.length>d))&&(d-=JSON.stringify(a).length)>=0}return function a(f){if(null===f||"string"==typeof f||"boolean"==typeof f)return e(f);if("number"==typeof f)return Number.isFinite(f)&&e(f);if("object"!=typeof f||c.has(f)||b&&c.size>=b.maxDepth)return!1;let g=Array.isArray(f),h=Object.getPrototypeOf(f);if(!g&&null!==h&&null!==Object.getPrototypeOf(h)||g&&f.length>d)return!1;let i=Object.keys(f);if(g&&i.length!==f.length||(d-=2+Math.max(0,i.length-1),i.length>d))return!1;c.add(f);let j=i.every((b,c)=>{if(g){if(b!==String(c))return!1}else if(d-=1,!e(b))return!1;let h=Object.getOwnPropertyDescriptor(f,b);return void 0!==h&&"value"in h&&a(h.value)});return c.delete(f),j}(a)});
    const actionArgumentLimits = {"maxDepth":32,"maxJsonLength":65536};
    GenUI.runAction = function(...args) {
      const value = args.length === 2
        ? { actionName: args[0], arguments: args[1] }
        : args[0];
      if ((args.length !== 1 && args.length !== 2) ||
          value === null || typeof value !== "object" || Array.isArray(value) ||
          Reflect.ownKeys(value).length !== 2 ||
          !Object.prototype.hasOwnProperty.call(value, "actionName") ||
          !Object.prototype.hasOwnProperty.call(value, "arguments")) {
        throw new TypeError("GenUI.runAction requires an action name and JSON arguments");
      }
      const { actionName, arguments: actionArguments } = value;
      if (typeof actionName !== "string" || !actionName.trim()) {
        throw new TypeError("GenUI.runAction requires an action name and JSON arguments");
      }
      if (!isActionJson(actionArguments, actionArgumentLimits)) {
        throw new TypeError("GenUI.runAction requires JSON arguments within 32 levels and 65536 serialized characters");
      }
      return runAction(actionName, actionArguments);
    };
    // Older saved callbacks and reactive bindings call DIL.runAction.
    Object.defineProperty(DIL, "runAction", { value: GenUI.runAction });
  }
  const openUrl = handlers.openUrl;
  if (typeof openUrl === "function") {
    GenUI.openUrl = function(...args) {
      if (args.length !== 1 || typeof args[0] !== "string") {
        throw new TypeError("GenUI.openUrl requires one URL string");
      }
      return openUrl(args[0]);
    };
  }
  const share = handlers.share;
  if (typeof share === "function") {
    function isValidComponentId(value) {
      // Keep this runtime boundary aligned with the canonical Python
      // is_valid_component_id helper without duplicating its regex constant.
      if (typeof value !== "string" || value.length === 0 || value.length > 128) {
        return false;
      }
      const first = value.charCodeAt(0);
      if (!((first >= 65 && first <= 90) || (first >= 97 && first <= 122))) {
        return false;
      }
      for (let index = 1; index < value.length; index += 1) {
        const code = value.charCodeAt(index);
        if (!((code >= 65 && code <= 90) ||
              (code >= 97 && code <= 122) ||
              (code >= 48 && code <= 57) ||
              code === 95 || code === 45)) {
          return false;
        }
      }
      return true;
    }
    GenUI.share = function(...args) {
      const value = args[0];
      if (args.length !== 1 || value === null || typeof value !== "object" ||
          Array.isArray(value) || !Object.prototype.hasOwnProperty.call(value, "kind")) {
        throw new TypeError("GenUI.share requires one valid share request");
      }
      const keys = Reflect.ownKeys(value);
      const kind = value.kind;
      if (kind === "message" && keys.length === 1) {
        discardHostCompletion(share({ kind: "message" }));
        return;
      }
      if (kind === "region" && keys.length === 2 &&
          Object.prototype.hasOwnProperty.call(value, "targetId")) {
        const targetId = value.targetId;
        if (isValidComponentId(targetId)) {
          discardHostCompletion(share({ kind: "region", targetId }));
          return;
        }
      }
      throw new TypeError("GenUI.share requires one valid share request");
    };
  }
  const copy = handlers.copy;
  if (typeof copy === "function") {
    GenUI.copy = function(...args) {
      if (args.length !== 1 || typeof args[0] !== "string") {
        throw new TypeError("GenUI.copy requires one text string");
      }
      discardHostCompletion(copy(args[0]));
    };
  }
  const issueNewTurn = handlers.issueNewTurn;
  if (typeof issueNewTurn === "function") {
    GenUI.issueNewTurn = function(...args) {
      if (args.length !== 1 || typeof args[0] !== "string") {
        throw new TypeError("GenUI.issueNewTurn requires one query string");
      }
      discardHostCompletion(issueNewTurn(args[0]));
    };
  }
  const openShoppingBrowse = handlers.openShoppingBrowse;
  if (typeof openShoppingBrowse === "function") {
    GenUI.openShoppingBrowse = function(options, ...extraArgs) {
      if (extraArgs.length !== 0) {
        throw new TypeError("GenUI.openShoppingBrowse accepts at most one argument");
      }
      if (options === undefined) {
        discardHostCompletion(openShoppingBrowse());
        return;
      }
      if (options !== null && typeof options === "object" &&
          !Array.isArray(options) && Reflect.ownKeys(options).length === 1 &&
          Object.prototype.hasOwnProperty.call(options, "query")) {
        const query = options.query;
        if (typeof query === "string" && query.length <= 1024 && query.trim()) {
          discardHostCompletion(openShoppingBrowse({ query: query.trim() }));
          return;
        }
      }
      throw new TypeError("GenUI.openShoppingBrowse expects no argument or a nonempty query in { query }");
    };
  }
  const triggerAgenticHandoff = handlers.triggerAgenticHandoff;
  if (typeof triggerAgenticHandoff === "function") {
    GenUI.triggerAgenticHandoff = function(...args) {
      if (args.length < 1 || args.length > 2 || typeof args[0] !== "string" ||
          (args.length === 2 && typeof args[1] !== "string")) {
        throw new TypeError("GenUI.triggerAgenticHandoff requires a query string and an optional reason string");
      }
      // The server reads the reason from the verified saved offer.
      discardHostCompletion(triggerAgenticHandoff(args[0]));
    };
  }
  const requestPhotoUpload = handlers.requestPhotoUpload;
  if (typeof requestPhotoUpload === "function") {
    GenUI.dispatchAction = function(...args) {
      const action = args[0];
      if (args.length !== 1 || action === null || typeof action !== "object" ||
          Array.isArray(action) || action.type !== "request_media_upload" ||
          (action.handler !== undefined && action.handler !== "client")) {
        return false;
      }
      discardHostCompletion(requestPhotoUpload());
    };
  }
  const openEntityDetail = handlers.openEntityDetail;
  if (typeof openEntityDetail === "function") {
    const entityReferencePattern = /^turn(?:0|[1-9]\d*)(product|business)(?:0|[1-9]\d*)(?![\s\S])/;
    function entityText(value, limit) {
      if (typeof value !== "string" || value.length > limit || !value.trim()) {
        throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
      }
      return value.trim();
    }
    GenUI.openEntityDetail = function(...args) {
      const value = args[0];
      // Check authored keys before a membrane can drop hidden or symbol fields.
      if (args.length !== 1 || value === null || typeof value !== "object" ||
          Array.isArray(value) || !Object.prototype.hasOwnProperty.call(value, "category")) {
        throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
      }
      const keys = Reflect.ownKeys(value);
      if (Object.prototype.hasOwnProperty.call(value, "refId")) {
        const { category, refId } = value;
        if (keys.length !== 2 || (category !== "product" && category !== "business") ||
            typeof refId !== "string" || refId.length > 128 ||
            entityReferencePattern.exec(refId)?.[1] !== category) {
          throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
        }
        discardHostCompletion(openEntityDetail({ category, refId }));
        return;
      }
      if (!Object.prototype.hasOwnProperty.call(value, "value") ||
          keys.some(key => !["value", "category", "disambig", "location", "address"].includes(key))) {
        throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
      }
      const category = entityText(value.category, 128).toLowerCase();
      // Follow-up carries host-owned sidebar context.
      if (category === "entity_sidebar_follow_up") {
        throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
      }
      const named = { category: category === "business" ? "local_business" : category, value: entityText(value.value, 1024) };
      for (const field of ["disambig", "location", "address"]) {
        if (Object.prototype.hasOwnProperty.call(value, field)) named[field] = entityText(value[field], 1024);
      }
      if (["local_business", "restaurant", "hotel", "hospital", "point_of_interest", "urgent_care"].includes(named.category) &&
          !named.address && (!named.location || named.location.toLowerCase() === "user")) {
        throw new TypeError("GenUI.openEntityDetail requires one reference or named entity");
      }
      discardHostCompletion(openEntityDetail(named));
    };
  }
  const openChatGptPlanReview = handlers.openChatGptPlanReview;
  if (typeof openChatGptPlanReview === "function") {
    GenUI.openChatGptPlanReview = function(...args) {
      const request = args[0];
      if (args.length === 1 && request !== null && typeof request === "object" &&
          !Array.isArray(request)) {
        const prototype = Object.getPrototypeOf(request);
        const planField = Object.getOwnPropertyDescriptor(request, "plan");
        const tierField = Object.getOwnPropertyDescriptor(request, "preferredProTier");
        const plan = planField?.value;
        const preferredProTier = tierField?.value;
        if ((prototype === null || Object.getPrototypeOf(prototype) === null) &&
            Reflect.ownKeys(request).length === (tierField ? 2 : 1) &&
            (plan === "go" || plan === "plus" || plan === "pro") &&
            (!tierField || (plan === "pro" && "value" in tierField &&
              (preferredProTier === undefined || preferredProTier === "100" || preferredProTier === "200" || preferredProTier === "500")))) {
          discardHostCompletion(openChatGptPlanReview(
            preferredProTier === undefined ? { plan } : { plan, preferredProTier }
          ));
          return;
        }
      }
      throw new TypeError("GenUI.openChatGptPlanReview requires a named plan and an optional Pro tier");
    };
  }
  const launchEcosystemWidget = handlers.launchEcosystemWidget;
  if (typeof launchEcosystemWidget === "function") {
    GenUI.launchEcosystemWidget = function(...args) {
      const payload = args[0];
      const fields = ["appUri", "template", "mode", "toolName", "toolInput", "logging"];
      if (args.length !== 1 || payload === null || typeof payload !== "object" ||
          Array.isArray(payload) ||
          fields.some(key => !Object.prototype.hasOwnProperty.call(payload, key)) ||
          Reflect.ownKeys(payload).some(key => ![...fields, "viewParams"].includes(key)) ||
          ["appUri", "template", "toolName"].some(key => typeof payload[key] !== "string" || !payload[key].trim()) ||
          !["fullscreen", "modal"].includes(payload.mode) ||
          [payload.toolInput, payload.logging].some(value => value === null || typeof value !== "object" || Array.isArray(value)) ||
          (payload.viewParams != null && (typeof payload.viewParams !== "object" || Array.isArray(payload.viewParams)))) {
        throw new TypeError("GenUI.launchEcosystemWidget requires a returned launcher payload");
      }
      discardHostCompletion(launchEcosystemWidget(payload));
    };
  }
  if (typeof runPluginTool === "function") {
    GenUI.runPluginTool = function(...args) {
      const value = args[0];
      if (args.length !== 1 || value === null || typeof value !== "object" ||
          Array.isArray(value) || Reflect.ownKeys(value).length !== 2 ||
          !Object.prototype.hasOwnProperty.call(value, "tool") || !Object.prototype.hasOwnProperty.call(value, "arguments")) {
        throw new TypeError("GenUI.runPluginTool requires {tool: 'exact_tool_name_or_uri', arguments: {...}}");
      }
      const { tool, arguments: toolArguments } = value;
      if (typeof tool !== "string" || !tool.trim() ||
          toolArguments === null || typeof toolArguments !== "object" || Array.isArray(toolArguments)) {
        throw new TypeError("GenUI.runPluginTool requires {tool: 'exact_tool_name_or_uri', arguments: {...}}");
      }
      return runPluginTool({ tool, arguments: toolArguments });
    };
  }

  const unavailableMusicPlayer = Object.freeze({
    available: false,
    selected: null,
    playing: null,
    toggle: function() {},
  });
  if (typeof GenUI.useMusicPlayer !== "function") {
    GenUI.useMusicPlayer = function() { return unavailableMusicPlayer; };
  }


  const playSong = handlers.play_song;
  if (typeof playSong === "function") {
    GenUI.play_song = function(...args) {
      if (args.length !== 2 || typeof args[0] !== "string" || typeof args[1] !== "string") {
        throw new TypeError("GenUI.play_song requires a song title and artist (two strings)");
      }
      discardHostCompletion(playSong(args[0], args[1]));
    };
  }
  const pauseSong = handlers.pause_song;
  if (typeof pauseSong === "function") {
    GenUI.pause_song = function() {
      discardHostCompletion(pauseSong());
    };
  }
  const toggleSong = handlers.music_toggle;
  if (typeof toggleSong === "function") {
    const toggle = function(...args) {
      const song = args[0];
      if (args.length !== 1 || song === null || typeof song !== "object" || Array.isArray(song)) {
        throw new TypeError("Music player toggle requires a song with title and artist strings");
      }
      const {title, artist} = song;
      if (typeof title !== "string" || !title.trim() || title.length > 1024 ||
          typeof artist !== "string" || !artist.trim() || artist.length > 1024) {
        throw new TypeError("Music player toggle requires a song with title and artist strings");
      }
      discardHostCompletion(toggleSong({title, artist}));
    };
    GenUI.useMusicPlayer = function() {
      const music = DIL.useAppData(data => data.opGenui?.music);
      const available = music?.available === true;
      const availability = DIL.useRef(available);
      availability.current = available;
      const mounted = DIL.useRef(true);
      DIL.useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
      }, []);
      const guardedToggle = DIL.useCallback((...args) => {
        if (mounted.current && availability.current) toggle(...args);
      }, []);
      if (!available) return unavailableMusicPlayer;
      const selected = typeof music.title === "string" && typeof music.artist === "string"
        ? {title: music.title, artist: music.artist}
        : null;
      return {available: true, selected, playing: music.playing === true ? selected : null, toggle: guardedToggle};
    };
  }

  return [Object.freeze(GenUI), Object.freeze(DIL)];
})(__modelGenUI, DIL));