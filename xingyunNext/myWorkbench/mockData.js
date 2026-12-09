export function createState() {
  return {
  page:'home',role:'研发用户',task:null,taskTab:'flow',
  verTab:'cockpit',verTree:false,req:null,teamTab:'all',
  maintTab:'mhome',
  wfIssue:null,wfStep:0,wfConfirmed:false,
  harnessTab:'model',wfDef:'WF-02',wfNode:'n1',
  /* 状态机七步（TC-ALM-017 闭环） */
  diagnosisConfirmed:false,fixDeployed:false,retestPassed:false,
  regressionApproved:false,trApproved:false,releaseReceipt:false,knowledgeApproved:false,
  dseg:1,
  modal:null,teamGroupOpen:{'开发段':true,'测试段':true,'设计段':false,'维护段':false}
};
}

export function createMockData() {
/* ============ 人物（真名+角色） ============ */
const PEOPLE={
  xu:{name:'许翔宇',role:'SE · 端到端 Owner',tone:'blue',me:true},
  zeng:{name:'曾观音',role:'SE · 设计段',tone:'purple'},
  qin:{name:'秦岩',role:'Dev Lead · 开发段',tone:'green'},
  li:{name:'李智勇',role:'测试架构师 · 测试段',tone:'amber'},
  zhang:{name:'张慷',role:'维护经理 · 维护段',tone:'blue2'},
  shen:{name:'沈亦然',role:'SE · 设计段',tone:'purple'},
  devA:{name:'周立恒',role:'服务开发 · 秦岩组',tone:'green'},
  devB:{name:'陈子墨',role:'规则引擎开发 · 秦岩组',tone:'green'},
  tstA:{name:'王思远',role:'自动化测试 · 李智勇组',tone:'amber'}
};
const TONE={blue:'linear-gradient(135deg,#3478f6,#6aa5f8)',purple:'linear-gradient(135deg,#7b61d1,#a48ee8)',
green:'linear-gradient(135deg,#16a36a,#4ecb8e)',amber:'linear-gradient(135deg,#d98a20,#f0b05c)',
blue2:'linear-gradient(135deg,#2b4f9e,#4a76c8)',gray:'linear-gradient(135deg,#64748e,#93a3bd)'};

/* ============ 版本与需求（冒泡上卷） ============ */
const VERSION={code:'V100R027C10',name:'网管产品 · 交付版本',freeze:'2026-12-18',
  aiSuggest:'主线需求「告警阈值模板批量导入」已进入回归阶段，Run THRESHOLD-RUN-017-A1 结果 6/7——TC-ALM-017 失败待归因，建议许翔宇今日完成归因确认，避免阻塞 12-05 转测出口。'};
const REQS=[
 {id:'REQ-TH',name:'告警阈值模板批量导入性能优化',ir:'IR-2026-0109',priority:'main',
  story:'成都联通实验局实测：阈值批量导入 2000 条需 8 分钟，割接窗口被配置时间吃掉；目标 5000 条 ≤30s。',
  srs:[
   {id:'SR-2026-0344',name:'阈值模板分片并行导入',status:'doing',
    ars:[{id:'AR-2026-0782',name:'告警规则引擎微服务改造',status:'testing',own:'秦岩组',
      us:[{id:'US-1',name:'规则模板策略字段扩展',status:'tested'},{id:'US-2',name:'PolicyResolver 新增',status:'testing'},{id:'US-3',name:'规则冲突检测与告警',status:'done'}]}]},
   {id:'SR-2026-0347',name:'导入模板格式校验与错误报告',status:'done',
    ars:[{id:'AR-2026-0783',name:'校验器与报告生成',status:'done',own:'陈子墨'}]},
   {id:'SR-2026-0348',name:'阈值规则冲突检测',status:'doing',
    ars:[{id:'AR-2026-0782b',name:'PolicyResolver 冲突策略',status:'dev',own:'周立恒'}]}]},
 {id:'REQ-DOS',name:'北向接口防 DoS 基线适配（中国移动 OMC 企标）',ir:'IR-2026-0113',priority:'high',
  story:'中国移动 OMC 企标要求北向接口具备防 DoS 基线能力。',
  srs:[
   {id:'SR-2026-0351',name:'北向防 DoS 限流基线',status:'design',
    ars:[{id:'AR-2026-0790',name:'北向网关限流改造',status:'design',own:'陈子墨'}]}]},
 {id:'REQ-GRP',name:'网元分组策略扩展',ir:'IR-2026-0098',priority:'normal',
  story:'存量需求，2 个 AR 已随上一迭代合入，本版本收尾发布。',
  srs:[
   {id:'SR-2026-0345',name:'网元分组策略扩展',status:'done',
    ars:[{id:'AR-2026-0780',name:'分组引擎扩展',status:'done',own:'周立恒'},{id:'AR-2026-0781',name:'分组配置北向接口',status:'done',own:'陈子墨'}]}]}
];
  return { PEOPLE, TONE, VERSION, REQS }
}
