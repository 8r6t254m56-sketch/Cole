export interface UiMessage {
  zh: string;
  en: string;
}

/**
 * 全站 UI 界面固定词条字典
 * - 中文只需写简体，切换「繁」时由 opencc-js 自动转换
 * - 切换「EN」时使用对应的英文词条
 */
export const uiStrings = {
  // Navigation & Global
  navAbout: { zh: '关于 ABC', en: 'About ABC' },
  navProcess: { zh: '矫正流程', en: 'Process' },
  navFaq: { zh: '常见问题', en: 'FAQ' },
  navCases: { zh: '康复案例', en: 'Cases' },
  navVideos: { zh: '视频案例', en: 'Video Cases' },
  navArchive: { zh: '我的档案', en: 'My Records' },
  navConsult: { zh: '预约咨询', en: 'Book / Contact' },
  navBilibiliShort: { zh: 'ABC B站', en: 'ABC Bilibili' },
  navBilibiliFull: { zh: 'ABC B站官方号', en: 'ABC Bilibili' },
  navAdmin: { zh: '管理后台', en: 'Admin' },
  backToSite: { zh: '返回官网', en: 'Back to Site' },
  demoBadge: { zh: '演示模式（本地同步）', en: 'Demo Mode (Local Sync)' },
  cloudBadge: { zh: '云端实时同步已连接', en: 'Cloud Live Sync Active' },

  // Hero & Section Nav
  ctaBookNow: { zh: '预约一对一结构评估', en: 'Book 1-on-1 Assessment' },
  ctaExploreProcess: { zh: '查看 4 步矫正流程', en: 'See 4-Step Process' },
  ctaMyArchive: { zh: '查询我的康复档案', en: 'Check My Records' },
  quickJumpTitle: { zh: '快速浏览', en: 'Quick Jump' },
  jumpTheory: { zh: 'ABC 原理', en: 'ABC Theory' },
  jumpTimeline: { zh: '矫正流程', en: 'Process' },
  jumpQa: { zh: '姿势与 Q&A', en: 'Posture & Q&A' },
  jumpCases: { zh: '改善案例', en: 'Cases' },

  // Timeline Section
  timelineBadge: { zh: '透明流程 · 告别紧张', en: 'Transparent Process · Zero Surprise' },
  timelineTitle: { zh: '到店后的 4 步温和矫正体验', en: 'Your 4-Step Gentle Session Journey' },
  timelineSubtitle: {
    zh: '清楚知道每一步会发生什么、身体会有什么感觉，安心从容地完成每一次结构调整。',
    en: 'Know exactly what happens and what you will feel at every stage so you can relax with confidence.',
  },
  labelWhatHappens: { zh: '会发生什么', en: 'What Happens' },
  labelBodyFeeling: { zh: '身体会有什么感觉', en: 'How It Feels' },
  labelDuration: { zh: '预计耗时', en: 'Est. Time' },
  totalSessionTime: { zh: '单次完整流程约 30–40 分钟', en: 'Total session takes ~30–40 mins' },

  // About ABC Axioms & Practitioner Card
  practitionerRoleLabel: { zh: '主理康复师', en: 'Lead Practitioner' },
  practitionerWechatNameLabel: { zh: '微信名', en: 'WeChat' },
  btnAddWechatConsult: { zh: '添加联系方式', en: 'Contact Info' },
  whatWeTreatFootPrefix: {
    zh: '不确定自己的情况是否适合？欢迎点击',
    en: 'Not sure if your condition fits? Tap ',
  },
  whatWeTreatFootSuffix: {
    zh: '，发消息给 Cole 谭免费初步沟通评估。',
    en: ' to message Cole Tan for a free initial consultation.',
  },
  whatWeTreatVideosCta: {
    zh: '查看真实改善视频',
    en: 'Watch Real Video Cases',
  },
  btnViewCertificate: { zh: '查看官方证书', en: 'View Certificate' },
  certificateModalTitle: { zh: 'ABCC 三级矫正师官方认证证书', en: 'Official ABCC Level III Practitioner Certificate' },
  certificateTapHint: { zh: '点击查看大图', en: 'Tap to zoom' },
  comparisonBadge: { zh: '核心差异对比', en: 'Key Differences' },
  comparisonDiffPrefix: { zh: '区别', en: 'Difference' },
  comparisonLabelTraditional: { zh: '传统正骨', en: 'Traditional Bone-Setting' },
  comparisonLabelAbc: { zh: 'ABC™ 结构矫正', en: 'ABC™ Structural Correction' },
  axiomsBadge: { zh: '五大基本公理', en: '5 Fundamental Axioms' },
  axiomPrefix: { zh: '公理', en: 'Axiom' },

  // Posture & Q&A Section
  qaBadge: { zh: '日常保养 · 深度科普 · 流程解惑', en: 'Daily Care · Deep Dives · Session FAQ' },
  qaTitle: { zh: '常见问题解答', en: 'Frequently Asked Questions' },
  qaSubtitle: {
    zh: '请先点选上方分类标签，再点击具体问题展开查看详细指导。',
    en: 'Select a category tab below, then tap any question to expand the full guide.',
  },
  subTabPosture: { zh: '日常姿势指导（坐·睡·站）', en: 'Daily Posture (Sit·Sleep·Stand)' },
  subTabSymptoms: { zh: '常见症状深度科普', en: 'Scoliosis & Discs' },
  subTabTreatment: { zh: '矫正过程疑问', en: 'Session FAQ' },
  subTabAftercare: { zh: '矫正后解答', en: 'Post-Care FAQ' },
  postureTabGeneral: { zh: '总原则（自然放松）', en: 'General (Stay Relaxed)' },
  postureTabSit: { zh: '坐（坐姿与座椅）', en: 'Sit (Posture & Chairs)' },
  postureTabSleep: { zh: '睡（床垫与枕头）', en: 'Sleep (Mattress & Pillow)' },
  postureTabStand: { zh: '站（站立与选鞋）', en: 'Stand (Stance & Shoes)' },
  subTabPostureDesc: {
    zh: '矫正后日常放松总原则、坐姿三原则、床垫与浴巾自测枕头高度、选鞋标准',
    en: 'General relaxation guide, sitting rules, mattress & towel pillow test, and footwear guide',
  },
  subTabSymptomsDesc: {
    zh: '深度解析脊柱侧弯（三维拧毛巾）与腰椎间盘突出的根源与康复路径',
    en: 'In-depth biomechanics of scoliosis and lumbar disc herniation recovery',
  },
  subTabTreatmentDesc: {
    zh: '关于矫正疼痛感、良性解旋（Unwinding）反应及术后评估说明',
    en: 'Comfort during sessions, positive unwinding reactions, and post-surgery care',
  },
  subTabAftercareDesc: {
    zh: '关于矫正后效果保持、是否反弹及长期稳定维护的常见问题解答',
    en: 'Answers on holding results, preventing rebound, and long-term structural stability',
  },

  // Cases Section
  casesBadge: { zh: '真实体态改善记录', en: 'Real Posture Progress' },
  casesTitle: { zh: '临床康复改善案例', en: 'Clinical Improvement Cases' },
  casesSubtitle: {
    zh: '来自工作室临床实践的真实结构调整记录，将陆续整理上线。',
    en: 'Real structural correction records from our studio practice—coming soon.',
  },
  casesEmptyTitle: { zh: '暂无已发布的康复案例', en: 'No Published Cases Yet' },
  casesEmptyDesc: {
    zh: '我们正在整理工作室真实客户的前后对比记录与改善过程，敬请期待。如需了解与您相似体态问题的调理思路，欢迎直接添加联系方式一对一咨询。',
    en: 'We are currently compiling real client before-and-after records. Feel free to add our contact info anytime for 1-on-1 guidance on your specific posture goals.',
  },
  labelCaseDetail: { zh: '改善详情', en: 'Clinical Progress' },

  // Video Cases Section
  videoCasesBadge: { zh: '官方 B 站实拍合集', en: 'Official Bilibili Video Library' },
  videoCasesTitle: { zh: 'ABC™ 真实改善视频合集', en: 'ABC™ Real Recovery Video Collections' },
  videoCasesSubtitle: {
    zh: '以下均为 ABC™ 身体结构矫正真实实拍改善记录，点击任意分类合集即可前往哔哩哔哩观看原片。',
    en: 'Real documented ABC™ structural improvement videos—select any symptom collection below to watch directly on Bilibili.',
  },
  btnGoOfficialBilibili: { zh: '前往官方 B 站主页观看全部', en: 'Watch All on Official Bilibili' },
  videoCountUnit: { zh: '个视频', en: 'videos' },
  watchOnBilibili: { zh: '前往 B 站观看', en: 'Watch on Bilibili' },

  // Footer & Contact
  footerNote: {
    zh: '温馨提示：本工作室提供非医疗性身体结构评估与力学体态调整服务。如有急性外伤、骨折或严重神经症状，请优先就医。',
    en: 'Note: We provide non-medical structural assessment and biomechanical posture alignment. Please seek medical care first for acute trauma or fractures.',
  },
  floatingConsult: { zh: '预约咨询 / 联系我', en: 'Book / Contact' },
  modalContactTitle: { zh: '预约咨询 · 联系康复师', en: 'Book & Contact Practitioner' },
  modalContactSubtitle: {
    zh: '1 对 1 评估身体结构，支持微信 / WhatsApp / Instagram',
    en: '1-on-1 structural checkup via WeChat, WhatsApp, or Instagram',
  },
  channelWechat: { zh: '微信', en: 'WeChat' },
  channelWhatsapp: { zh: 'WhatsApp', en: 'WhatsApp' },
  channelInstagram: { zh: 'Instagram', en: 'Instagram' },
  qrHintWhatsapp: {
    zh: '使用 WhatsApp 相机扫描二维码，或点击下方直接开启对话',
    en: 'Scan with WhatsApp camera, or tap below to open chat directly',
  },
  btnOpenWhatsapp: { zh: '直接打开 WhatsApp 联系', en: 'Open WhatsApp Chat' },
  qrHintInstagram: {
    zh: '扫描二维码或点击下方直达主页关注 @abc_cole',
    en: 'Scan QR or tap below to visit @abc_cole on Instagram',
  },
  btnOpenInstagram: { zh: '打开 Instagram 主页', en: 'Open Instagram Profile' },
  btnCopyInstagram: { zh: '复制账号', en: 'Copy Handle' },
  copiedHandleSuccess: { zh: '已复制 @abc_cole', en: 'Copied @abc_cole' },
  qrHintWechat: {
    zh: '微信内：长按下方二维码直接识别添加',
    en: 'Inside WeChat: Long-press the QR code to add',
  },
  qrHintExternal: {
    zh: '外部浏览器：可保存图片到相册后在微信扫一扫添加，或直接复制微信号',
    en: 'Other browsers: Save QR image to scan in WeChat, or copy WeChat ID below',
  },
  labelWechatId: { zh: '微信号', en: 'WeChat ID' },
  btnCopyWechat: { zh: '一键复制微信号', en: 'Copy WeChat ID' },
  copiedSuccess: { zh: '已复制微信号，打开微信即可粘贴添加', en: 'WeChat ID copied! Paste in WeChat to add' },
  btnSaveQr: { zh: '保存二维码图片', en: 'Save QR Image' },
  labelHours: { zh: '营业时间', en: 'Hours' },
  labelLocation: { zh: '预约与位置', en: 'Location' },

  // Client Portal
  portalBadge: { zh: '隐私保护 · 双重核验', en: 'Privacy Protected · Dual Check' },
  portalTitle: { zh: '我的康复档案', en: 'My Rehab Archive' },
  portalSubtitle: {
    zh: '请输入您的姓名与手机号后 4 位，查看个人剩余堂数、到访历史与康复师日常叮嘱。',
    en: 'Enter your name and last 4 phone digits to view remaining sessions, visit history, and care notes.',
  },
  fieldClientName: { zh: '您的姓名', en: 'Full Name' },
  placeholderClientName: { zh: '例如：陈思琪', en: 'e.g. 陈思琪 / Full Name' },
  fieldPhoneLast4: { zh: '手机号后 4 位', en: 'Last 4 Phone Digits' },
  placeholderPhoneLast4: { zh: '例如：6824', en: 'e.g. 6824' },
  btnViewArchive: { zh: '验证并进入档案', en: 'Verify & View Archive' },
  verifying: { zh: '正在核验档案...', en: 'Verifying...' },
  loginMismatchError: {
    zh: '未找到匹配的康复档案，请核对姓名与手机号后 4 位，或联系康复师确认录入信息。',
    en: 'No matching record found. Please check your name and last 4 digits, or contact your practitioner.',
  },
  demoAccountsHintTitle: { zh: '演示测试客户账号（点击快速填入）', en: 'Demo Test Accounts (Tap to fill)' },
  clientWelcome: { zh: '专属康复档案', en: 'Personal Rehab Record' },
  btnSwitchAccount: { zh: '退出 / 切换', en: 'Switch / Log Out' },
  btnRefreshRecord: { zh: '刷新数据', en: 'Refresh' },
  statTotalVisits: { zh: '累计到访次数', en: 'Total Visits' },
  statRemainingSessions: { zh: '剩余堂数', en: 'Remaining' },
  statTotalSpent: { zh: '累计消费金额', en: 'Total Spent' },
  unitVisitSingular: { zh: '次', en: 'visit' },
  unitVisits: { zh: '次', en: 'visits' },
  unitSessionSingular: { zh: '堂', en: 'session' },
  unitSessions: { zh: '堂', en: 'sessions' },
  labelBodyFocus: { zh: '建档体态评估备注', en: 'Baseline Posture Focus' },
  historyTitle: { zh: '历史到访与消费明细', en: 'Visit & Payment History' },
  historyEmpty: { zh: '暂无到访明细记录', en: 'No visit records yet' },
  actionDeduct: { zh: '扣减堂数', en: 'Session Used' },
  actionRecharge: { zh: '充值购课', en: 'Package Top-up' },
  actionSingle: { zh: '单次消费', en: 'Single Visit' },
  labelTherapistReminder: { zh: '康复师当次叮嘱', en: 'Practitioner Reminder' },
  realtimeHint: {
    zh: '每次到店矫正存档后，这里的数据会自动同步更新',
    en: 'Data updates automatically whenever your practitioner saves a new visit',
  },

  // Admin Portal
  adminBadge: { zh: '工作室手机端工作台', en: 'Studio Mobile Console' },
  adminTitle: { zh: 'ABC 客户档案管理后台', en: 'ABC Client Management' },
  adminSubtitle: {
    zh: '专为手机单手操作设计：30 秒完成客户建档、扣课核销与实时同步。',
    en: 'Designed for one-handed mobile use: quick onboarding, check-in & live client sync.',
  },
  adminPasswordLabel: { zh: '管理员密码', en: 'Admin Password' },
  adminPasswordPlaceholder: { zh: '请输入管理密码', en: 'Enter admin password' },
  btnAdminUnlock: { zh: '进入管理后台', en: 'Unlock Console' },
  adminPasswordWrong: { zh: '管理密码不正确，请重试', en: 'Incorrect admin password' },
  adminDemoPassHint: { zh: '演示默认密码：abc888（可在 .env 配置 VITE_ADMIN_PASSWORD）', en: 'Default demo password: abc888 (set VITE_ADMIN_PASSWORD in .env)' },
  btnLockAdmin: { zh: '锁定退出', en: 'Lock' },
  btnAddClient: { zh: '新增客户', en: 'Add Client' },
  btnQuickRecordGlobal: { zh: '新增消费 / 到访', en: 'New Visit / Payment' },
  searchPlaceholder: { zh: '搜索客户姓名或手机号 / 后 4 位...', en: 'Search by name or phone / last 4 digits...' },
  kpiTotalClients: { zh: '总客户数', en: 'Clients' },
  kpiTotalVisits: { zh: '累计服务人次', en: 'Total Visits' },
  kpiPendingSessions: { zh: '待消剩余总堂数', en: 'Open Sessions' },
  labelLastVisit: { zh: '最近到访', en: 'Last Visit' },
  neverVisited: { zh: '尚未到访', en: 'No visits yet' },
  btnQuickCheckIn: { zh: '快捷记一笔', en: 'Quick Log' },
  btnViewDetails: { zh: '历史明细', en: 'History' },
  noClientsFound: { zh: '未找到符合条件的客户', en: 'No matching clients found' },
  btnResetDemoData: { zh: '重置演示数据', en: 'Reset Demo Data' },

  // Add Client Modal
  addClientTitle: { zh: '新增客户档案', en: 'New Client Profile' },
  fieldFullName: { zh: '客户姓名 *', en: 'Client Name *' },
  fieldPhoneFull: { zh: '完整手机号 *（自动提取后 4 位核验）', en: 'Full Phone * (auto-extracts last 4 digits)' },
  fieldCurrency: { zh: '支付币种', en: 'Currency' },
  currencyCny: { zh: '人民币（¥ CNY）', en: 'CNY (¥ RMB)' },
  currencyHkd: { zh: '港币（HK$ HKD）', en: 'HKD (HK$)' },
  fieldInitialSessions: { zh: '购买疗程堂数', en: 'Package Sessions' },
  fieldInitialAmount: { zh: '本次消费金额', en: 'Payment Amount' },
  fieldInitialPurchaseMode: { zh: '本次消费类型', en: 'Initial Purchase Type' },
  purchaseModeSingle: { zh: '单次体验 / 单次消费', en: 'Single Trial / Visit' },
  purchaseModePackage: { zh: '购买疗程套餐', en: 'Session Package' },
  deductFirstSessionLabel: {
    zh: '今天已同步完成第 1 次矫正（自动扣减 1 堂，计入 1 次到访）',
    en: 'Completed 1st session today (auto-deduct 1 session & count 1 visit)',
  },
  singlePurchaseHint: {
    zh: '自动记为累计到访 1 次、剩余 0 堂',
    en: 'Automatically logs 1 completed visit and 0 remaining sessions',
  },
  fieldBodyNotes: { zh: '身体问题与体态备注', en: 'Posture & Body Notes' },
  placeholderBodyNotes: { zh: '例如：骨盆前倾、长期伏案肩颈僵硬、右肩略高...', en: 'e.g. Anterior pelvic tilt, neck stiffness...' },
  fieldFirstVisitNotes: { zh: '本次改善记录 / 给客户的留言（选填）', en: 'Session Progress / Note to Client (Optional)' },
  placeholderFirstVisitNotes: {
    zh: '写下本次改善变化或日常叮嘱，客户登录「我的档案」即可看到...',
    en: 'Log improvements or home-care advice — visible to the client in My Records...',
  },
  visitTagSearchPlaceholder: {
    zh: '搜索改善或叮嘱标签（如：呼吸、胸腔、解旋、枕头、复查）',
    en: 'Search progress or advice tags (e.g. breathing, ribcage, pillow)...',
  },
  // 体态前后对比档案（客户端展示 + 管理员后台管理）
  postureProgressTitle: {
    zh: '体态改善对比档案',
    en: 'Posture Progress',
  },
  postureProgressSubtitle: {
    zh: '点击任意对比图可全屏高清放大查看体态变化细节',
    en: 'Tap any comparison report to zoom and inspect posture changes in HD',
  },
  postureViewLateral: { zh: '侧面视角', en: 'Lateral View' },
  postureViewAnterior: { zh: '正面视角', en: 'Anterior View' },
  postureViewPosterior: { zh: '背面视角', en: 'Posterior View' },
  postureViewLabel: { zh: '拍摄视角', en: 'View Angle' },
  postureDateLabel: { zh: '评估日期', en: 'Assessment Date' },
  btnUploadPosture: { zh: '上传对比图', en: 'Upload Comparison' },
  postureUploadTitle: { zh: '手动上传体态对比图', en: 'Upload Posture Comparison' },
  postureUploadSelectFile: {
    zh: '选择图片（自动压缩至 ~250KB 高清省空间）',
    en: 'Select image (auto-compressed to ~250KB HD)',
  },
  postureUploadNotesPlaceholder: {
    zh: '可选备注：如首次 vs 第 5 次侧面体态对比',
    en: 'Optional note (e.g. Visit 1 vs Visit 5 lateral alignment)',
  },
  btnConfirmUploadPosture: { zh: '压缩并上传保存', en: 'Compress & Upload' },
  postureUploading: { zh: '压缩上传中...', en: 'Compressing & Uploading...' },
  postureUploadSuccess: {
    zh: '体态对比图已压缩上传并同步！',
    en: 'Posture comparison compressed & synced!',
  },
  postureUploadError: {
    zh: '上传失败，请先确认已在 Supabase 运行体态对比建表 SQL',
    en: 'Upload failed. Please ensure the posture_comparisons SQL has been run in Supabase.',
  },
  postureEmptyAdmin: {
    zh: '暂无体态对比图，可由 iOS App 一键同步或点击上方按钮手动补传',
    en: 'No posture comparisons yet. Sync from iOS App or upload manually above.',
  },
  postureDeleteConfirm: {
    zh: '确定删除这张体态对比图吗？删除后云端图片将同步清理。',
    en: 'Delete this posture comparison? The cloud image will also be removed.',
  },
  postureLightboxZoomHint: {
    zh: '点击放大/缩小按钮或滑动屏幕查看细节',
    en: 'Use zoom controls or scroll to inspect details',
  },
  btnSaveClient: { zh: '保存新客户', en: 'Save Client' },
  phoneValidationError: { zh: '请输入至少 4 位有效手机号码', en: 'Please enter a valid phone number (at least 4 digits)' },
  nameRequiredError: { zh: '请填写客户姓名', en: 'Client name is required' },

  // Quick Record Modal
  quickRecordTitle: { zh: '快捷录入与存档', en: 'Quick Visit & Payment Entry' },
  selectClientLabel: { zh: '选择客户', en: 'Select Client' },
  visitDateLabel: { zh: '本次到访日期', en: 'Visit Date' },
  actionTypeLabel: { zh: '本次动作类型', en: 'Action Type' },
  optDeduct: { zh: '扣减 1 堂课', en: 'Deduct 1 Session' },
  optRecharge: { zh: '新充值购课', en: 'Top-up Package' },
  optSingle: { zh: '单次消费', en: 'Single Visit' },
  sessionsChangeLabel: { zh: '堂数变动', en: 'Session Change' },
  amountLabel: { zh: '本次消费金额（元）', en: 'Amount (¥)' },
  notesLabel: { zh: '本次矫正情况 / 日常叮嘱备注（选填）', en: 'Session Notes / Home Care Advice (Optional)' },
  notesPlaceholder: { zh: '客户登录自己手机后可看到此条叮嘱...', en: 'Visible to the client in their archive...' },
  quickTagsLabel: { zh: '常用叮嘱快捷填入：', en: 'Quick tags:' },
  previewAfterSave: { zh: '存档后预计数据', en: 'Projected Totals After Save' },
  btnSaveRecord: { zh: '确认存档并同步', en: 'Save & Sync Now' },
  saveSuccessToast: { zh: '已成功存档并实时同步至客户端', en: 'Saved & synced to client portal!' },
  btnDeleteRecord: { zh: '删除此记录', en: 'Delete' },
  confirmDeleteClient: { zh: '确定删除该客户及其全部到访记录吗？此操作不可撤销。', en: 'Delete this client and all visit records? This cannot be undone.' },
  btnDeleteClient: { zh: '删除客户', en: 'Delete Client' },

  // Breakdown Side (身体崩塌侧)
  fieldInitialBreakdownSide: { zh: '首次身体崩塌侧', en: 'Initial Breakdown Side' },
  fieldVisitBreakdownSide: { zh: '本次身体崩塌侧', en: 'Session Breakdown Side' },
  sideLeftFull: { zh: '左侧（Left）', en: 'Left' },
  sideRightFull: { zh: '右侧（Right）', en: 'Right' },
  sideUnset: { zh: '暂未评估', en: 'Not Set' },
  sideLeftShort: { zh: '左', en: 'L' },
  sideRightShort: { zh: '右', en: 'R' },
  sideUnsetShort: { zh: '未评', en: '—' },
  badgeInitialBreakdown: { zh: '首次崩塌', en: 'Initial' },
  badgeLatestBreakdown: { zh: '最新崩塌', en: 'Latest' },
  labelVisitBreakdown: { zh: '崩塌侧', en: 'Breakdown' },
  labelClientEvalSide: { zh: '结构评估侧', en: 'Alignment Side' },
  btnEditClient: { zh: '编辑资料', en: 'Edit' },
  editClientTitle: { zh: '编辑客户档案', en: 'Edit Client Profile' },
  btnSaveChanges: { zh: '保存修改', en: 'Save Changes' },
  visitOrdinalPrefix: { zh: '第', en: 'Visit #' },
  visitOrdinalSuffix: { zh: '次', en: '' },
  toggleSideHint: { zh: '点击切换左/右', en: 'Tap to switch L/R' },
  autoPreselectedHint: { zh: '已自动预选上次崩塌侧，若解旋切换请轻点另一侧', en: 'Pre-filled with last session side; tap to flip if unwound' },
  tagSearchPlaceholder: { zh: '搜索症状标签（如：胸椎、麻、膝 / neck）', en: 'Search symptom tags (e.g. thoracic, numb, knee)...' },
  tagSearchEmpty: { zh: '未找到匹配标签，可直接在上方输入框手写补充', en: 'No matching tag—type directly in the notes box above' },
  tagSelectedCountPrefix: { zh: '已选', en: 'Selected:' },
  tagSelectedCountSuffix: { zh: '项症状标签', en: 'tag(s)' },
  videoSearchPlaceholder: {
    zh: '在全部真实案例中搜索症状（如：闪腰、落枕、侧弯、手麻、鼻炎…）',
    en: 'Search all 589+ real video cases (e.g. 闪腰, 落枕, 侧弯, TFCC...)',
  },
  videoLoadMorePrefix: { zh: '加载更多案例（剩余', en: 'Load More Cases (' },
  videoLoadMoreSuffix: { zh: '个）', en: ' remaining)' },
  videoSearchEmpty: {
    zh: '未找到包含该关键词的视频案例，试试换个更简短的症状词（如：腰、颈、膝、肩）',
    en: 'No matching video cases found. Try a shorter symptom keyword.',
  },
  videoClearSearch: { zh: '清空搜索', en: 'Clear Search' },
  videoShowingPrefix: { zh: '已展示', en: 'Showing' },
  videoShowingMiddle: { zh: '/', en: 'of' },
  videoShowingSuffix: { zh: '条真实案例（按最新发布排序）', en: 'real cases (newest first)' },
  videoAutoSyncBadge: {
    zh: '每日自动同步官方最新视频',
    en: 'Auto-synced daily with latest videos',
  },
  themeSwitchToDark: { zh: '切换至深色模式', en: 'Switch to Dark Mode' },
  themeSwitchToLight: { zh: '切换至浅色模式', en: 'Switch to Light Mode' },
} as const;

export type UiStringKey = keyof typeof uiStrings;
