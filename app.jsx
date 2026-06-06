// OfficeCare — Office Management PWA
// localStorage-based, no backend required
const { useState, useEffect, useRef, useCallback } = React;

// ═══════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════
const APP_VERSION = "1.0.0";
const STORAGE_KEY = "cleantrack_data";

const ROOMS_DEFAULT = [
  { id: "r1",  name: "Meeting Room",    type: "room",     order: 1 },
  { id: "r2",  name: "Empty Room",      type: "room",     order: 2 },
  { id: "r3",  name: "Unlimited Room",  type: "room",     order: 3 },
  { id: "r4",  name: "Abdelwahab Room", type: "room",     order: 4 },
  { id: "r5",  name: "Shams Room",      type: "room",     order: 5 },
  { id: "r6",  name: "Big Floor",       type: "floor",    order: 6 },
  { id: "r7",  name: "Main Kitchen",    type: "kitchen",  order: 7 },
  { id: "r8",  name: "Shady Kitchen",   type: "kitchen",  order: 8 },
  { id: "r9",  name: "Girls Toilet",    type: "bathroom", order: 9 },
  { id: "r10", name: "Men Toilet",      type: "bathroom", order: 10 },
];

const USERS_DEFAULT = [
  { id: "u1", name: "Office Boy",  role: "office_boy", pin: "1234", email: "" },
  { id: "u2", name: "Manager",     role: "manager",    pin: "0000", email: "" },
];

const TASK_TYPES = ["cleaning", "audit", "drinks", "bathroom_clean", "bathroom_supplies"];
const TASK_TYPE_ICONS  = { cleaning: "🧹", audit: "🔍", drinks: "☕", bathroom_clean: "🚿", bathroom_supplies: "🧴" };
const ROOM_TYPE_ICONS = { room: "🚪", floor: "🏢", kitchen: "🍽️", bathroom: "🚿" };

const STATUS_COLORS = {
  pending:     { bg: "#fef3c7", text: "#b45309" },
  in_progress: { bg: "#dbeafe", text: "#1d4ed8" },
  confirmed:   { bg: "#d1fae5", text: "#065f46" },
  approved:    { bg: "#bbf7d0", text: "#14532d" },
  rejected:    { bg: "#fee2e2", text: "#991b1b" },
};

// ═══════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════
const STRINGS = {
  en: {
    // task types
    cleaning: "Cleaning", audit: "Tidiness Audit", drinks: "Drinks Refill", bathroom_clean: "Clean Check", bathroom_supplies: "Supplies Check",
    // statuses
    pending: "Pending", in_progress: "In Progress", confirmed: "Confirmed", approved: "Approved ✓", rejected: "Rejected ✗",
    // login / otp
    enterPin: "Enter your PIN to continue", wrongPin: "Wrong PIN — try again",
    pinHint: "",
    enterEmail: "Enter your email to continue", emailPlaceholder: "your@email.com",
    sendCode: "Send Verification Code", sending: "Sending…",
    enterCode: "Enter the 6-digit code sent to", resendCode: "Resend code",
    verifyCode: "Verify", verifying: "Verifying…",
    emailNotFound: "No account found with this email",
    invalidCode: "Invalid or expired code",
    // admin
    adminPanel: "Admin Panel", users: "Users", addUser: "Add User",
    userName: "Full Name", userEmail: "Email", userPhone: "Phone (optional)",
    userRole: "Role", userPin: "PIN (4 digits)", createUser: "Create User",
    editUser: "Edit User", deleteUser: "Deactivate", saveUser: "Save Changes",
    verified: "Verified", notVerified: "Not verified",
    userCreated: "User created and welcome email sent",
    userUpdated: "User updated", userDeleted: "User deactivated",
    notifPrefs: "Notification Preferences", notifType_task_due: "Scheduled Task Reminders", notifType_task_completed: "Task Completion Alerts", notifType_task_approved: "Task Approval Results", notifType_supply_request: "Supply Requests", notifType_geofence_exit: "Geofence Exit Alerts", leftOffice: name => `⚠️ ${name} has left the office`,
    // common
    logout: "Logout", cancel: "Cancel", noNotifs: "No notifications yet", alerts: "Notifications",
    areas: "Areas", addArea: "Add Area", areaName: "Area Name", areaType: "Type", areaAdded: "Area added", areaUpdated: "Area updated", areaDeleted: "Area deleted", saveArea: "Save", editArea: "Edit Area",
    onDemandLabel: "On Demand", langToggle: "عربي",
    // office boy tabs
    today: "Today", onDemand: "On-Demand", history: "History", supplies: "Supplies",
    // supplies
    requestSupply: "Request Supplies", supplyItem: "Item", supplyQty: "Quantity", supplyUnit: "Unit",
    supplyNotes: "Notes (optional)", submitRequest: "Submit Request", myRequests: "My Requests",
    supplyPending: "Pending", supplyApproved: "Approved", supplyRejected: "Rejected",
    noSupplyRequests: "No requests yet", supplyRequestSent: "Request sent to manager",
    supplyToastApproved: "Request approved", supplyToastRejected: "Request rejected",
    // manager supplies
    supplyRequests: "Supply Requests", approveRequest: "Approve", rejectRequest: "Reject",
    notifSupplyRequest: (name, item) => `${name} requested ${item}`,
    noTasksTitle: "No tasks here", allCaughtUp: "You're all caught up for today!", nothingToShow: "Nothing to show",
    // office boy dashboard
    obDashboard: "My Stats", tasksToday: "Tasks Today", tasksDone: "Done", tasksMissed: "Missed", tasksScore: "Today's Score", tasksRemaining: "Remaining",
    scoreExcellent: "Excellent! 🏆", scoreGood: "Good work 👍", scoreNeeds: "Needs improvement ⚠️", scoreNA: "No tasks yet",
    // task card
    startTask: "▶ Start Task", markComplete: "✓ Mark Complete", optionalNotes: "Optional notes…",
    submitConfirmation: "Submit Confirmation", saving: "Saving…",
    rejectedPrefix: "❌ Rejected:", seeManager: "See manager",
    // toasts
    taskStarted: "Task started!", confirmationSent: "Confirmation sent to manager ✓",
    taskApproved: "Task approved!", taskRejected: "Task rejected",
    scheduleAdded: "Schedule saved!", scheduleDeleted: "Schedule deleted",
    taskSent: "Task sent to office boy!", performanceSaved: "Performance record saved!",
    settingsSaved: "Settings saved!", noNewTasks: "No new tasks to generate for today",
    generatedTasks: n => `Generated ${n} task(s) for today`,
    // approval
    noPendingApprovals: "No pending approvals", notesLabel: "Notes:",
    reject: "✗ Reject", approve: "✓ Approve", confirmReject: "Confirm Reject",
    rejectionReason: "Reason for rejection…",
    // manager tabs
    dashboard: "Dashboard", approvals: "Approvals", schedule: "Schedule", reports: "Reports",
    managerSuffix: "— Manager",
    // dashboard
    todaysTasks: "Today's Tasks", completedToday: "Completed Today",
    pendingApproval: "Pending Approval", officeBoys: "Office Boys",
    generateBtn: "📋 Generate Today's Tasks from Schedule",
    todaysTasksHeader: "TODAY'S TASKS", noTasksGenerated: "No tasks generated yet. Click the button above.",
    // schedule
    addSchedule: "+ Add Schedule", noSchedules: "No schedules yet. Add one above.",
    addScheduleTitle: "Add Schedule", room: "ROOM", taskType: "TASK TYPE",
    time: "TIME", days: "DAYS", saveSchedule: "Save Schedule",
    // on-demand
    sendOnDemand: "⚡ Send On-Demand Task", recentOnDemand: "RECENT ON-DEMAND TASKS",
    onDemandTitle: "⚡ On-Demand Task", assignTo: "ASSIGN TO",
    notesOptional: "NOTES (optional)", specialInstructions: "Any special instructions…",
    sendTask: "Send Task to Office Boy",
    // reports
    month: "MONTH", completion: "Completion", approval: "Approval", avgRating: "Avg Rating",
    ratingsCount: n => `${n} ratings`,
    bonusEligible: "🏆 Bonus eligible", onTrack: "✅ On track", needsImprovement: "⚠️ Needs improvement",
    bonus: "+ BONUS (SAR)", deduction: "− DEDUCTION (SAR)",
    applyRecord: "Apply Performance Record", recordSaved: "✓ Record Saved — Update",
    // ratings page
    rateService: "Rate Our Service", anonFeedback: "Anonymous monthly feedback",
    responsesCount: n => `${n} response${n !== 1 ? "s" : ""} this month`,
    monthAverages: "THIS MONTH'S AVERAGES",
    thankyouTitle: "Thank you!", feedbackDone: m => `Your feedback for ${m} has been recorded.`,
    comeBack: "Come back next month to rate again.",
    pleaseRateAll: "Please rate all 4 categories", submitFeedback: "Submit Anonymous Feedback",
    thankYouToast: "Thank you for your feedback!",
    rateLabels: ["", "Poor", "Fair", "Good", "Very Good", "Excellent"],
    cleaningQuality: "Cleaning Quality", cleaningDesc: "How clean are the rooms and floors?",
    tidiness: "Tidiness / Audit", tidinessDesc: "Is everything organized and tidy?",
    drinksQuality: "Drinks Quality", drinksDesc: "Are refreshments available and fresh?",
    bathroomCleanliness: "Bathroom Cleanliness", bathroomDesc: "How clean are the bathrooms?",
    // settings
    settingsTitle: "⚙️ Settings", usersPins: "USERS & PINS",
    nameLabel: "NAME", pinLabel: "PIN", roleLabel: "Role:",
    roomsLabel: "ROOMS", saveSettings: "💾 Save Settings",
    resetData: "🗑 Reset All Data", resetConfirm: "Reset ALL data? This cannot be undone.",
    // notification messages
    notifCompleted: (name, room) => `${name} completed ${room} — awaiting your approval`,
    notifNewTask: (type, room, time) => `New task: ${type} in ${room} at ${time}`,
    notifApproved: room => `✅ Your ${room} cleaning was approved!`,
    notifRejected: (room, reason) => `❌ ${room} was rejected${reason ? ": " + reason : ""}`,
    notifOnDemand: (type, room, notes) => `⚡ On-demand: ${type} in ${room}${notes ? " — " + notes : ""}`,
  },
  ar: {
    // task types
    cleaning: "تنظيف", audit: "فحص النظافة", drinks: "إعادة تعبئة المشروبات", bathroom_clean: "فحص النظافة", bathroom_supplies: "فحص المستلزمات",
    // statuses
    pending: "قيد الانتظار", in_progress: "جارٍ التنفيذ", confirmed: "مؤكد", approved: "معتمد ✓", rejected: "مرفوض ✗",
    // login / otp
    enterPin: "أدخل رقم التعريف للمتابعة", wrongPin: "رقم التعريف خاطئ — حاول مرة أخرى",
    pinHint: "",
    enterEmail: "أدخل بريدك الإلكتروني للمتابعة", emailPlaceholder: "بريدك@المثال.com",
    sendCode: "إرسال رمز التحقق", sending: "جارٍ الإرسال…",
    enterCode: "أدخل الرمز المكون من 6 أرقام المرسل إلى", resendCode: "إعادة إرسال الرمز",
    verifyCode: "تحقق", verifying: "جارٍ التحقق…",
    emailNotFound: "لا يوجد حساب بهذا البريد الإلكتروني",
    invalidCode: "رمز غير صالح أو منتهي الصلاحية",
    // admin
    adminPanel: "لوحة المسؤول", users: "المستخدمون", addUser: "إضافة مستخدم",
    userName: "الاسم الكامل", userEmail: "البريد الإلكتروني", userPhone: "الهاتف (اختياري)",
    userRole: "الدور", userPin: "رقم التعريف (4 أرقام)", createUser: "إنشاء المستخدم",
    editUser: "تعديل المستخدم", deleteUser: "تعطيل", saveUser: "حفظ التغييرات",
    verified: "موثق", notVerified: "غير موثق",
    userCreated: "تم إنشاء المستخدم وإرسال بريد الترحيب",
    userUpdated: "تم تحديث المستخدم", userDeleted: "تم تعطيل المستخدم",
    notifPrefs: "إعدادات الإشعارات", notifType_task_due: "تذكيرات المهام المجدولة", notifType_task_completed: "تنبيهات إتمام المهام", notifType_task_approved: "نتائج اعتماد المهام", notifType_supply_request: "طلبات المستلزمات", notifType_geofence_exit: "تنبيهات مغادرة الموقع", leftOffice: name => `⚠️ ${name} غادر المكتب`,
    // common
    logout: "خروج", cancel: "إلغاء", noNotifs: "لا توجد إشعارات", alerts: "الإشعارات",
    areas: "المناطق", addArea: "إضافة منطقة", areaName: "اسم المنطقة", areaType: "النوع", areaAdded: "تمت الإضافة", areaUpdated: "تم التحديث", areaDeleted: "تم الحذف", saveArea: "حفظ", editArea: "تعديل المنطقة",
    onDemandLabel: "فوري", langToggle: "English",
    // office boy tabs
    today: "اليوم", onDemand: "فوري", history: "السجل", supplies: "المستلزمات",
    // supplies
    requestSupply: "طلب مستلزمات", supplyItem: "الصنف", supplyQty: "الكمية", supplyUnit: "الوحدة",
    supplyNotes: "ملاحظات (اختياري)", submitRequest: "إرسال الطلب", myRequests: "طلباتي",
    supplyPending: "قيد الانتظار", supplyApproved: "معتمد", supplyRejected: "مرفوض",
    noSupplyRequests: "لا توجد طلبات بعد", supplyRequestSent: "تم إرسال الطلب للمدير",
    supplyToastApproved: "تم قبول الطلب", supplyToastRejected: "تم رفض الطلب",
    // manager supplies
    supplyRequests: "طلبات المستلزمات", approveRequest: "قبول", rejectRequest: "رفض",
    notifSupplyRequest: (name, item) => `${name} طلب ${item}`,
    noTasksTitle: "لا توجد مهام", allCaughtUp: "أنجزت جميع مهام اليوم!", nothingToShow: "لا يوجد شيء لعرضه",
    // office boy dashboard
    obDashboard: "إحصائياتي", tasksToday: "مهام اليوم", tasksDone: "منجز", tasksMissed: "فائت", tasksScore: "نقاطي اليوم", tasksRemaining: "متبقية",
    scoreExcellent: "ممتاز! 🏆", scoreGood: "عمل جيد 👍", scoreNeeds: "يحتاج تحسين ⚠️", scoreNA: "لا توجد مهام بعد",
    // task card
    startTask: "▶ بدء المهمة", markComplete: "✓ تحديد كمكتملة", optionalNotes: "ملاحظات اختيارية…",
    submitConfirmation: "إرسال التأكيد", saving: "جارٍ الحفظ…",
    rejectedPrefix: "❌ مرفوض:", seeManager: "راجع المدير",
    // toasts
    taskStarted: "تم بدء المهمة!", confirmationSent: "تم إرسال التأكيد للمدير ✓",
    taskApproved: "تم اعتماد المهمة!", taskRejected: "تم رفض المهمة",
    scheduleAdded: "تم حفظ الجدول!", scheduleDeleted: "تم حذف الجدول",
    taskSent: "تم إرسال المهمة!", performanceSaved: "تم حفظ سجل الأداء!",
    settingsSaved: "تم حفظ الإعدادات!", noNewTasks: "لا توجد مهام جديدة لتوليدها اليوم",
    generatedTasks: n => `تم توليد ${n} مهمة لهذا اليوم`,
    // approval
    noPendingApprovals: "لا توجد موافقات معلقة", notesLabel: "ملاحظات:",
    reject: "✗ رفض", approve: "✓ موافقة", confirmReject: "تأكيد الرفض",
    rejectionReason: "سبب الرفض…",
    // manager tabs
    dashboard: "لوحة التحكم", approvals: "الموافقات", schedule: "الجدول", reports: "التقارير",
    managerSuffix: "— مدير",
    // dashboard
    todaysTasks: "مهام اليوم", completedToday: "منجز اليوم",
    pendingApproval: "بانتظار الموافقة", officeBoys: "عمال النظافة",
    generateBtn: "📋 توليد مهام اليوم من الجدول",
    todaysTasksHeader: "مهام اليوم", noTasksGenerated: "لم يتم توليد مهام بعد. انقر الزر أعلاه.",
    // schedule
    addSchedule: "+ إضافة جدول", noSchedules: "لا توجد جداول. أضف واحداً أعلاه.",
    addScheduleTitle: "إضافة جدول", room: "الغرفة", taskType: "نوع المهمة",
    time: "الوقت", days: "الأيام", saveSchedule: "حفظ الجدول",
    // on-demand
    sendOnDemand: "⚡ إرسال مهمة فورية", recentOnDemand: "المهام الفورية الأخيرة",
    onDemandTitle: "⚡ مهمة فورية", assignTo: "تعيين إلى",
    notesOptional: "ملاحظات (اختياري)", specialInstructions: "أي تعليمات خاصة…",
    sendTask: "إرسال المهمة لعامل النظافة",
    // reports
    month: "الشهر", completion: "الإنجاز", approval: "الاعتماد", avgRating: "متوسط التقييم",
    ratingsCount: n => `${n} تقييم`,
    bonusEligible: "🏆 مؤهل للمكافأة", onTrack: "✅ على المسار", needsImprovement: "⚠️ يحتاج تحسين",
    bonus: "+ مكافأة (ريال)", deduction: "− خصم (ريال)",
    applyRecord: "تطبيق سجل الأداء", recordSaved: "✓ تم الحفظ — تحديث",
    // ratings page
    rateService: "قيّم خدمتنا", anonFeedback: "تقييم شهري مجهول الهوية",
    responsesCount: n => `${n} ${n === 1 ? "تقييم" : "تقييمات"} هذا الشهر`,
    monthAverages: "متوسطات هذا الشهر",
    thankyouTitle: "شكراً لك!", feedbackDone: m => `تم تسجيل تقييمك لشهر ${m}.`,
    comeBack: "عد الشهر القادم للتقييم مرة أخرى.",
    pleaseRateAll: "يرجى تقييم جميع الفئات الأربع", submitFeedback: "إرسال التقييم المجهول",
    thankYouToast: "شكراً على تقييمك!",
    rateLabels: ["", "ضعيف", "مقبول", "جيد", "جيد جداً", "ممتاز"],
    cleaningQuality: "جودة التنظيف", cleaningDesc: "ما مدى نظافة الغرف والأرضيات؟",
    tidiness: "الترتيب والتدقيق", tidinessDesc: "هل كل شيء منظم ومرتب؟",
    drinksQuality: "جودة المشروبات", drinksDesc: "هل المرطبات متاحة وطازجة؟",
    bathroomCleanliness: "نظافة الحمامات", bathroomDesc: "ما مدى نظافة الحمامات؟",
    // settings
    settingsTitle: "⚙️ الإعدادات", usersPins: "المستخدمون والأرقام السرية",
    nameLabel: "الاسم", pinLabel: "الرقم السري", roleLabel: "الدور:",
    roomsLabel: "الغرف", saveSettings: "💾 حفظ الإعدادات",
    resetData: "🗑 إعادة تعيين جميع البيانات", resetConfirm: "إعادة تعيين جميع البيانات؟ لا يمكن التراجع.",
    // notification messages
    notifCompleted: (name, room) => `${name} أنهى ${room} — في انتظار موافقتك`,
    notifNewTask: (type, room, time) => `مهمة جديدة: ${type} في ${room} الساعة ${time}`,
    notifApproved: room => `✅ تم اعتماد تنظيف ${room}!`,
    notifRejected: (room, reason) => `❌ تم رفض ${room}${reason ? ": " + reason : ""}`,
    notifOnDemand: (type, room, notes) => `⚡ فوري: ${type} في ${room}${notes ? " — " + notes : ""}`,
  },
};

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const WORK_DAYS = [0, 1, 2, 3, 4]; // Sun–Thu

const SCHEDULE_TEMPLATES_DEFAULT = (() => {
  const templates = [];
  let n = 1;
  const ts = () => new Date().toISOString();

  // Bathrooms: clean check + supplies check every hour 9am–6pm
  const hourlySlots = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];
  ["r9", "r10"].forEach(roomId => {
    ["bathroom_clean", "bathroom_supplies"].forEach(task_type => {
      hourlySlots.forEach(time => {
        templates.push({ id: `st${n++}`, room_id: roomId, task_type, time_of_day: time, days_of_week: WORK_DAYS, active: true, created_at: ts() });
      });
    });
  });
  // Main kitchen: cleaning every hour 9am–6pm
  hourlySlots.forEach(time => {
    templates.push({ id: `st${n++}`, room_id: "r7", task_type: "cleaning", time_of_day: time, days_of_week: WORK_DAYS, active: true, created_at: ts() });
  });

  // Big floor + 5 rooms: once in the morning, spread 9:00–10:40
  [
    { id: "r6", time: "09:00" },
    { id: "r1", time: "09:00" },
    { id: "r2", time: "09:20" },
    { id: "r3", time: "09:40" },
    { id: "r4", time: "10:00" },
    { id: "r5", time: "10:20" },
  ].forEach(room => {
    templates.push({ id: `st${n++}`, room_id: room.id, task_type: "cleaning", time_of_day: room.time, days_of_week: WORK_DAYS, active: true, created_at: ts() });
  });

  return templates;
})();

// ═══════════════════════════════════════════════
// STORAGE HELPERS — server-backed, localStorage as cache
// ═══════════════════════════════════════════════
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

let _lastSaveAt = 0;
function saveData(data) {
  _lastSaveAt = Date.now();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data }) }).catch(() => {});
}

async function fetchServerData() {
  try {
    const res = await fetch("/api/data");
    if (!res.ok) return null;
    const { data } = await res.json();
    return data;
  } catch { return null; }
}

function applyMigrations(existing) {
  let changed = false;
  if (!existing.scheduleTemplates || existing.scheduleTemplates.length === 0) { existing.scheduleTemplates = SCHEDULE_TEMPLATES_DEFAULT; changed = true; }
  if (!existing.supplyRequests) { existing.supplyRequests = []; changed = true; }
  if (!existing.notifPrefs) { existing.notifPrefs = {}; changed = true; }
  // One-time room name migration — only for original default IDs that still have old names
  const nameMap = { "r1": "Meeting Room", "r2": "Empty Room", "r3": "Unlimited Room", "r4": "Abdelwahab Room", "r5": "Shams Room", "r7": "Main Kitchen", "r8": "Shady Kitchen", "r9": "Girls Toilet", "r10": "Men Toilet" };
  if (existing.rooms && !existing._roomsMigrated) {
    existing.rooms = existing.rooms.map(r => nameMap[r.id] ? { ...r, name: nameMap[r.id] } : r);
    existing._roomsMigrated = true;
    changed = true;
  }
  return { data: existing, changed };
}

function initData() {
  const existing = loadData();
  if (existing) {
    const { data, changed } = applyMigrations(existing);
    // Only save locally — never overwrite server on init (server has the source of truth)
    if (changed) try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
    return data;
  }
  // No local data — return defaults; server sync will populate real data shortly
  return {
    version: APP_VERSION,
    users: USERS_DEFAULT,
    rooms: ROOMS_DEFAULT,
    scheduleTemplates: SCHEDULE_TEMPLATES_DEFAULT,
    tasks: [],
    confirmations: [],
    approvals: [],
    ratings: [],
    performanceRecords: [],
    notifications: [],
    supplyRequests: [],
    notifPrefs: {},
  };
}

// ═══════════════════════════════════════════════
// GEOLOCATION LOCK
// ═══════════════════════════════════════════════
const OFFICE_LAT = 30.0638783;
const OFFICE_LNG = 31.4733943;
const OFFICE_RADIUS_M = 300;

function haversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Returns a promise: resolves true if within radius, rejects with message if not or unavailable
function checkAtOffice() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ ok: true, warn: null });
    navigator.geolocation.getCurrentPosition(
      pos => {
        const dist = haversineM(pos.coords.latitude, pos.coords.longitude, OFFICE_LAT, OFFICE_LNG);
        if (dist <= OFFICE_RADIUS_M) resolve({ ok: true, warn: null });
        else resolve({ ok: true, warn: `⚠️ You are ${Math.round(dist)}m from the office` });
      },
      () => resolve({ ok: true, warn: null }), // GPS denied — allow but don't block
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  });
}

// ═══════════════════════════════════════════════
// SERVER TIME + CAIRO TIMEZONE HELPERS
// ═══════════════════════════════════════════════
const CAIRO_TZ = "Africa/Cairo";
let _serverOffset = 0; // ms difference: serverTime - clientTime

async function syncServerTime() {
  try {
    const t0 = Date.now();
    const res = await fetch("/api/time");
    const { time } = await res.json();
    const t1 = Date.now();
    _serverOffset = new Date(time).getTime() - Math.round((t0 + t1) / 2);
  } catch {}
}

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date(Date.now() + _serverOffset).toISOString();

function cairoTodayStr() {
  const d = new Date(Date.now() + _serverOffset);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: CAIRO_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const p = {};
  parts.forEach(({ type, value }) => { p[type] = value; });
  return `${p.year}-${p.month}-${p.day}`;
}
function cairoDayOfWeek() {
  // Returns 0=Sun..6=Sat using Cairo time, not device locale
  const d = new Date(Date.now() + _serverOffset);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: CAIRO_TZ, weekday: "short" }).formatToParts(d);
  const day = parts.find(p => p.type === "weekday")?.value;
  return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(day);
}
function cairoMonthStr() { return cairoTodayStr().slice(0, 7); }
// Returns current Cairo datetime as "YYYY-MM-DDTHH:MM" — same format as scheduled_for
function cairoNowStr() {
  const d = new Date(Date.now() + _serverOffset);
  const dateParts = new Intl.DateTimeFormat("en-CA", { timeZone: CAIRO_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const timeParts = new Intl.DateTimeFormat("en-GB", { timeZone: CAIRO_TZ, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const dp = {}, tp = {};
  dateParts.forEach(({ type, value }) => { dp[type] = value; });
  timeParts.forEach(({ type, value }) => { tp[type] = value; });
  return `${dp.year}-${dp.month}-${dp.day}T${tp.hour}:${tp.minute}`;
}
// Keep old names as aliases so nothing breaks
const todayStr = cairoTodayStr;
const monthStr = cairoMonthStr;

function fmtTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("en-EG", { timeZone: CAIRO_TZ, hour: "2-digit", minute: "2-digit" });
}
function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-EG", { timeZone: CAIRO_TZ, month: "short", day: "numeric" });
}
function fmtDateTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-EG", { timeZone: CAIRO_TZ, month: "short", day: "numeric" }) + " " +
    new Date(iso).toLocaleTimeString("en-EG", { timeZone: CAIRO_TZ, hour: "2-digit", minute: "2-digit" });
}
function relativeTime(iso) {
  if (!iso) return "";
  const diff = (Date.now() + _serverOffset) - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ═══════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════
function Toast({ toasts }) {
  return React.createElement("div", {
    style: { position: "fixed", top: 16, right: 16, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8, maxWidth: 320 }
  }, toasts.map(t =>
    React.createElement("div", {
      key: t.id,
      className: "fade-in",
      style: {
        padding: "12px 16px",
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 600,
        color: "#fff",
        background: t.type === "error" ? "#dc2626" : t.type === "warn" ? "#b91c1c" : "#059669",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
      }
    }, t.msg)
  ));
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((msg, type = "ok", ms = 3000) => {
    const id = uid();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), ms);
  }, []);
  return { toasts, toast };
}

// ═══════════════════════════════════════════════
// SPINNER
// ═══════════════════════════════════════════════
function Spinner({ size = 20 }) {
  return React.createElement("div", {
    className: "spin",
    style: { width: size, height: size, border: `3px solid #e2e8f0`, borderTop: "3px solid #d90b2c", borderRadius: "50%", display:"inline-block" }
  });
}

// ═══════════════════════════════════════════════
// STATUS BADGE
// ═══════════════════════════════════════════════
function StatusBadge({ status, t }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.pending;
  return React.createElement("span", {
    style: { background: s.bg, color: s.text, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, whiteSpace: "nowrap" }
  }, t(status));
}

// ═══════════════════════════════════════════════
// STAR RATING COMPONENT
// ═══════════════════════════════════════════════
function StarRating({ value, onChange, size = 28 }) {
  const [hover, setHover] = useState(0);
  return React.createElement("div", { style: { display: "flex", gap: 4 } },
    [1,2,3,4,5].map(i =>
      React.createElement("button", {
        key: i,
        onClick: () => onChange && onChange(i),
        onMouseEnter: () => setHover(i),
        onMouseLeave: () => setHover(0),
        style: {
          fontSize: size, background: "none", padding: 0, lineHeight: 1,
          color: i <= (hover || value) ? "#d90b2c" : "#e2e8f0",
          cursor: onChange ? "pointer" : "default",
          transition: "color 0.1s",
        }
      }, "★")
    )
  );
}

// ═══════════════════════════════════════════════
// EMAIL OTP LOGIN PAGE
// ═══════════════════════════════════════════════
function EmailVerifyPage({ onLogin, t, lang, toggleLang }) {
  const [step, setStep]   = useState("email"); // "email" | "otp" | "pin"
  const [email, setEmail] = useState("");
  const [name,  setName]  = useState("");
  const [otp,   setOtp]   = useState("");
  const [pin,   setPin]   = useState("");
  const [busy,  setBusy]  = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const err = (msg) => { setError(msg); setBusy(false); };

  const sendOtp = async () => {
    if (!email.trim()) return;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/auth/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const json = await res.json();
      if (!res.ok) return err(json.error || t("emailNotFound"));
      setName(json.name);
      setStep("otp");
      setBusy(false);
    } catch { err("Network error"); }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) return;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, otp }) });
      const json = await res.json();
      if (!res.ok) return err(json.error || t("invalidCode"));
      setBusy(false);
      setStep("pin");
    } catch { err("Network error"); }
  };

  const handlePinKey = (k) => {
    if (k === "del") { setPin(p => p.slice(0,-1)); setError(""); return; }
    if (pin.length >= 4) return;
    const next = pin + k;
    setPin(next);
    if (next.length === 4) {
      setBusy(true);
      fetch("/api/auth/verify-pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, pin: next }) })
        .then(r => r.json())
        .then(json => {
          if (json.ok) { onLogin(json.user); }
          else { setShake(true); setTimeout(() => { setPin(""); setError(t("wrongPin")); setShake(false); setBusy(false); }, 600); }
        })
        .catch(() => { setPin(""); setError("Network error"); setBusy(false); });
    }
  };

  const keys = ["1","2","3","4","5","6","7","8","9","","0","del"];
  const dir = lang === "ar" ? "rtl" : "ltr";

  const wrap = (children) => React.createElement("div", {
    dir,
    style: { display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", paddingTop:"calc(24px + env(safe-area-inset-top))", paddingBottom:24, paddingLeft:24, paddingRight:24, background:"#f8fafc", position:"relative" }
  },
    React.createElement("button", { onClick: toggleLang, style: { position:"absolute", top:16, right:16, padding:"6px 12px", background:"#fff", border:"1px solid #e2e8f0", borderRadius:8, color:"#94a3b8", fontSize:12, fontWeight:700 } }, t("langToggle")),
    React.createElement("div", { style: { fontSize:52, marginBottom:8 } }, "🏢"),
    React.createElement("h1", { style: { fontSize:26, fontWeight:800, color:"#1e293b", marginBottom:4 } }, "OfficeCare"),
    ...children
  );

  if (step === "email") return wrap([
    React.createElement("p", { key:"sub", style:{ color:"#64748b", fontSize:14, marginBottom:32 } }, t("enterEmail")),
    React.createElement("input", {
      key:"inp", type:"email", value:email, placeholder:t("emailPlaceholder"),
      onChange: e => { setEmail(e.target.value); setError(""); },
      onKeyDown: e => e.key === "Enter" && sendOtp(),
      style:{ width:"100%", maxWidth:300, padding:"14px 16px", borderRadius:12, border:"1.5px solid #e2e8f0", fontSize:16, marginBottom:12, outline:"none", textAlign:"center" }
    }),
    error && React.createElement("p", { key:"err", className:"fade-in", style:{ color:"#dc2626", fontSize:13, marginBottom:12, fontWeight:600 } }, error),
    React.createElement("button", {
      key:"btn", onClick:sendOtp, disabled:busy || !email.trim(),
      style:{ padding:"14px 32px", borderRadius:12, background:"#d90b2c", color:"#fff", fontWeight:700, fontSize:15, opacity: busy||!email.trim() ? 0.6 : 1, display:"flex", alignItems:"center", gap:8 }
    }, busy ? React.createElement(Spinner, { size:16 }) : null, busy ? t("sending") : t("sendCode")),
  ]);

  if (step === "otp") return wrap([
    React.createElement("p", { key:"sub", style:{ color:"#64748b", fontSize:14, marginBottom:8 } }, `${t("enterCode")} ${email}`),
    React.createElement("p", { key:"name", style:{ color:"#1e293b", fontSize:16, fontWeight:700, marginBottom:24 } }, `👋 ${name}`),
    React.createElement("input", {
      key:"inp", type:"text", inputMode:"numeric", maxLength:6, value:otp, placeholder:"000000",
      onChange: e => { setOtp(e.target.value.replace(/\D/g,"")); setError(""); },
      onKeyDown: e => e.key === "Enter" && verifyOtp(),
      style:{ width:"100%", maxWidth:220, padding:"18px 16px", borderRadius:12, border:"1.5px solid #e2e8f0", fontSize:32, fontWeight:900, letterSpacing:10, marginBottom:12, outline:"none", textAlign:"center" }
    }),
    error && React.createElement("p", { key:"err", className:"fade-in", style:{ color:"#dc2626", fontSize:13, marginBottom:12, fontWeight:600 } }, error),
    React.createElement("button", {
      key:"btn", onClick:verifyOtp, disabled:busy || otp.length !== 6,
      style:{ padding:"14px 32px", borderRadius:12, background:"#d90b2c", color:"#fff", fontWeight:700, fontSize:15, opacity: busy||otp.length!==6 ? 0.6 : 1, display:"flex", alignItems:"center", gap:8, marginBottom:16 }
    }, busy ? React.createElement(Spinner, { size:16 }) : null, busy ? t("verifying") : t("verifyCode")),
    React.createElement("button", {
      key:"resend", onClick:()=>{ setStep("email"); setOtp(""); setError(""); },
      style:{ background:"none", color:"#94a3b8", fontSize:13, fontWeight:600, padding:"4px 8px" }
    }, t("resendCode")),
  ]);

  // PIN step
  return wrap([
    React.createElement("p", { key:"sub", style:{ color:"#64748b", fontSize:14, marginBottom:32 } }, t("enterPin")),
    React.createElement("div", {
      key:"dots",
      style:{ display:"flex", gap:16, marginBottom:32, animation: shake ? "shake 0.4s ease" : "none" }
    },
      [0,1,2,3].map(i => React.createElement("div", {
        key:i,
        style:{ width:16, height:16, borderRadius:"50%", background: i < pin.length ? "#d90b2c" : "#fff", border:"2px solid", borderColor: i < pin.length ? "#d90b2c" : "#e2e8f0", transition:"all 0.1s" }
      }))
    ),
    error && React.createElement("p", { key:"err", className:"fade-in", style:{ color:"#dc2626", fontSize:13, marginBottom:16, fontWeight:600 } }, error),
    React.createElement("div", { key:"pad", style:{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12, width:240 } },
      keys.map((k,i) => React.createElement("button", {
        key:i, onClick:()=> k!=="" && handlePinKey(k), disabled: k==="" || busy,
        style:{ height:64, borderRadius:14, background: k==="" ? "transparent" : "#fff", color: k==="del" ? "#94a3b8" : "#1e293b", fontSize: k==="del" ? 18 : 24, fontWeight:700, border: k==="" ? "none" : "1px solid #e2e8f0", cursor: k==="" ? "default" : "pointer" }
      }, k==="del" ? "⌫" : k))
    ),
    React.createElement("style", { key:"anim" }, `@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}`),
  ]);
}

// ═══════════════════════════════════════════════
// ADMIN PAGE
// ═══════════════════════════════════════════════
// AdminPage is reused for both admin and manager roles.
// isAdmin=true shows extra tabs (Users, NotifPrefs). isAdmin=false = manager view.
function AdminPage({ data, user, setData, toast, onLogout, t, lang, toggleLang, scrollRef, isAdmin = true }) {
  // User management state
  const [serverUsers, setServerUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userForm, setUserForm] = useState(null);
  const [userBusy, setUserBusy] = useState(false);
  const [userMsg, setUserMsg] = useState("");

  const ROLES = ["office_boy", "manager", "admin"];
  const NOTIF_TYPES = ["task_due", "task_completed", "task_approved", "supply_request", "geofence_exit"];

  const loadServerUsers = () => {
    setLoadingUsers(true);
    fetch("/api/users").then(r => r.json()).then(j => { setServerUsers(j.users || []); setLoadingUsers(false); }).catch(() => setLoadingUsers(false));
  };

  // Notification prefs stored in app data (server-backed)
  const notifPrefs = data.notifPrefs || {};

  const toggleNotifPref = (userId, type) => {
    setData(d => {
      const current = (d.notifPrefs || {})[userId] || {};
      const updated = { ...d, notifPrefs: { ...(d.notifPrefs || {}), [userId]: { ...current, [type]: !current[type] } } };
      saveData(updated);
      return updated;
    });
  };

  const openAdd = () => { loadServerUsers(); setUserForm({ name: "", email: "", phone: "", role: "office_boy", pin: "" }); };
  const openEdit = (u) => setUserForm({ ...u });
  const closeForm = () => { setUserForm(null); setUserMsg(""); };

  const saveUserForm = async () => {
    if (!userForm.name || !userForm.email || !userForm.pin) return;
    setUserBusy(true);
    const isEdit = !!userForm.id;
    const url = isEdit ? `/api/users/${userForm.id}` : "/api/users";
    const method = isEdit ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(userForm) });
    const json = await res.json();
    setUserBusy(false);
    if (!res.ok) { setUserMsg(json.error || "Error"); return; }
    setUserMsg(t(isEdit ? "userUpdated" : "userCreated"));
    loadServerUsers();
    setTimeout(closeForm, 1500);
  };

  const deactivateUser = async (id) => {
    if (!confirm(t("deleteUser") + "?")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    toast(t("userDeleted"), "ok");
    loadServerUsers();
  };

  // Render ManagerPage with all required props
  // isAdmin controls whether Users + NotifPrefs tabs are shown
  const displayName = isAdmin ? user.name + " (Admin)" : user.name;
  return React.createElement(ManagerPage, {
    data, user: { ...user, name: displayName }, setData, toast, onLogout, t, lang, toggleLang,
    isAdmin,
    serverUsers, loadingUsers, loadServerUsers,
    userForm, setUserForm, userBusy, saveUserForm, deactivateUser,
    openAdd, openEdit, closeForm, userMsg,
    notifPrefs, toggleNotifPref, ROLES, NOTIF_TYPES, scrollRef,
  });
}

// ═══════════════════════════════════════════════
// OFFICE BOY — TASK CARD
// ═══════════════════════════════════════════════
function OfficeBoyTaskCard({ task, room, confirmation, onStart, onComplete, t }) {
  const [showComplete, setShowComplete] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState({});
  const checklist = room?.checklist || [];

  const status = confirmation
    ? (confirmation.status === "pending_review" ? "confirmed" : confirmation.status)
    : task.status;

  const canStart = !confirmation && task.status === "pending";
  const canComplete = !confirmation && task.status === "in_progress";

  const handleComplete = async () => {
    setLoading(true);
    await onComplete(task.id, notes);
    setLoading(false);
    setShowComplete(false);
  };

  return React.createElement("div", {
    className: "fade-in",
    style: {
      background: "#ffffff", borderRadius: 14, padding: 16, marginBottom: 12,
      border: "1px solid #e2e8f0",
    }
  },
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
      React.createElement("div", {},
        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
          React.createElement("span", { style: { fontSize: 20 } }, TASK_TYPE_ICONS[task.task_type] || "🧹"),
          React.createElement("span", { style: { fontWeight: 700, fontSize: 15, color: "#1e293b" } }, room?.name || "Room"),
        ),
        React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 3 } },
          t(task.task_type), " · ", task.is_on_demand ? t("onDemandLabel") : fmtTime(task.scheduled_for)
        )
      ),
      React.createElement(StatusBadge, { status, t })
    ),

    task.notes && React.createElement("p", { style: { fontSize: 12, color: "#94a3b8", marginBottom: 8 } }, task.notes),

    checklist.length > 0 && React.createElement("div", { style: { background: "#f8fafc", borderRadius: 10, padding: "10px 12px", marginBottom: 10 } },
      React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 8 } }, "CHECKLIST"),
      checklist.map(item =>
        React.createElement("label", { key: item.id, style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 8, cursor: "pointer" } },
          React.createElement("input", {
            type: "checkbox", checked: !!checked[item.id],
            onChange: () => setChecked(prev => ({ ...prev, [item.id]: !prev[item.id] })),
            style: { width: 18, height: 18, accentColor: "#d90b2c", flexShrink: 0 }
          }),
          React.createElement("span", { style: { fontSize: 13, color: checked[item.id] ? "#94a3b8" : "#1e293b", textDecoration: checked[item.id] ? "line-through" : "none", transition: "all 0.15s" } }, item.text)
        )
      )
    ),

    confirmation?.status === "rejected" && React.createElement("div", {
      style: { background: "#fef2f2", borderRadius: 8, padding: "8px 12px", marginBottom: 8, fontSize: 12, color: "#dc2626" }
    }, t("rejectedPrefix"), " ", confirmation.reject_reason || t("seeManager")),

    canStart && React.createElement("button", {
      onClick: () => onStart(task.id),
      style: { width: "100%", padding: "10px", background: "#d90b2c", color: "#fff", borderRadius: 10, fontWeight: 700, fontSize: 14, marginTop: 4 }
    }, t("startTask")),

    canComplete && !showComplete && React.createElement("button", {
      onClick: () => setShowComplete(true),
      style: { width: "100%", padding: "10px", background: "#059669", color: "#fff", borderRadius: 10, fontWeight: 700, fontSize: 14, marginTop: 4 }
    }, t("markComplete")),

    showComplete && React.createElement("div", { style: { marginTop: 8 } },
      React.createElement("textarea", {
        value: notes,
        onChange: e => setNotes(e.target.value),
        placeholder: t("optionalNotes"),
        rows: 2,
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 13, resize: "none", marginBottom: 8 }
      }),
      React.createElement("div", { style: { display: "flex", gap: 8 } },
        React.createElement("button", {
          onClick: () => setShowComplete(false),
          style: { flex: 1, padding: 10, background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, color: "#94a3b8", fontWeight: 600 }
        }, t("cancel")),
        React.createElement("button", {
          onClick: handleComplete,
          disabled: loading,
          style: { flex: 2, padding: 10, background: "#059669", color: "#fff", borderRadius: 10, fontWeight: 700 }
        }, loading ? t("saving") : t("submitConfirmation"))
      )
    )
  );
}

// ═══════════════════════════════════════════════
// OFFICE BOY PAGE
// ═══════════════════════════════════════════════
const SUPPLY_ITEMS_EN = [
  "Toilet Paper", "Hand Soap", "Dishwashing Liquid", "Trash Bags", "Paper Towels",
  "Floor Cleaner", "Cleaning Spray", "Disinfectant", "Hand Sanitizer",
  "Broom", "Mop", "Gloves", "Sponge", "Bleach", "Air Freshener",
];
const SUPPLY_ITEMS_AR = [
  "ورق تواليت", "صابون يدين", "سائل جلي", "أكياس قمامة", "مناديل ورقية",
  "منظف أرضيات", "بخاخ تنظيف", "مطهر", "معقم يدين",
  "مكنسة", "ممسحة", "قفازات", "إسفنجة", "كلور", "معطر جو",
];
const SUPPLY_UNITS_EN = ["Pack", "Roll", "Piece", "Box", "Kilo", "Liter", "Bottle", "Bag"];
const SUPPLY_UNITS_AR = ["علبة", "لفة", "قطعة", "كرتونة", "كيلو", "لتر", "زجاجة", "كيس"];

const SUPPLY_STATUS_STYLE = {
  pending:  { bg: "#fef3c7", text: "#b45309" },
  approved: { bg: "#d1fae5", text: "#065f46" },
  rejected: { bg: "#fee2e2", text: "#991b1b" },
};

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}

function sendPush(endpoint, title, body, tag) {
  fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body, tag }) }).catch(() => {});
}

function PushNotifButton({ user, toast }) {
  const [notifStatus, setNotifStatus] = useState(Notification?.permission || "default");
  const [locStatus, setLocStatus]     = useState("unknown");
  const [busy, setBusy] = useState(false);

  // Check current location permission state on mount
  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: "geolocation" }).then(r => {
        setLocStatus(r.state); // "granted" | "denied" | "prompt"
        r.onchange = () => setLocStatus(r.state);
      }).catch(() => {});
    }
  }, []);

  const register = async () => {
    setBusy(true);
    try {
      // ── 1. Request location permission ──────────────────────────
      if (navigator.geolocation) {
        await new Promise(resolve => {
          navigator.geolocation.getCurrentPosition(
            pos => { setLocStatus("granted"); resolve(); },
            ()  => { setLocStatus("denied");  resolve(); }, // don't block on denial
            { timeout: 8000, maximumAge: 60000 }
          );
        });
      }

      // ── 2. Request push notification permission + subscribe ──────
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        toast("Push notifications not supported on this browser", "warn"); setBusy(false); return;
      }
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
      if (perm !== "granted") { toast("Notifications blocked — enable in browser settings", "warn"); setBusy(false); return; }
      const reg = await navigator.serviceWorker.ready;
      const res = await fetch("/api/vapid-public-key");
      const { key } = await res.json();
      let sub = await reg.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) });
      await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: sub, role: user.role }) });
      toast("✅ Notifications & location enabled!", "ok");
    } catch (e) { toast("Failed: " + e.message, "warn"); }
    setBusy(false);
  };

  const notifOk = notifStatus === "granted";
  const locOk   = locStatus   === "granted";
  const bothOk  = notifOk && locOk;
  const anyDenied = notifStatus === "denied";

  const borderColor = bothOk ? "#059669" : anyDenied ? "#dc2626" : "#d90b2c";
  const btnBg       = bothOk ? "#059669" : anyDenied ? "#f1f5f9" : "#d90b2c";
  const btnColor    = anyDenied ? "#94a3b8" : "#fff";
  const btnLabel    = busy ? "Setting up…"
    : bothOk    ? "🔔📍 Notifications & Location ON — tap to re-register"
    : anyDenied ? "🚫 Blocked — enable in device Settings"
    : "🔔 Enable Notifications & Location";

  return React.createElement("div", { style: { marginBottom: 16, background: "#fff", borderRadius: 12, padding: 14, border: `1px solid ${borderColor}20` } },
    React.createElement("button", {
      onClick: register, disabled: busy || anyDenied,
      style: { width: "100%", padding: "12px 0", borderRadius: 10, background: btnBg, color: btnColor, fontWeight: 700, fontSize: 13, opacity: busy ? 0.7 : 1 }
    }, btnLabel),
    React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
      React.createElement("div", { style: { flex: 1, fontSize: 12, textAlign: "center", padding: "6px 0", borderRadius: 8, background: notifOk ? "#d1fae5" : "#fef3c7", color: notifOk ? "#065f46" : "#b45309", fontWeight: 600 } },
        notifOk ? "🔔 Notifications ON" : "🔔 Notifications OFF"),
      React.createElement("div", { style: { flex: 1, fontSize: 12, textAlign: "center", padding: "6px 0", borderRadius: 8, background: locOk ? "#d1fae5" : "#fef3c7", color: locOk ? "#065f46" : "#b45309", fontWeight: 600 } },
        locOk ? "📍 Location ON" : "📍 Location OFF")
    )
  );
}

function SuppliesTab({ data, user, setData, toast, t, lang }) {
  const isAr = lang === "ar";
  const ITEMS = isAr ? SUPPLY_ITEMS_AR : SUPPLY_ITEMS_EN;
  const UNITS = isAr ? SUPPLY_UNITS_AR : SUPPLY_UNITS_EN;

  // Cart: list of {item, qty, unit} to be sent in one request
  const [cart, setCart] = useState([]);
  const [item, setItem] = useState(ITEMS[0]);
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState(UNITS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Keep item/unit in sync when language changes
  useEffect(() => { setItem(ITEMS[0]); setUnit(UNITS[0]); }, [lang]);

  const myRequests = (data.supplyRequests || [])
    .filter(r => r.requested_by === user.id)
    .sort((a, b) => b.requested_at.localeCompare(a.requested_at));

  const addToCart = () => {
    if (!qty || isNaN(Number(qty)) || Number(qty) <= 0) { toast(isAr ? "أدخل كمية صحيحة" : "Enter a valid quantity", "warn"); return; }
    setCart(c => [...c, { item, qty: Number(qty), unit }]);
    setQty("1");
  };

  const removeFromCart = (idx) => setCart(c => c.filter((_, i) => i !== idx));

  const handleSubmit = () => {
    if (cart.length === 0) { toast(isAr ? "أضف صنفاً واحداً على الأقل" : "Add at least one item", "warn"); return; }
    setSubmitting(true);
    const itemSummary = cart.map(c => `${c.qty} ${c.unit} ${c.item}`).join(", ");
    const req = { id: uid(), items: cart, notes, requested_by: user.id, requested_at: now(), status: "pending" };
    const notif = { id: uid(), user_id: "__managers__", type: "supply_request", message: t("notifSupplyRequest", user.name, itemSummary), created_at: now(), read: false };
    setData(d => {
      const updated = { ...d, supplyRequests: [...(d.supplyRequests || []), req], notifications: [...d.notifications, notif] };
      saveData(updated);
      return updated;
    });
    sendPush("/api/notify-manager", "🧴 Supply Request", `${user.name}: ${itemSummary}`, "supply");
    sendPush("/api/notify-admin",   "🧴 Supply Request", `${user.name}: ${itemSummary}`, "supply");
    toast(t("supplyRequestSent"), "ok");
    setCart([]); setNotes(""); setSubmitting(false);
  };

  const inputStyle = { width: "100%", padding: "10px 12px", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, color: "#1e293b", fontSize: 14 };
  const labelStyle = { fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 4, display: "block" };

  return React.createElement("div", {},
    // ── Request form ───────────────────────────────────────────────
    React.createElement("div", { style: { background: "#ffffff", borderRadius: 14, padding: 16, marginBottom: 16, border: "1px solid #e2e8f0" } },
      React.createElement("h3", { style: { fontWeight: 800, fontSize: 15, color: "#1e293b", marginBottom: 14 } }, "🧴 " + t("requestSupply")),

      // Item selector row
      React.createElement("label", { style: labelStyle }, t("supplyItem")),
      React.createElement("select", { value: item, onChange: e => setItem(e.target.value), style: { ...inputStyle, marginBottom: 10 } },
        ITEMS.map((i, idx) => React.createElement("option", { key: idx, value: i }, i))
      ),
      React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 10 } },
        React.createElement("div", { style: { flex: 1 } },
          React.createElement("label", { style: labelStyle }, t("supplyQty")),
          React.createElement("input", { type: "number", min: "1", value: qty, onChange: e => setQty(e.target.value), style: inputStyle })
        ),
        React.createElement("div", { style: { flex: 1 } },
          React.createElement("label", { style: labelStyle }, t("supplyUnit")),
          React.createElement("select", { value: unit, onChange: e => setUnit(e.target.value), style: inputStyle },
            UNITS.map((u, idx) => React.createElement("option", { key: idx, value: u }, u))
          )
        )
      ),
      React.createElement("button", {
        onClick: addToCart,
        style: { width: "100%", padding: "10px 0", background: "#1e293b", color: "#fff", borderRadius: 10, fontWeight: 700, fontSize: 13, marginBottom: 12 }
      }, isAr ? "➕ أضف إلى الطلب" : "➕ Add to Request"),

      // Cart items
      cart.length > 0 && React.createElement("div", { style: { background: "#f8fafc", borderRadius: 10, padding: 10, marginBottom: 12 } },
        React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8 } }, isAr ? "الأصناف المضافة:" : "Items in request:"),
        cart.map((c, idx) => React.createElement("div", {
          key: idx,
          style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: idx < cart.length - 1 ? "1px solid #e2e8f0" : "none" }
        },
          React.createElement("span", { style: { fontSize: 13, color: "#1e293b", fontWeight: 600 } }, `${c.qty} ${c.unit} — ${c.item}`),
          React.createElement("button", {
            onClick: () => removeFromCart(idx),
            style: { background: "none", color: "#dc2626", fontSize: 16, padding: "0 4px", fontWeight: 700 }
          }, "✕")
        ))
      ),

      // Notes
      React.createElement("label", { style: labelStyle }, t("supplyNotes")),
      React.createElement("textarea", { value: notes, onChange: e => setNotes(e.target.value), rows: 2, style: { ...inputStyle, resize: "none", marginBottom: 12 }, placeholder: t("supplyNotes") }),

      React.createElement("button", {
        onClick: handleSubmit, disabled: submitting || cart.length === 0,
        style: { width: "100%", padding: 12, background: cart.length === 0 ? "#94a3b8" : "#d90b2c", color: "#fff", borderRadius: 10, fontWeight: 700, fontSize: 14 }
      }, t("submitRequest") + (cart.length > 0 ? ` (${cart.length})` : ""))
    ),

    // ── My requests list ───────────────────────────────────────────
    React.createElement("h3", { style: { fontWeight: 800, fontSize: 14, color: "#64748b", marginBottom: 10 } }, t("myRequests")),
    myRequests.length === 0
      ? React.createElement("div", { style: { textAlign: "center", paddingTop: 32, color: "#94a3b8" } },
          React.createElement("div", { style: { fontSize: 40 } }, "🧴"),
          React.createElement("p", { style: { marginTop: 8, fontWeight: 600 } }, t("noSupplyRequests"))
        )
      : myRequests.map(r => {
          const st = SUPPLY_STATUS_STYLE[r.status] || SUPPLY_STATUS_STYLE.pending;
          // Support both old (single item) and new (multi-item) format
          const itemLines = r.items ? r.items.map(i => `${i.qty} ${i.unit} — ${i.item}`) : [`${r.qty} ${r.unit} — ${r.item}`];
          return React.createElement("div", { key: r.id, style: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 16px", marginBottom: 8 } },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" } },
              React.createElement("div", { style: { flex: 1 } },
                itemLines.map((line, i) => React.createElement("div", { key: i, style: { fontWeight: 700, fontSize: 13, color: "#1e293b" } }, line)),
                r.notes && React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 4 } }, r.notes)
              ),
              React.createElement("span", { style: { background: st.bg, color: st.text, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, flexShrink: 0, marginLeft: 8 } },
                t("supply" + r.status.charAt(0).toUpperCase() + r.status.slice(1))
              )
            ),
            React.createElement("div", { style: { fontSize: 11, color: "#94a3b8", marginTop: 6 } }, relativeTime(r.requested_at))
          );
        })
  );
}

function OfficeBoyPage({ data, user, setData, toast, onLogout, t, lang, toggleLang, scrollRef }) {
  const [tab, setTab] = useState(() => sessionStorage.getItem("ob_tab") || "today");
  const changeTab = (id) => { setTab(id); sessionStorage.setItem("ob_tab", id); };
  // Tick every minute so newly-due tasks appear automatically
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(n => n + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const rooms = data.rooms || [];
  const tasks = data.tasks || [];
  const confirmations = data.confirmations || [];
  const notifs = (data.notifications || []).filter(n => n.user_id === user.id).slice(0, 20);
  const unread = notifs.filter(n => !n.read).length;

  const today = todayStr();
  const cairoNow = cairoNowStr(); // "YYYY-MM-DDTHH:MM" Cairo local — same format as scheduled_for
  const todayTasks = tasks
    .filter(t =>
      t.assigned_to === user.id &&
      !t.is_on_demand &&
      (t.scheduled_for || "").startsWith(today) &&
      (t.scheduled_for || "").slice(0, 16) <= cairoNow // only show tasks whose time has arrived
    )
    .sort((a, b) => (a.scheduled_for || "") < (b.scheduled_for || "") ? -1 : 1);

  const onDemandTasks = tasks
    .filter(t => t.assigned_to === user.id && t.is_on_demand && t.status !== "approved");

  const historyTasks = tasks
    .filter(t => t.assigned_to === user.id && (
      // Past scheduled tasks
      !((t.scheduled_for || "").startsWith(today)) ||
      // On-demand tasks from today that are done (approved/rejected)
      (t.is_on_demand && ["approved", "rejected"].includes(t.status))
    ))
    .sort((a, b) => (b.scheduled_for || "").localeCompare(a.scheduled_for || ""))
    .slice(0, 50);

  const getConf = (taskId) => confirmations.find(c => c.task_id === taskId);

  const handleStart = async (taskId) => {
    const { warn } = await checkAtOffice();
    if (warn) toast(warn, "warn", 4000);
    setData(d => {
      const updated = { ...d, tasks: d.tasks.map(tk => tk.id === taskId ? { ...tk, status: "in_progress" } : tk) };
      saveData(updated);
      return updated;
    });
    toast(t("taskStarted"), "ok");
  };

  const handleComplete = async (taskId, notes) => {
    const { warn } = await checkAtOffice();
    if (warn) toast(warn, "warn", 4000);
    const conf = {
      id: uid(), task_id: taskId, office_boy_id: user.id,
      confirmed_at: now(), notes, status: "pending_review"
    };
    const task = tasks.find(tk => tk.id === taskId);
    const room = rooms.find(r => r.id === task?.room_id);
    const notif = {
      id: uid(), user_id: "__managers__", type: "confirmation_submitted",
      message: t("notifCompleted", user.name, room?.name || "task"),
      created_at: now(), read: false
    };
    setData(d => {
      const updated = {
        ...d,
        tasks: d.tasks.map(tk => tk.id === taskId ? { ...tk, status: "confirmed" } : tk),
        confirmations: [...d.confirmations, conf],
        notifications: [...d.notifications, notif],
      };
      saveData(updated);
      return updated;
    });
    sendPush("/api/notify-manager", "📋 Task Done — Review Required", `${user.name} completed ${room?.name || "a task"} — tap to approve or reject`, "review");
    sendPush("/api/notify-admin", "📋 Task Done — Review Required", `${user.name} completed ${room?.name || "a task"} — tap to approve or reject`, "review");
    toast(t("confirmationSent"), "ok");
  };

  const markNotifsRead = () => {
    setData(d => {
      const updated = {
        ...d,
        notifications: d.notifications.map(n =>
          n.user_id === user.id ? { ...n, read: true } : n
        )
      };
      saveData(updated);
      return updated;
    });
  };

  const tabs = [
    { id: "today", label: t("today"), icon: "📋" },
    { id: "ondemand", label: t("onDemand"), icon: "⚡" },
    { id: "history", label: t("history"), icon: "📅" },
    { id: "supplies", label: t("supplies"), icon: "🧴" },
    { id: "notifs", label: unread > 0 ? `${t("alerts")} ${unread}` : t("alerts"), icon: "🔔" },
    { id: "mystats", label: t("obDashboard"), icon: "📊" },
  ];

  const showTasks = tab === "today" ? todayTasks : tab === "ondemand" ? onDemandTasks : historyTasks;
  const isTaskTab = tab === "today" || tab === "ondemand" || tab === "history";

  return React.createElement("div", { dir: lang === "ar" ? "rtl" : "ltr", style: { height: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" } },
    // Header
    React.createElement("div", { style: { paddingTop: "calc(12px + env(safe-area-inset-top))", paddingBottom: "12px", paddingLeft: "20px", paddingRight: "20px", background: "#ffffff", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" } },
      React.createElement("div", {},
        React.createElement("div", { style: { fontWeight: 800, fontSize: 18, color: "#1e293b" } }, "🏢 OfficeCare"),
        React.createElement("div", { style: { fontSize: 12, color: "#d90b2c", fontWeight: 600 } }, user.name)
      ),
      React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
        React.createElement("button", {
          onClick: toggleLang,
          style: { padding: "6px 12px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#64748b", fontSize: 11, fontWeight: 700 }
        }, t("langToggle")),
        React.createElement("button", {
          onClick: onLogout,
          style: { padding: "6px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#94a3b8", fontSize: 12, fontWeight: 600 }
        }, t("logout"))
      )
    ),

    // Tab bar
    React.createElement("div", { style: { display: "flex", background: "#ffffff", borderBottom: "1px solid #e2e8f0", overflowX: "auto" } },
      tabs.map(tb =>
        React.createElement("button", {
          key: tb.id,
          onClick: () => { changeTab(tb.id); if (tb.id === "notifs") markNotifsRead(); },
          style: {
            flex: "0 0 auto", padding: "10px 16px", fontSize: 12, fontWeight: 700,
            color: tab === tb.id ? "#d90b2c" : "#64748b",
            borderBottom: tab === tb.id ? "2px solid #d90b2c" : "2px solid transparent",
            background: "none", whiteSpace: "nowrap"
          }
        }, tb.icon + " " + tb.label)
      )
    ),

    // Content
    React.createElement("div", { ref: scrollRef, style: { flex: 1, overflowY: "auto", padding: 16 } },

      // Supplies tab
      tab === "supplies" && React.createElement(SuppliesTab, { data, user, setData, toast, t, lang }),

      // Today / On-demand / History tabs
      isTaskTab && React.createElement(React.Fragment, null,
        // Next task banner — only on Today tab when current tasks are empty or all done
        tab === "today" && (() => {
          const allToday = tasks.filter(tk => tk.assigned_to === user.id && !tk.is_on_demand && (tk.scheduled_for || "").startsWith(today));
          const nextTask = allToday
            .filter(tk => (tk.scheduled_for || "").slice(0, 16) > cairoNow && tk.status === "pending")
            .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))[0];
          if (!nextTask) return null;
          const nextRoom = rooms.find(r => r.id === nextTask.room_id);
          const nextTime = nextTask.scheduled_for.slice(11, 16);
          return React.createElement("div", {
            style: { background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 12, padding: "12px 16px", marginBottom: 14, display: "flex", alignItems: "center", gap: 12 }
          },
            React.createElement("div", { style: { fontSize: 28 } }, "⏳"),
            React.createElement("div", {},
              React.createElement("div", { style: { fontWeight: 700, fontSize: 13, color: "#1e40af" } }, `Next: ${TASK_TYPE_ICONS[nextTask.task_type]} ${nextRoom?.name || ""}`),
              React.createElement("div", { style: { fontSize: 12, color: "#3b82f6", marginTop: 2 } }, `Due at ${nextTime}`)
            )
          );
        })(),

        showTasks.length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 60, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "✅"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, t("noTasksTitle")),
              React.createElement("p", { style: { fontSize: 13, marginTop: 4 } }, tab === "today" ? t("allCaughtUp") : t("nothingToShow"))
            )
          : showTasks.map(task =>
              React.createElement(OfficeBoyTaskCard, {
                key: task.id, task,
                room: rooms.find(r => r.id === task.room_id),
                confirmation: getConf(task.id),
                onStart: handleStart,
                onComplete: handleComplete,
                t,
              })
            )
      ),

      // Notifications tab
      tab === "notifs" && React.createElement("div", {},
        React.createElement(PushNotifButton, { user, toast }),
        notifs.length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 40, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "🔔"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, t("noNotifs"))
            )
          : notifs.map(n =>
              React.createElement("div", {
                key: n.id, className: "fade-in",
                style: { background: n.read ? "#ffffff" : "#fff1f2", border: `1px solid ${n.read ? "#e2e8f0" : "#d90b2c"}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8 }
              },
                React.createElement("p", { style: { fontSize: 14, color: "#1e293b", fontWeight: n.read ? 400 : 600 } }, n.message),
                React.createElement("p", { style: { fontSize: 11, color: "#64748b", marginTop: 4 } }, relativeTime(n.created_at))
              )
            )
      ),

      // My Stats / Dashboard tab
      tab === "mystats" && (() => {
        const allMyToday = tasks.filter(tk =>
          tk.assigned_to === user.id &&
          !tk.is_on_demand &&
          (tk.scheduled_for || "").startsWith(today)
        );
        // Only tasks whose time has passed (appeared to office boy)
        const appearedToday = allMyToday.filter(tk => (tk.scheduled_for || "").slice(0, 16) <= cairoNow);
        const doneCount     = appearedToday.filter(tk => ["confirmed","approved"].includes(tk.status)).length;
        const missedCount   = appearedToday.filter(tk => tk.status === "not_done").length;
        const remainCount   = allMyToday.filter(tk => (tk.scheduled_for || "").slice(0, 16) > cairoNow).length;
        const totalJudged   = doneCount + missedCount;
        const scorePct      = totalJudged > 0 ? Math.round((doneCount / totalJudged) * 100) : null;
        const scoreLabel    = scorePct === null ? t("scoreNA") : scorePct >= 90 ? t("scoreExcellent") : scorePct >= 70 ? t("scoreGood") : t("scoreNeeds");
        const scoreColor    = scorePct === null ? "#94a3b8" : scorePct >= 90 ? "#16a34a" : scorePct >= 70 ? "#d97706" : "#dc2626";

        const statCard = (icon, label, value, color) =>
          React.createElement("div", {
            style: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "20px 16px", textAlign: "center", flex: "1 1 calc(50% - 8px)", minWidth: 120 }
          },
            React.createElement("div", { style: { fontSize: 30 } }, icon),
            React.createElement("div", { style: { fontSize: 28, fontWeight: 900, color, marginTop: 6 } }, value),
            React.createElement("div", { style: { fontSize: 12, color: "#64748b", fontWeight: 600, marginTop: 4 } }, label)
          );

        return React.createElement("div", { className: "fade-in" },
          // Score ring / banner
          React.createElement("div", {
            style: { background: "#ffffff", border: `2px solid ${scoreColor}`, borderRadius: 20, padding: "24px 20px", textAlign: "center", marginBottom: 16 }
          },
            React.createElement("div", { style: { fontSize: 48, fontWeight: 900, color: scoreColor } }, scorePct !== null ? scorePct + "%" : "—"),
            React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: scoreColor, marginTop: 4 } }, t("tasksScore")),
            React.createElement("div", { style: { fontSize: 13, color: "#64748b", marginTop: 6 } }, scoreLabel)
          ),

          // Stat cards grid
          React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 } },
            statCard("📋", t("tasksToday"), allMyToday.length, "#1e293b"),
            statCard("✅", t("tasksDone"), doneCount, "#16a34a"),
            statCard("⛔", t("tasksMissed"), missedCount, "#dc2626"),
            statCard("⏳", t("tasksRemaining"), remainCount, "#2563eb")
          ),

          // Upcoming tasks list
          remainCount > 0 && React.createElement("div", {
            style: { background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 16, padding: 16 }
          },
            React.createElement("div", { style: { fontWeight: 700, fontSize: 13, color: "#1e40af", marginBottom: 10 } }, "⏳ " + t("tasksRemaining")),
            allMyToday
              .filter(tk => (tk.scheduled_for || "").slice(0, 16) > cairoNow)
              .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))
              .map(tk => {
                const room = rooms.find(r => r.id === tk.room_id);
                return React.createElement("div", {
                  key: tk.id,
                  style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 8, marginBottom: 8, borderBottom: "1px solid #dbeafe" }
                },
                  React.createElement("span", { style: { fontSize: 13, color: "#1e293b" } }, `${TASK_TYPE_ICONS[tk.task_type]} ${room?.name || tk.room_id}`),
                  React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: "#3b82f6" } }, tk.scheduled_for.slice(11, 16))
                );
              })
          )
        );
      })()
    )
  );
}

// ═══════════════════════════════════════════════
// MANAGER — APPROVAL CARD
// ═══════════════════════════════════════════════
function ApprovalCard({ confirmation, task, room, officeBoy, onApprove, onReject, t }) {
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  return React.createElement("div", {
    className: "fade-in",
    style: { background: "#ffffff", borderRadius: 14, padding: 16, marginBottom: 12, border: "1px solid #e2e8f0" }
  },
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
      React.createElement("div", {},
        React.createElement("div", { style: { fontWeight: 700, fontSize: 15, color: "#1e293b" } },
          ROOM_TYPE_ICONS[room?.type], " ", room?.name || "Room"
        ),
        React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 2 } },
          officeBoy?.name, " · ", t("confirmed"), " ", relativeTime(confirmation.confirmed_at)
        )
      ),
      React.createElement("span", { style: { fontSize: 20 } }, TASK_TYPE_ICONS[task?.task_type])
    ),

    confirmation.notes && React.createElement("p", { style: { fontSize: 13, color: "#94a3b8", background: "#f8fafc", borderRadius: 8, padding: "8px 10px", marginBottom: 10 } },
      t("notesLabel"), " ", confirmation.notes
    ),

    !showReject && React.createElement("div", { style: { display: "flex", gap: 8 } },
      React.createElement("button", {
        onClick: () => setShowReject(true),
        style: { flex: 1, padding: 10, background: "#fef2f2", color: "#dc2626", borderRadius: 10, fontWeight: 700, fontSize: 13 }
      }, t("reject")),
      React.createElement("button", {
        onClick: () => onApprove(confirmation.id),
        style: { flex: 2, padding: 10, background: "#059669", color: "#fff", borderRadius: 10, fontWeight: 700, fontSize: 13 }
      }, t("approve"))
    ),

    showReject && React.createElement("div", {},
      React.createElement("textarea", {
        value: reason, onChange: e => setReason(e.target.value),
        placeholder: t("rejectionReason"),
        rows: 2,
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 13, resize: "none", marginBottom: 8 }
      }),
      React.createElement("div", { style: { display: "flex", gap: 8 } },
        React.createElement("button", { onClick: () => setShowReject(false), style: { flex: 1, padding: 10, background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, color: "#94a3b8", fontWeight: 600 } }, t("cancel")),
        React.createElement("button", { onClick: () => { onReject(confirmation.id, reason); setShowReject(false); }, style: { flex: 2, padding: 10, background: "#dc2626", color: "#fff", borderRadius: 10, fontWeight: 700 } }, t("confirmReject"))
      )
    )
  );
}

// ═══════════════════════════════════════════════
// MANAGER — ADD SCHEDULE TEMPLATE MODAL
// ═══════════════════════════════════════════════
function AddTemplateModal({ rooms, onSave, onClose, t }) {
  const [roomId, setRoomId] = useState(rooms[0]?.id || "");
  const [taskType, setTaskType] = useState("cleaning");
  const [timeOfDay, setTimeOfDay] = useState("09:00");
  const [days, setDays] = useState([1,2,3,4,5]);

  const toggleDay = (d) => setDays(ds => ds.includes(d) ? ds.filter(x => x !== d) : [...ds, d]);

  const handleSave = () => {
    if (!roomId || !timeOfDay) return;
    onSave({ id: uid(), room_id: roomId, task_type: taskType, time_of_day: timeOfDay, days_of_week: days, active: true, created_at: now() });
    onClose();
  };

  return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "flex-end" } },
    React.createElement("div", { style: { width: "100%", background: "#ffffff", borderRadius: "20px 20px 0 0", padding: 24, maxHeight: "85vh", overflowY: "auto" } },
      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 } },
        React.createElement("h2", { style: { fontWeight: 800, fontSize: 18, color: "#1e293b" } }, t("addScheduleTitle")),
        React.createElement("button", { onClick: onClose, style: { fontSize: 22, color: "#64748b", background: "none", padding: 0 } }, "×")
      ),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("room")),
      React.createElement("select", {
        value: roomId, onChange: e => setRoomId(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }, rooms.map(r => React.createElement("option", { key: r.id, value: r.id }, ROOM_TYPE_ICONS[r.type] + " " + r.name))),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("taskType")),
      React.createElement("select", {
        value: taskType, onChange: e => setTaskType(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }, TASK_TYPES.map(ty => React.createElement("option", { key: ty, value: ty }, TASK_TYPE_ICONS[ty] + " " + t(ty)))),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("time")),
      React.createElement("input", {
        type: "time", value: timeOfDay, onChange: e => setTimeOfDay(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 8 } }, t("days")),
      React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 } },
        DAYS.map((d, i) =>
          React.createElement("button", {
            key: i,
            onClick: () => toggleDay(i),
            style: {
              padding: "6px 12px", borderRadius: 20, fontWeight: 700, fontSize: 12,
              background: days.includes(i) ? "#d90b2c" : "#f8fafc",
              color: days.includes(i) ? "#fff" : "#64748b",
              border: `1px solid ${days.includes(i) ? "#d90b2c" : "#e2e8f0"}`,
            }
          }, d)
        )
      ),

      React.createElement("button", {
        onClick: handleSave,
        style: { width: "100%", padding: 14, background: "#d90b2c", color: "#fff", borderRadius: 12, fontWeight: 800, fontSize: 15 }
      }, t("saveSchedule"))
    )
  );
}

// ═══════════════════════════════════════════════
// MANAGER — ADD ON-DEMAND TASK MODAL
// ═══════════════════════════════════════════════
function AddOnDemandModal({ rooms, officeBoys, onSave, onClose, t }) {
  const [roomId, setRoomId] = useState(rooms[0]?.id || "");
  const [taskType, setTaskType] = useState("cleaning");
  const [assignTo, setAssignTo] = useState(officeBoys[0]?.id || "");
  const [notes, setNotes] = useState("");

  const handleSave = () => {
    if (!roomId || !assignTo) return;
    onSave({ id: uid(), room_id: roomId, task_type: taskType, scheduled_for: now(), is_on_demand: true, status: "pending", assigned_to: assignTo, notes, created_at: now() });
    onClose();
  };

  return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "flex-end" } },
    React.createElement("div", { style: { width: "100%", background: "#ffffff", borderRadius: "20px 20px 0 0", padding: 24 } },
      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 } },
        React.createElement("h2", { style: { fontWeight: 800, fontSize: 18, color: "#1e293b" } }, t("onDemandTitle")),
        React.createElement("button", { onClick: onClose, style: { fontSize: 22, color: "#64748b", background: "none", padding: 0 } }, "×")
      ),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("room")),
      React.createElement("select", {
        value: roomId, onChange: e => setRoomId(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }, rooms.map(r => React.createElement("option", { key: r.id, value: r.id }, ROOM_TYPE_ICONS[r.type] + " " + r.name))),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("taskType")),
      React.createElement("select", {
        value: taskType, onChange: e => setTaskType(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }, TASK_TYPES.map(ty => React.createElement("option", { key: ty, value: ty }, TASK_TYPE_ICONS[ty] + " " + t(ty)))),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("assignTo")),
      React.createElement("select", {
        value: assignTo, onChange: e => setAssignTo(e.target.value),
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, marginBottom: 16 }
      }, officeBoys.map(u => React.createElement("option", { key: u.id, value: u.id }, u.name))),

      React.createElement("label", { style: { display: "block", fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 6 } }, t("notesOptional")),
      React.createElement("textarea", {
        value: notes, onChange: e => setNotes(e.target.value),
        placeholder: t("specialInstructions"),
        rows: 2,
        style: { width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, color: "#1e293b", fontSize: 14, resize: "none", marginBottom: 20 }
      }),

      React.createElement("button", {
        onClick: handleSave,
        style: { width: "100%", padding: 14, background: "#b91c1c", color: "#fff", borderRadius: 12, fontWeight: 800, fontSize: 15 }
      }, t("sendTask"))
    )
  );
}

// ═══════════════════════════════════════════════
// MANAGER — PERFORMANCE REPORT
// ═══════════════════════════════════════════════
function PerformanceReport({ data, officeBoy, month, setData, toast, t }) {
  const tasks = (data.tasks || []).filter(t =>
    t.assigned_to === officeBoy.id &&
    (t.scheduled_for || t.created_at || "").startsWith(month)
  );
  const total = tasks.length;
  const confirmed = tasks.filter(t => ["confirmed","approved","rejected"].includes(t.status)).length;
  const confs = (data.confirmations || []).filter(c =>
    c.office_boy_id === officeBoy.id
  ).filter(c => {
    const task = tasks.find(t => t.id === c.task_id);
    return !!task;
  });
  const approved = confs.filter(c => c.status === "approved").length;

  const completionRate = total > 0 ? confirmed / total : 0;
  const approvalRate = confs.length > 0 ? approved / confs.length : 0;

  const ratings = (data.ratings || []).filter(r => r.month_year === month);
  const avgRating = ratings.length > 0
    ? ratings.reduce((s, r) => s + ((r.cleaning_score + r.audit_score + r.drinks_score + r.bathroom_score) / 4), 0) / ratings.length
    : 0;

  const finalScore = (completionRate * 0.4) + (approvalRate * 0.4) + (avgRating / 5 * 0.2);
  const pct = Math.round(finalScore * 100);

  const existing = (data.performanceRecords || []).find(p =>
    p.office_boy_id === officeBoy.id && p.month_year === month
  );

  const [bonus, setBonus] = useState(existing?.bonus_amount || "");
  const [deduction, setDeduction] = useState(existing?.deduction_amount || "");
  const [applied, setApplied] = useState(!!existing?.applied_at);

  const handleApply = () => {
    const rec = {
      id: existing?.id || uid(),
      office_boy_id: officeBoy.id,
      month_year: month,
      completion_rate: completionRate,
      approval_rate: approvalRate,
      avg_rating: avgRating,
      final_score: finalScore,
      bonus_amount: parseFloat(bonus) || 0,
      deduction_amount: parseFloat(deduction) || 0,
      applied_at: now(),
    };
    setData(d => {
      const records = d.performanceRecords || [];
      const updated = {
        ...d,
        performanceRecords: existing
          ? records.map(r => r.id === existing.id ? rec : r)
          : [...records, rec]
      };
      saveData(updated);
      return updated;
    });
    setApplied(true);
    toast(t("performanceSaved"), "ok");
  };

  const scoreColor = pct >= 90 ? "#16a34a" : pct >= 70 ? "#d97706" : "#dc2626";

  return React.createElement("div", { style: { background: "#ffffff", borderRadius: 14, padding: 20, marginBottom: 16, border: "1px solid #e2e8f0" } },
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
      React.createElement("div", {},
        React.createElement("div", { style: { fontWeight: 800, fontSize: 16, color: "#1e293b" } }, officeBoy.name),
        React.createElement("div", { style: { fontSize: 12, color: "#64748b" } }, month)
      ),
      React.createElement("div", { style: { textAlign: "right" } },
        React.createElement("div", { style: { fontSize: 32, fontWeight: 900, color: scoreColor } }, pct + "%"),
        React.createElement("div", { style: { fontSize: 11, color: "#64748b" } }, pct >= 90 ? t("bonusEligible") : pct >= 70 ? t("onTrack") : t("needsImprovement"))
      )
    ),

    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 } },
      [
        { key: "completion", label: t("completion"), val: Math.round(completionRate * 100) + "%", sub: `${confirmed}/${total}` },
        { key: "approval", label: t("approval"), val: Math.round(approvalRate * 100) + "%", sub: `${approved}/${confs.length}` },
        { key: "avgRating", label: t("avgRating"), val: avgRating > 0 ? avgRating.toFixed(1) + "★" : "—", sub: t("ratingsCount", ratings.length) },
      ].map(s =>
        React.createElement("div", { key: s.key, style: { background: "#f8fafc", borderRadius: 10, padding: 10, textAlign: "center" } },
          React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: "#d90b2c" } }, s.val),
          React.createElement("div", { style: { fontSize: 10, color: "#64748b", fontWeight: 600 } }, s.label),
          React.createElement("div", { style: { fontSize: 10, color: "#94a3b8" } }, s.sub),
        )
      )
    ),

    React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 12 } },
      React.createElement("div", { style: { flex: 1 } },
        React.createElement("label", { style: { display: "block", fontSize: 11, color: "#16a34a", fontWeight: 700, marginBottom: 4 } }, t("bonus")),
        React.createElement("input", {
          type: "number", value: bonus, onChange: e => setBonus(e.target.value),
          placeholder: "0",
          style: { width: "100%", background: "#f8fafc", border: "1px solid #15803d", borderRadius: 8, padding: 8, color: "#16a34a", fontSize: 15, fontWeight: 700, textAlign: "center" }
        })
      ),
      React.createElement("div", { style: { flex: 1 } },
        React.createElement("label", { style: { display: "block", fontSize: 11, color: "#dc2626", fontWeight: 700, marginBottom: 4 } }, t("deduction")),
        React.createElement("input", {
          type: "number", value: deduction, onChange: e => setDeduction(e.target.value),
          placeholder: "0",
          style: { width: "100%", background: "#f8fafc", border: "1px solid #fca5a5", borderRadius: 8, padding: 8, color: "#dc2626", fontSize: 15, fontWeight: 700, textAlign: "center" }
        })
      )
    ),

    React.createElement("button", {
      onClick: handleApply,
      style: {
        width: "100%", padding: 12, borderRadius: 10, fontWeight: 800, fontSize: 14,
        background: applied ? "#15803d" : "#d90b2c", color: "#fff"
      }
    }, applied ? t("recordSaved") : t("applyRecord"))
  );
}

// ═══════════════════════════════════════════════
// AREAS TAB
// ═══════════════════════════════════════════════
function AreasTab({ data, setData, toast, t }) {
  const rooms = data.rooms || [];
  const [form, setForm] = useState(null);       // null=closed, {}=new, {id,..}=edit
  const [nameVal, setNameVal] = useState("");
  const [typeVal, setTypeVal] = useState("room");
  const [checklistVal, setChecklistVal] = useState([]); // [{id,text}]
  const [newItem, setNewItem] = useState("");
  const [expanded, setExpanded] = useState(null); // room id whose checklist is shown

  const openAdd = () => { setNameVal(""); setTypeVal("room"); setChecklistVal([]); setNewItem(""); setForm({}); };
  const openEdit = (r) => { setNameVal(r.name); setTypeVal(r.type); setChecklistVal(r.checklist || []); setNewItem(""); setForm(r); };
  const closeForm = () => setForm(null);

  const addItem = () => {
    if (!newItem.trim()) return;
    setChecklistVal(prev => [...prev, { id: uid(), text: newItem.trim() }]);
    setNewItem("");
  };
  const removeItem = (id) => setChecklistVal(prev => prev.filter(i => i.id !== id));

  const save = () => {
    if (!nameVal.trim()) return;
    if (form.id) {
      setData(d => {
        const updated = { ...d, rooms: d.rooms.map(r => r.id === form.id ? { ...r, name: nameVal.trim(), type: typeVal, checklist: checklistVal } : r) };
        saveData(updated);
        return updated;
      });
      toast(t("areaUpdated"), "ok");
    } else {
      const newRoom = { id: "r_" + uid(), name: nameVal.trim(), type: typeVal, checklist: checklistVal, order: rooms.length + 1 };
      setData(d => {
        const updated = { ...d, rooms: [...d.rooms, newRoom] };
        saveData(updated);
        return updated;
      });
      toast(t("areaAdded"), "ok");
    }
    closeForm();
  };

  const remove = (id) => {
    setData(d => {
      const updated = { ...d, rooms: d.rooms.filter(r => r.id !== id) };
      saveData(updated);
      return updated;
    });
    toast(t("areaDeleted"), "ok");
  };

  const ROOM_TYPES = ["room", "floor", "kitchen", "bathroom"];

  return React.createElement("div", { className: "fade-in" },
    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
      React.createElement("h2", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b" } }, t("areas")),
      React.createElement("button", { onClick: openAdd, style: { padding: "8px 16px", borderRadius: 10, background: "#d90b2c", color: "#fff", fontWeight: 700, fontSize: 14 } }, "+ " + t("addArea"))
    ),
    rooms.length === 0
      ? React.createElement("p", { style: { color: "#94a3b8", textAlign: "center", paddingTop: 40 } }, "No areas yet")
      : React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
          rooms.map(r => {
            const checklist = r.checklist || [];
            const isOpen = expanded === r.id;
            return React.createElement("div", { key: r.id, style: { background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", overflow: "hidden" } },
              // Header row
              React.createElement("div", { style: { padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                React.createElement("button", {
                  onClick: () => setExpanded(isOpen ? null : r.id),
                  style: { background: "none", flex: 1, textAlign: "left", padding: 0 }
                },
                  React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#1e293b" } }, ROOM_TYPE_ICONS[r.type] + " " + r.name),
                  React.createElement("div", { style: { fontSize: 11, color: "#94a3b8", marginTop: 2 } },
                    checklist.length > 0 ? `${checklist.length} sub-task${checklist.length > 1 ? "s" : ""}` : "No sub-tasks",
                    "  " + (isOpen ? "▲" : "▼")
                  )
                ),
                React.createElement("div", { style: { display: "flex", gap: 8, flexShrink: 0 } },
                  React.createElement("button", { onClick: () => openEdit(r), style: { padding: "6px 12px", borderRadius: 8, background: "#f1f5f9", color: "#475569", fontWeight: 600, fontSize: 13 } }, "✏️"),
                  React.createElement("button", { onClick: () => remove(r.id), style: { padding: "6px 12px", borderRadius: 8, background: "#fee2e2", color: "#991b1b", fontWeight: 600, fontSize: 13 } }, "🗑")
                )
              ),
              // Checklist expand
              isOpen && React.createElement("div", { style: { padding: "0 16px 14px", borderTop: "1px solid #f1f5f9" } },
                checklist.length === 0
                  ? React.createElement("p", { style: { fontSize: 12, color: "#94a3b8", paddingTop: 10 } }, "No sub-tasks yet — edit to add some")
                  : checklist.map((item, idx) =>
                      React.createElement("div", { key: item.id, style: { display: "flex", alignItems: "center", gap: 8, paddingTop: 10 } },
                        React.createElement("span", { style: { width: 20, height: 20, borderRadius: 6, border: "2px solid #e2e8f0", flexShrink: 0, display: "inline-block" } }),
                        React.createElement("span", { style: { fontSize: 13, color: "#1e293b" } }, `${idx + 1}. ${item.text}`)
                      )
                    )
              )
            );
          })
        ),

    // Add / Edit modal
    form && React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center" } },
      React.createElement("div", { style: { background: "#fff", borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" } },
        React.createElement("h3", { style: { fontSize: 17, fontWeight: 800, color: "#1e293b", marginBottom: 20 } }, form.id ? t("editArea") : t("addArea")),

        // Name
        React.createElement("div", { style: { marginBottom: 14 } },
          React.createElement("label", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", display: "block", marginBottom: 4 } }, t("areaName")),
          React.createElement("input", { type: "text", value: nameVal, onChange: e => setNameVal(e.target.value), placeholder: "e.g. Meeting Room", style: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 15, outline: "none" } })
        ),

        // Type
        React.createElement("div", { style: { marginBottom: 20 } },
          React.createElement("label", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", display: "block", marginBottom: 4 } }, t("areaType")),
          React.createElement("select", { value: typeVal, onChange: e => setTypeVal(e.target.value), style: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 15, outline: "none" } },
            ROOM_TYPES.map(tp => React.createElement("option", { key: tp, value: tp }, ROOM_TYPE_ICONS[tp] + " " + tp.charAt(0).toUpperCase() + tp.slice(1)))
          )
        ),

        // Sub-tasks
        React.createElement("div", { style: { marginBottom: 20 } },
          React.createElement("label", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", display: "block", marginBottom: 8 } }, "Sub-tasks / Checklist"),
          checklistVal.map((item, idx) =>
            React.createElement("div", { key: item.id, style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 } },
              React.createElement("span", { style: { fontSize: 13, color: "#64748b", width: 20 } }, `${idx + 1}.`),
              React.createElement("span", { style: { flex: 1, fontSize: 13, color: "#1e293b", background: "#f8fafc", padding: "6px 10px", borderRadius: 8 } }, item.text),
              React.createElement("button", { onClick: () => removeItem(item.id), style: { background: "none", color: "#dc2626", fontSize: 16, padding: "0 4px" } }, "✕")
            )
          ),
          React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 8 } },
            React.createElement("input", {
              type: "text", value: newItem,
              onChange: e => setNewItem(e.target.value),
              onKeyDown: e => e.key === "Enter" && addItem(),
              placeholder: "Add sub-task…",
              style: { flex: 1, padding: "8px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none" }
            }),
            React.createElement("button", { onClick: addItem, style: { padding: "8px 14px", borderRadius: 8, background: "#d90b2c", color: "#fff", fontWeight: 700, fontSize: 14 } }, "+")
          )
        ),

        // Buttons
        React.createElement("div", { style: { display: "flex", gap: 8 } },
          React.createElement("button", { onClick: closeForm, style: { flex: 1, padding: 12, borderRadius: 10, background: "#f1f5f9", color: "#475569", fontWeight: 700 } }, t("cancel")),
          React.createElement("button", { onClick: save, disabled: !nameVal.trim(), style: { flex: 2, padding: 12, borderRadius: 10, background: "#d90b2c", color: "#fff", fontWeight: 700, opacity: !nameVal.trim() ? 0.6 : 1 } }, t("saveArea"))
        )
      )
    )
  );
}

// ═══════════════════════════════════════════════
// MANAGER PAGE
// ═══════════════════════════════════════════════
function ManagerPage({ data, user, setData, toast, onLogout, t, lang, toggleLang, isAdmin, serverUsers, loadingUsers, loadServerUsers, userForm, setUserForm, userBusy, saveUserForm, deactivateUser, openAdd, openEdit, closeForm, userMsg, notifPrefs, toggleNotifPref, ROLES, NOTIF_TYPES, scrollRef }) {
  const [tab, setTab] = useState(() => sessionStorage.getItem("mgr_tab") || "dashboard");
  const changeTab = (id) => { setTab(id); sessionStorage.setItem("mgr_tab", id); };
  const [locationData, setLocationData] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const fetchLocations = async () => {
    setLocationLoading(true);
    try {
      const res = await fetch("/api/locations");
      const json = await res.json();
      setLocationData(json.staff || []);
    } catch (e) {}
    setLocationLoading(false);
  };
  const [showAddTemplate, setShowAddTemplate] = useState(false);
  const [showAddOnDemand, setShowAddOnDemand] = useState(false);
  const [reportMonth, setReportMonth] = useState(monthStr());

  // Load real server users on mount so task assignment uses correct UUIDs
  useEffect(() => { loadServerUsers(); }, []);

  const rooms = data.rooms || [];
  const tasks = data.tasks || [];
  const confirmations = data.confirmations || [];
  const templates = data.scheduleTemplates || [];
  // Use real server users (with correct Supabase UUIDs) for task assignment
  // Fall back to data.users only if server hasn't loaded yet
  const userSource = (serverUsers && serverUsers.length > 0) ? serverUsers.filter(u => u.active !== false) : (data.users || []);
  const officeBoys = userSource.filter(u => u.role === "office_boy");
  const isMgrRole = user.role === "manager" || user.role === "admin";
  const notifs = (data.notifications || []).filter(n => n.user_id === user.id || (n.user_id === "__managers__" && isMgrRole)).sort((a,b) => b.created_at.localeCompare(a.created_at)).slice(0, 30);
  const unread = notifs.filter(n => !n.read).length;

  const pendingConfs = confirmations.filter(c => c.status === "pending_review");
  const todayTasks = tasks.filter(t => (t.scheduled_for || "").startsWith(todayStr()) && !t.is_on_demand)
    .sort((a, b) => (a.scheduled_for || "").localeCompare(b.scheduled_for || ""));
  const completedToday = todayTasks.filter(t => ["confirmed","approved"].includes(t.status)).length;

  // Generate today's tasks from schedule templates
  const generateTodayTasks = () => {
    const todayDow = cairoDayOfWeek();
    const todayISO = todayStr();
    const existingKeys = new Set(tasks.filter(t => (t.scheduled_for||"").startsWith(todayISO)).map(t => `${t.room_id}-${t.task_type}-${t.scheduled_for?.slice(11,16)}`));
    const newTasks = [];
    const boy = officeBoys[0];
    if (!boy) return;

    templates.filter(tmpl => tmpl.active && (tmpl.days_of_week||[]).includes(todayDow)).forEach(tmpl => {
      const key = `${tmpl.room_id}-${tmpl.task_type}-${tmpl.time_of_day}`;
      if (!existingKeys.has(key)) {
        newTasks.push({
          id: uid(), room_id: tmpl.room_id, task_type: tmpl.task_type,
          scheduled_for: `${todayISO}T${tmpl.time_of_day}:00`,
          is_on_demand: false, status: "pending",
          assigned_to: boy.id, created_at: now(), created_by: user.id, notes: ""
        });
      }
    });

    if (newTasks.length === 0) { toast(t("noNewTasks"), "warn"); return; }

    // One summary in-app notification for the office boy
    const summaryNotif = {
      id: uid(), user_id: boy.id, type: "task_assigned",
      message: `📋 ${newTasks.length} tasks scheduled for today`,
      created_at: now(), read: false
    };

    setData(d => {
      const updated = { ...d, tasks: [...d.tasks, ...newTasks], notifications: [...d.notifications, summaryNotif] };
      saveData(updated);
      return updated;
    });
    // Push to office boy
    sendPush("/api/notify-staff", "📋 Today's Tasks Ready", `${newTasks.length} tasks have been scheduled for you today`, "tasks");
    toast(t("generatedTasks", newTasks.length), "ok");
  };


  const handleApprove = (confId) => {
    const conf = confirmations.find(c => c.id === confId);
    const task = tasks.find(tk => tk.id === conf?.task_id);
    const boy = (userSource).find(u => u.id === conf?.office_boy_id);
    const room = rooms.find(r => r.id === task?.room_id);

    const approval = { id: uid(), confirmation_id: confId, manager_id: user.id, decision: "approved", decided_at: now(), notes: "" };
    const notif = {
      id: uid(), user_id: boy?.id, type: "task_approved",
      message: t("notifApproved", room?.name || "task"),
      created_at: now(), read: false
    };

    setData(d => {
      const updated = {
        ...d,
        tasks: d.tasks.map(tk => tk.id === conf?.task_id ? { ...tk, status: "approved" } : tk),
        confirmations: d.confirmations.map(c => c.id === confId ? { ...c, status: "approved" } : c),
        approvals: [...d.approvals, approval],
        notifications: [...d.notifications, notif],
      };
      saveData(updated);
      return updated;
    });
    sendPush("/api/notify-staff", "✅ Task Approved", `${room?.name || "Your task"} has been approved`, "approved");
    toast(t("taskApproved"), "ok");
  };

  const handleReject = (confId, reason = "") => {
    const conf = confirmations.find(c => c.id === confId);
    const task = tasks.find(tk => tk.id === conf?.task_id);
    const boy = (userSource).find(u => u.id === conf?.office_boy_id);
    const room = rooms.find(r => r.id === task?.room_id);

    const approval = { id: uid(), confirmation_id: confId, manager_id: user.id, decision: "rejected", decided_at: now(), notes: reason };
    const notif = {
      id: uid(), user_id: boy?.id, type: "task_rejected",
      message: t("notifRejected", room?.name || "Task", reason),
      created_at: now(), read: false
    };

    setData(d => {
      const updated = {
        ...d,
        tasks: d.tasks.map(tk => tk.id === conf?.task_id ? { ...tk, status: "rejected" } : tk),
        confirmations: d.confirmations.map(c => c.id === confId ? { ...c, status: "rejected", reject_reason: reason } : c),
        approvals: [...d.approvals, approval],
        notifications: [...d.notifications, notif],
      };
      saveData(updated);
      return updated;
    });
    sendPush("/api/notify-staff", "❌ Task Rejected", `${room?.name || "Your task"} was rejected${reason ? ": " + reason : ""}`, "rejected");
    toast(t("taskRejected"), "warn");
  };

  const handleAddTemplate = (tmpl) => {
    setData(d => {
      const updated = { ...d, scheduleTemplates: [...d.scheduleTemplates, tmpl] };
      saveData(updated);
      return updated;
    });
    toast(t("scheduleAdded"), "ok");
  };

  const handleDeleteTemplate = (id) => {
    setData(d => {
      const updated = { ...d, scheduleTemplates: d.scheduleTemplates.filter(tk => tk.id !== id) };
      saveData(updated);
      return updated;
    });
    toast(t("scheduleDeleted"), "warn");
  };

  const handleAddOnDemand = (task) => {
    const boy = (userSource).find(u => u.id === task.assigned_to);
    const room = rooms.find(r => r.id === task.room_id);
    const notif = {
      id: uid(), user_id: boy?.id, type: "task_assigned",
      message: t("notifOnDemand", t(task.task_type), room?.name, task.notes),
      created_at: now(), read: false
    };
    setData(d => {
      const updated = { ...d, tasks: [...d.tasks, task], notifications: [...d.notifications, notif] };
      saveData(updated);
      return updated;
    });
    // Push notification to the assigned office boy
    sendPush("/api/notify-staff", "⚡ New Task Assigned", `${t(task.task_type)} in ${room?.name || "office"}${task.notes ? " — " + task.notes : ""}`, "ondemand");
    toast(t("taskSent"), "ok");
  };

  const markNotifsRead = () => {
    setData(d => {
      const updated = { ...d, notifications: d.notifications.map(n => (n.user_id === user.id || (n.user_id === "__managers__" && isMgrRole)) ? { ...n, read: true } : n) };
      saveData(updated);
      return updated;
    });
  };

  const pendingSupplies = (data.supplyRequests || []).filter(r => r.status === "pending").length;
  const allRatings = [...(data.ratings || [])].sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
  const ratingAvg = (key) => allRatings.length > 0 ? (allRatings.reduce((s, r) => s + (r[key] || 0), 0) / allRatings.length).toFixed(1) : "—";

  const tabs = [
    { id: "dashboard", label: t("dashboard"), icon: "📊" },
    { id: "approvals", label: t("approvals") + (pendingConfs.length > 0 ? " " + pendingConfs.length : ""), icon: "✅" },
    { id: "supplies", label: t("supplyRequests") + (pendingSupplies > 0 ? " " + pendingSupplies : ""), icon: "🧴" },
    { id: "schedule", label: t("schedule"), icon: "📅" },
    { id: "ondemand", label: t("onDemand"), icon: "⚡" },
    { id: "ratings", label: "Ratings" + (allRatings.length > 0 ? ` ${allRatings.length}` : ""), icon: "⭐" },
    { id: "reports", label: t("reports"), icon: "📈" },
    { id: "notifs", label: (unread > 0 ? `${t("alerts")} ${unread}` : t("alerts")), icon: "🔔" },
    { id: "areas", label: t("areas"), icon: "🗂️" },
  ];
  if (isAdmin) {
    tabs.push({ id: "location", label: "📍 Live Location", icon: "" });
    tabs.push({ id: "users", label: t("users"), icon: "👥" });
    tabs.push({ id: "notifprefs", label: t("notifPrefs"), icon: "⚙️" });
  }

  return React.createElement("div", { dir: lang === "ar" ? "rtl" : "ltr", style: { height: "100vh", display: "flex", flexDirection: "column", background: "#f8fafc" } },
    // Header
    React.createElement("div", { style: { paddingTop: "calc(12px + env(safe-area-inset-top))", paddingBottom: "12px", paddingLeft: "20px", paddingRight: "20px", background: "#ffffff", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" } },
      React.createElement("div", {},
        React.createElement("div", { style: { fontWeight: 800, fontSize: 18, color: "#1e293b" } }, "🏢 OfficeCare"),
        React.createElement("div", { style: { fontSize: 12, color: "#d90b2c", fontWeight: 600 } }, user.name + " " + t("managerSuffix"))
      ),
      React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
        React.createElement("button", { onClick: toggleLang, style: { padding: "6px 12px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#64748b", fontSize: 11, fontWeight: 700 } }, t("langToggle")),
        React.createElement("button", { onClick: onLogout, style: { padding: "6px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#94a3b8", fontSize: 12, fontWeight: 600 } }, t("logout"))
      )
    ),

    // Tab bar
    React.createElement("div", { style: { display: "flex", background: "#ffffff", borderBottom: "1px solid #e2e8f0", overflowX: "auto" } },
      tabs.map(tb =>
        React.createElement("button", {
          key: tb.id,
          onClick: () => { changeTab(tb.id); if (tb.id === "notifs") markNotifsRead(); if (tb.id === "users" && isAdmin) { loadServerUsers(); } if (tb.id === "notifprefs" && isAdmin) { loadServerUsers(); } if (tb.id === "location") { fetchLocations(); } },
          style: {
            flex: "0 0 auto", padding: "10px 14px", fontSize: 11, fontWeight: 700,
            color: tab === tb.id ? "#d90b2c" : "#64748b",
            borderBottom: tab === tb.id ? "2px solid #d90b2c" : "2px solid transparent",
            background: "none", whiteSpace: "nowrap"
          }
        }, tb.icon + " " + tb.label)
      )
    ),

    // Content
    React.createElement("div", { ref: scrollRef, style: { flex: 1, overflowY: "auto", padding: 16 } },

      // DASHBOARD
      tab === "dashboard" && React.createElement("div", { className: "fade-in" },
        // Stats row
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 } },
          [
            { key: "todaysTasks", label: t("todaysTasks"), val: todayTasks.length, icon: "📋", color: "#d90b2c" },
            { key: "completedToday", label: t("completedToday"), val: completedToday, icon: "✅", color: "#16a34a" },
            { key: "pendingApproval", label: t("pendingApproval"), val: pendingConfs.length, icon: "⏳", color: "#ef4444" },
            { key: "officeBoys", label: t("officeBoys"), val: officeBoys.length, icon: "👷", color: "#a78bfa" },
          ].map(s =>
            React.createElement("div", { key: s.key, style: { background: "#ffffff", borderRadius: 14, padding: 16, border: "1px solid #e2e8f0" } },
              React.createElement("div", { style: { fontSize: 24 } }, s.icon),
              React.createElement("div", { style: { fontSize: 28, fontWeight: 900, color: s.color, lineHeight: 1.2, marginTop: 4 } }, s.val),
              React.createElement("div", { style: { fontSize: 11, color: "#64748b", fontWeight: 600, marginTop: 2 } }, s.label)
            )
          )
        ),

        // Ratings summary card
        allRatings.length > 0 && React.createElement("div", { style: { background: "#ffffff", borderRadius: 14, padding: 16, border: "1px solid #e2e8f0", marginBottom: 16 } },
          React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
            React.createElement("div", { style: { fontWeight: 800, fontSize: 14, color: "#1e293b" } }, "⭐ " + t("avgRating")),
            React.createElement("span", { style: { fontSize: 12, color: "#64748b" } }, t("ratingsCount", allRatings.length))
          ),
          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
            [
              { key: "cleaning_score", label: "🧹 " + t("cleaningQuality") },
              { key: "audit_score",    label: "🔍 " + t("tidiness") },
              { key: "drinks_score",   label: "☕ " + t("drinksQuality") },
              { key: "bathroom_score", label: "🚿 " + t("bathroomCleanliness") },
            ].map(cat =>
              React.createElement("div", { key: cat.key, style: { background: "#f8fafc", borderRadius: 10, padding: "10px 12px" } },
                React.createElement("div", { style: { fontSize: 12, color: "#64748b", fontWeight: 600 } }, cat.label),
                React.createElement("div", { style: { fontSize: 22, fontWeight: 900, color: "#d90b2c", marginTop: 2 } }, ratingAvg(cat.key) + "★")
              )
            )
          )
        ),

        React.createElement("button", {
          onClick: generateTodayTasks,
          style: { width: "100%", padding: 14, background: "#fff1f2", border: "1px solid #d90b2c", borderRadius: 12, color: "#d90b2c", fontWeight: 800, fontSize: 14, marginBottom: 16 }
        }, t("generateBtn")),

        React.createElement("h3", { style: { fontWeight: 700, fontSize: 14, color: "#94a3b8", marginBottom: 10 } }, t("todaysTasksHeader")),
        todayTasks.length === 0
          ? React.createElement("p", { style: { color: "#94a3b8", fontSize: 13 } }, t("noTasksGenerated"))
          : todayTasks.map(tk => {
              const room = rooms.find(r => r.id === tk.room_id);
              const conf = confirmations.find(c => c.task_id === tk.id);
              const displayStatus = conf ? (conf.status === "pending_review" ? "confirmed" : conf.status) : tk.status;
              return React.createElement("div", { key: tk.id, style: { background: "#ffffff", borderRadius: 10, padding: "10px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #e2e8f0" } },
                React.createElement("div", {},
                  React.createElement("div", { style: { fontWeight: 600, fontSize: 13, color: "#1e293b" } }, TASK_TYPE_ICONS[tk.task_type] + " " + (room?.name || "")),
                  React.createElement("div", { style: { fontSize: 11, color: "#64748b" } }, "⏰ " + (tk.scheduled_for ? tk.scheduled_for.slice(11,16) : ""))
                ),
                React.createElement(StatusBadge, { status: displayStatus, t })
              );
            })
      ),

      // APPROVALS — only tasks marked done by office boy, waiting for manager review
      tab === "approvals" && React.createElement("div", { className: "fade-in" },
        pendingConfs.length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 60, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "✅"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, t("noPendingApprovals")),
            )
          : pendingConfs.map(c => {
              const task = tasks.find(tk => tk.id === c.task_id);
              const room = rooms.find(r => r.id === task?.room_id);
              const boy = (userSource).find(u => u.id === c.office_boy_id);
              return React.createElement(ApprovalCard, { key: c.id, confirmation: c, task, room, officeBoy: boy, onApprove: handleApprove, onReject: handleReject, t });
            })
      ),

      // SCHEDULE
      tab === "schedule" && React.createElement("div", { className: "fade-in" },
        React.createElement("button", {
          onClick: () => setShowAddTemplate(true),
          style: { width: "100%", padding: 14, background: "#d90b2c", color: "#fff", borderRadius: 12, fontWeight: 800, marginBottom: 16 }
        }, t("addSchedule")),

        templates.length === 0
          ? React.createElement("p", { style: { color: "#94a3b8", textAlign: "center", paddingTop: 20 } }, t("noSchedules"))
          : templates.map(tmpl => {
              const room = rooms.find(r => r.id === tmpl.room_id);
              return React.createElement("div", { key: tmpl.id, style: { background: "#ffffff", borderRadius: 12, padding: "12px 16px", marginBottom: 10, border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                React.createElement("div", {},
                  React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#1e293b" } }, ROOM_TYPE_ICONS[room?.type] + " " + (room?.name || "") + " — " + t(tmpl.task_type)),
                  React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 2 } }, "⏰ " + tmpl.time_of_day + "  ·  " + (tmpl.days_of_week || []).map(d => DAYS[d]).join(", "))
                ),
                React.createElement("button", { onClick: () => handleDeleteTemplate(tmpl.id), style: { background: "none", color: "#dc2626", fontSize: 18, padding: 4 } }, "🗑")
              );
            })
      ),

      // ON-DEMAND
      tab === "ondemand" && React.createElement("div", { className: "fade-in" },
        React.createElement("button", {
          onClick: () => setShowAddOnDemand(true),
          style: { width: "100%", padding: 14, background: "#b91c1c", color: "#fff", borderRadius: 12, fontWeight: 800, marginBottom: 16 }
        }, t("sendOnDemand")),

        React.createElement("h3", { style: { fontWeight: 700, fontSize: 14, color: "#94a3b8", marginBottom: 10 } }, t("recentOnDemand")),
        tasks.filter(tk => tk.is_on_demand).sort((a,b) => b.created_at < a.created_at ? -1 : 1).slice(0, 20).map(tk => {
          const room = rooms.find(r => r.id === tk.room_id);
          const boy = (userSource).find(u => u.id === tk.assigned_to);
          return React.createElement("div", { key: tk.id, style: { background: "#ffffff", borderRadius: 12, padding: "12px 16px", marginBottom: 8, border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" } },
            React.createElement("div", {},
              React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#1e293b" } }, TASK_TYPE_ICONS[tk.task_type] + " " + (room?.name || "")),
              React.createElement("div", { style: { fontSize: 12, color: "#64748b" } }, boy?.name + " · " + relativeTime(tk.created_at))
            ),
            React.createElement(StatusBadge, { status: tk.status, t })
          );
        })
      ),

      // REPORTS
      tab === "supplies" && React.createElement("div", { className: "fade-in" },
        (data.supplyRequests || []).length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 60, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "🧴"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, t("noSupplyRequests"))
            )
          : [...(data.supplyRequests || [])].sort((a, b) => b.requested_at.localeCompare(a.requested_at)).map(r => {
              const boy = (userSource).find(u => u.id === r.requested_by);
              const st = SUPPLY_STATUS_STYLE[r.status] || SUPPLY_STATUS_STYLE.pending;
              const itemLines = r.items ? r.items.map(i => `${i.qty} ${i.unit} — ${i.item}`) : [`${r.qty} ${r.unit} — ${r.item}`];
              const itemSummary = itemLines.join(", ");
              return React.createElement("div", { key: r.id, style: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 16, marginBottom: 12 } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
                  React.createElement("div", { style: { flex: 1 } },
                    itemLines.map((line, i) => React.createElement("div", { key: i, style: { fontWeight: 700, fontSize: 14, color: "#1e293b" } }, line)),
                    React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 4 } }, boy?.name + " · " + relativeTime(r.requested_at)),
                    r.notes && React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 2 } }, r.notes)
                  ),
                  React.createElement("span", { style: { background: st.bg, color: st.text, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, whiteSpace: "nowrap", flexShrink: 0, marginLeft: 8 } },
                    t("supply" + r.status.charAt(0).toUpperCase() + r.status.slice(1))
                  )
                ),
                r.status === "pending" && React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 8 } },
                  React.createElement("button", {
                    onClick: () => {
                      const notif = { id: uid(), user_id: r.requested_by, type: "supply_approved", message: `✅ طلبك تم قبوله: ${itemSummary}`, created_at: now(), read: false };
                      setData(d => { const updated = { ...d, supplyRequests: d.supplyRequests.map(x => x.id === r.id ? { ...x, status: "approved" } : x), notifications: [...d.notifications, notif] }; saveData(updated); return updated; });
                      sendPush("/api/notify-staff", "✅ Supply Approved", `Your supply request has been approved`, "supply");
                      toast(t("supplyToastApproved"), "ok");
                    },
                    style: { flex: 1, padding: "8px 0", background: "#059669", color: "#fff", borderRadius: 8, fontWeight: 700, fontSize: 13 }
                  }, t("approveRequest")),
                  React.createElement("button", {
                    onClick: () => {
                      const notif = { id: uid(), user_id: r.requested_by, type: "supply_rejected", message: `❌ طلبك تم رفضه: ${itemSummary}`, created_at: now(), read: false };
                      setData(d => { const updated = { ...d, supplyRequests: d.supplyRequests.map(x => x.id === r.id ? { ...x, status: "rejected" } : x), notifications: [...d.notifications, notif] }; saveData(updated); return updated; });
                      sendPush("/api/notify-staff", "❌ Supply Request Rejected", `Your supply request was rejected`, "supply");
                      toast(t("supplyToastRejected"), "warn");
                    },
                    style: { flex: 1, padding: "8px 0", background: "#ffffff", border: "1px solid #e2e8f0", color: "#991b1b", borderRadius: 8, fontWeight: 700, fontSize: 13 }
                  }, t("rejectRequest"))
                )
              );
            })
      ),

      tab === "reports" && React.createElement("div", { className: "fade-in" },
        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 16 } },
          React.createElement("label", { style: { fontSize: 12, color: "#64748b", fontWeight: 700 } }, t("month")),
          React.createElement("input", {
            type: "month", value: reportMonth, onChange: e => setReportMonth(e.target.value),
            style: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 10px", color: "#1e293b", fontSize: 14 }
          })
        ),
        officeBoys.map(boy =>
          React.createElement(PerformanceReport, { key: boy.id, data, officeBoy: boy, month: reportMonth, setData, toast, t })
        )
      ),

      // NOTIFICATIONS
      tab === "notifs" && React.createElement("div", {},
        React.createElement(PushNotifButton, { user, toast }),
        notifs.length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 60, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "🔔"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, t("noNotifs"))
            )
          : notifs.map(n =>
              React.createElement("div", {
                key: n.id, className: "fade-in",
                style: { background: n.read ? "#ffffff" : "#fff1f2", border: `1px solid ${n.read ? "#e2e8f0" : "#d90b2c"}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8 }
              },
                React.createElement("p", { style: { fontSize: 14, color: "#1e293b", fontWeight: n.read ? 400 : 600 } }, n.message),
                React.createElement("p", { style: { fontSize: 11, color: "#64748b", marginTop: 4 } }, relativeTime(n.created_at))
              )
            )
      ),

      // LIVE LOCATION TAB (admin only)
      tab === "location" && React.createElement("div", { className: "fade-in" },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
          React.createElement("h2", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b" } }, "📍 Live Location"),
          React.createElement("button", {
            onClick: fetchLocations,
            style: { padding: "8px 16px", background: "#d90b2c", color: "#fff", borderRadius: 10, fontSize: 13, fontWeight: 700 }
          }, locationLoading ? "⟳ Loading…" : "🔄 Refresh")
        ),
        locationData.length === 0 && !locationLoading && React.createElement("div", {
          style: { textAlign: "center", padding: "48px 20px", color: "#94a3b8" }
        },
          React.createElement("div", { style: { fontSize: 48, marginBottom: 12 } }, "📡"),
          React.createElement("p", { style: { fontWeight: 700, fontSize: 15, marginBottom: 6 } }, "No location data yet"),
          React.createElement("p", { style: { fontSize: 13 } }, "Office boy and manager must open the app to report their location.")
        ),
        locationData.map(u => {
          const inside = u.inside;
          const ago    = Math.round((Date.now() - new Date(u.time).getTime()) / 60000);
          const mapsUrl = `https://maps.google.com/?q=${u.lat},${u.lng}`;
          const roleLabel = u.role === "office_boy" ? "🧹 Office Boy" : "👔 Manager";
          return React.createElement("div", {
            key: u.userId,
            style: {
              background: "#ffffff", border: `2px solid ${inside ? "#16a34a" : "#dc2626"}`,
              borderRadius: 16, padding: 16, marginBottom: 12
            }
          },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 } },
              React.createElement("div", {},
                React.createElement("div", { style: { fontWeight: 800, fontSize: 16, color: "#1e293b" } }, u.name),
                React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 2 } }, roleLabel)
              ),
              React.createElement("div", {
                style: { padding: "4px 12px", borderRadius: 99, background: inside ? "#dcfce7" : "#fee2e2", color: inside ? "#16a34a" : "#dc2626", fontSize: 12, fontWeight: 700 }
              }, inside ? "✅ At Office" : "🔴 Outside")
            ),
            React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 12 } },
              React.createElement("div", { style: { flex: 1, background: "#f8fafc", borderRadius: 10, padding: "10px 12px" } },
                React.createElement("div", { style: { fontSize: 11, color: "#94a3b8", fontWeight: 600 } }, "DISTANCE"),
                React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b", marginTop: 2 } }, u.dist + "m")
              ),
              React.createElement("div", { style: { flex: 1, background: "#f8fafc", borderRadius: 10, padding: "10px 12px" } },
                React.createElement("div", { style: { fontSize: 11, color: "#94a3b8", fontWeight: 600 } }, "UPDATED"),
                React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b", marginTop: 2 } }, ago === 0 ? "Just now" : `${ago}m ago`)
              )
            ),
            React.createElement("a", {
              href: mapsUrl, target: "_blank", rel: "noopener noreferrer",
              style: {
                display: "block", textAlign: "center", padding: "10px",
                background: "#1e293b", color: "#fff", borderRadius: 10,
                fontSize: 13, fontWeight: 700, textDecoration: "none"
              }
            }, "🗺️ Open in Google Maps")
          );
        })
      ),

      // USERS TAB (admin only)
      tab === "users" && React.createElement("div", { className: "fade-in" },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
          React.createElement("h2", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b" } }, t("users")),
          React.createElement("button", { onClick: () => { openAdd(); }, style: { padding: "8px 16px", borderRadius: 10, background: "#d90b2c", color: "#fff", fontWeight: 700, fontSize: 14 } }, t("addUser"))
        ),
        loadingUsers ? React.createElement("div", { style: { textAlign: "center", padding: 40 } }, React.createElement(Spinner)) :
        React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
          (serverUsers || []).map(u => React.createElement("div", {
            key: u.id,
            style: { background: "#fff", borderRadius: 12, padding: "14px 16px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }
          },
            React.createElement("div", {},
              React.createElement("div", { style: { fontWeight: 700, color: "#1e293b", fontSize: 15 } }, u.name),
              React.createElement("div", { style: { color: "#64748b", fontSize: 12, marginTop: 2 } }, u.email),
              React.createElement("div", { style: { display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" } },
                React.createElement("span", { style: { fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: "#f1f5f9", color: "#475569" } }, u.role),
                React.createElement("span", { style: { fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: u.email_verified ? "#d1fae5" : "#fef3c7", color: u.email_verified ? "#065f46" : "#b45309" } }, u.email_verified ? t("verified") : t("notVerified")),
                !u.active && React.createElement("span", { style: { fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: "#fee2e2", color: "#991b1b" } }, "Inactive")
              )
            ),
            React.createElement("div", { style: { display: "flex", gap: 8 } },
              React.createElement("button", { onClick: () => openEdit(u), style: { padding: "6px 12px", borderRadius: 8, background: "#f1f5f9", color: "#475569", fontWeight: 600, fontSize: 13 } }, "✏️"),
              u.active && React.createElement("button", { onClick: () => deactivateUser(u.id), style: { padding: "6px 12px", borderRadius: 8, background: "#fee2e2", color: "#991b1b", fontWeight: 600, fontSize: 13 } }, "🗑")
            )
          ))
        ),
        // User form modal
        userForm && React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 } },
          React.createElement("div", { style: { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 400, maxHeight: "90vh", overflowY: "auto" } },
            React.createElement("h3", { style: { fontSize: 17, fontWeight: 800, color: "#1e293b", marginBottom: 20 } }, userForm.id ? t("editUser") : t("addUser")),
            ...[["text","userName","name"],["email","userEmail","email"],["tel","userPhone","phone"],["text","userPin","pin"]].map(([type, label, field]) =>
              React.createElement("div", { key: field, style: { marginBottom: 14 } },
                React.createElement("label", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", display: "block", marginBottom: 4 } }, t(label)),
                React.createElement("input", { type, value: userForm[field] || "", onChange: e => setUserForm(f => ({ ...f, [field]: e.target.value })), style: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 15, outline: "none" } })
              )
            ),
            React.createElement("div", { style: { marginBottom: 20 } },
              React.createElement("label", { style: { fontSize: 12, fontWeight: 700, color: "#64748b", display: "block", marginBottom: 4 } }, t("userRole")),
              React.createElement("select", { value: userForm.role || "office_boy", onChange: e => setUserForm(f => ({ ...f, role: e.target.value })), style: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 15, outline: "none" } },
                (ROLES || ["office_boy","manager","admin"]).map(r => React.createElement("option", { key: r, value: r }, r))
              )
            ),
            userMsg && React.createElement("p", { style: { color: "#059669", fontSize: 13, fontWeight: 600, marginBottom: 12 } }, userMsg),
            React.createElement("div", { style: { display: "flex", gap: 8 } },
              React.createElement("button", { onClick: closeForm, style: { flex: 1, padding: "12px", borderRadius: 10, background: "#f1f5f9", color: "#475569", fontWeight: 700 } }, t("cancel")),
              React.createElement("button", { onClick: saveUserForm, disabled: userBusy || !userForm.name || !userForm.email || !userForm.pin, style: { flex: 2, padding: "12px", borderRadius: 10, background: "#d90b2c", color: "#fff", fontWeight: 700, opacity: userBusy || !userForm.name || !userForm.email || !userForm.pin ? 0.6 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 } },
                userBusy ? React.createElement(Spinner, { size: 16 }) : null,
                userForm.id ? t("saveUser") : t("createUser")
              )
            )
          )
        )
      ),

      // RATINGS TAB
      tab === "ratings" && React.createElement("div", { className: "fade-in" },
        allRatings.length === 0
          ? React.createElement("div", { style: { textAlign: "center", paddingTop: 60, color: "#94a3b8" } },
              React.createElement("div", { style: { fontSize: 48 } }, "⭐"),
              React.createElement("p", { style: { marginTop: 12, fontWeight: 600 } }, "No ratings yet")
            )
          : React.createElement("div", {},
              // Averages summary
              React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 } },
                [
                  { key: "cleaning_score", label: "🧹 " + t("cleaningQuality") },
                  { key: "audit_score",    label: "🔍 " + t("tidiness") },
                  { key: "drinks_score",   label: "☕ " + t("drinksQuality") },
                  { key: "bathroom_score", label: "🚿 " + t("bathroomCleanliness") },
                ].map(cat =>
                  React.createElement("div", { key: cat.key, style: { background: "#ffffff", borderRadius: 12, padding: "12px 14px", border: "1px solid #e2e8f0" } },
                    React.createElement("div", { style: { fontSize: 11, color: "#64748b", fontWeight: 600 } }, cat.label),
                    React.createElement("div", { style: { fontSize: 24, fontWeight: 900, color: "#d90b2c", marginTop: 2 } }, ratingAvg(cat.key) + "★")
                  )
                )
              ),
              React.createElement("h3", { style: { fontWeight: 700, fontSize: 13, color: "#94a3b8", marginBottom: 10 } }, "All Ratings (" + allRatings.length + ")"),
              allRatings.map(r =>
                React.createElement("div", { key: r.id, style: { background: "#ffffff", borderRadius: 14, padding: 16, border: "1px solid #e2e8f0", marginBottom: 10 } },
                  React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
                    React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#1e293b" } }, "Rating"),
                    React.createElement("div", { style: { fontSize: 11, color: "#94a3b8" } }, fmtDateTime(r.submitted_at))
                  ),
                  React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 8 } },
                    [
                      { key: "cleaning_score", label: "🧹", area: r.cleaning_area, note: r.cleaning_note },
                      { key: "audit_score",    label: "🔍", area: r.audit_area,    note: r.audit_note },
                      { key: "drinks_score",   label: "☕", area: null,             note: r.drinks_note },
                      { key: "bathroom_score", label: "🚿", area: r.bathroom_area,  note: r.bathroom_note },
                    ].map(cat =>
                      React.createElement("div", { key: cat.key, style: { background: "#f8fafc", borderRadius: 8, padding: "8px 10px" } },
                        React.createElement("div", { style: { display: "flex", justifyContent: "space-between" } },
                          React.createElement("span", { style: { fontSize: 13 } }, cat.label),
                          React.createElement("span", { style: { fontSize: 13, fontWeight: 800, color: "#d90b2c" } }, "★".repeat(r[cat.key]) + "☆".repeat(5 - r[cat.key]))
                        ),
                        cat.area && React.createElement("div", { style: { fontSize: 11, color: "#64748b", marginTop: 3 } }, cat.area),
                        cat.note && React.createElement("div", { style: { fontSize: 11, color: "#475569", marginTop: 3, fontStyle: "italic" } }, cat.note)
                      )
                    )
                  )
                )
              )
            )
      ),

      // AREAS TAB
      tab === "areas" && React.createElement(AreasTab, { data, setData, toast, t }),

      // NOTIF PREFS TAB (admin only)
      tab === "notifprefs" && React.createElement("div", { className: "fade-in" },
        React.createElement("h2", { style: { fontSize: 18, fontWeight: 800, color: "#1e293b", marginBottom: 16 } }, t("notifPrefs")),
        (serverUsers || []).filter(u => u.active).map(u =>
          React.createElement("div", { key: u.id, style: { background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e2e8f0", marginBottom: 12 } },
            React.createElement("div", { style: { fontWeight: 700, color: "#1e293b", fontSize: 15, marginBottom: 12 } }, u.name + " — " + u.role),
            (NOTIF_TYPES || []).map(type =>
              React.createElement("div", { key: type, style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f1f5f9" } },
                React.createElement("span", { style: { fontSize: 13, color: "#475569" } }, t("notifType_" + type)),
                React.createElement("button", {
                  onClick: () => toggleNotifPref(u.id, type),
                  style: { width: 44, height: 24, borderRadius: 12, background: (notifPrefs[u.id] || {})[type] !== false ? "#d90b2c" : "#e2e8f0", position: "relative", transition: "background 0.2s", flexShrink: 0 }
                },
                  React.createElement("div", { style: { width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: (notifPrefs[u.id] || {})[type] !== false ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" } })
                )
              )
            )
          )
        )
      )
    ),

    // Modals
    showAddTemplate && React.createElement(AddTemplateModal, { rooms, onSave: handleAddTemplate, onClose: () => setShowAddTemplate(false), t }),
    showAddOnDemand && React.createElement(AddOnDemandModal, { rooms, officeBoys, onSave: handleAddOnDemand, onClose: () => setShowAddOnDemand(false), t })
  );
}

// ═══════════════════════════════════════════════
// EMPLOYEE RATING PAGE (anonymous, no login)
// ═══════════════════════════════════════════════
function RatingsPage({ data, setData, toast, t, lang, toggleLang }) {
  const month = monthStr();
  const ratedKey = `officecare_rated_${month}`;

  const allAreas = (data.rooms || ROOMS_DEFAULT).map(r => r.name);
  const bathroomAreas = ["Girls Toilet", "Men Toilet"];

  const blank = { cleaning_score: 0, audit_score: 0, drinks_score: 0, bathroom_score: 0 };
  const [scores, setScores] = useState(blank);
  const [areas,  setAreas]  = useState({ cleaning_area: "", audit_area: "", bathroom_area: "" });
  const [notes,  setNotes]  = useState({ cleaning_note: "", audit_note: "", drinks_note: "", bathroom_note: "" });
  const [submitted, setSubmitted] = useState(() => !!localStorage.getItem(ratedKey));

  const categories = [
    { key: "cleaning_score", label: t("cleaningQuality"), icon: "🧹", desc: t("cleaningDesc"), areaKey: "cleaning_area", noteKey: "cleaning_note", areaOptions: allAreas },
    { key: "audit_score",    label: t("tidiness"),        icon: "🔍", desc: t("tidinessDesc"), areaKey: "audit_area",    noteKey: "audit_note",    areaOptions: allAreas },
    { key: "drinks_score",   label: t("drinksQuality"),   icon: "☕", desc: t("drinksDesc"),   areaKey: null,            noteKey: "drinks_note",   areaOptions: null },
    { key: "bathroom_score", label: t("bathroomCleanliness"), icon: "🚿", desc: t("bathroomDesc"), areaKey: "bathroom_area", noteKey: "bathroom_note", areaOptions: bathroomAreas },
  ];

  const selStyle = { width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, color: "#1e293b", marginTop: 10, background: "#f8fafc" };
  const noteStyle = { width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, color: "#1e293b", marginTop: 8, background: "#f8fafc", resize: "none", fontFamily: "inherit" };

  const handleSubmit = () => {
    if (submitted) { toast(t("feedbackDone", month), "warn"); return; }
    if (Object.values(scores).some(v => v === 0)) { toast(t("pleaseRateAll"), "warn"); return; }
    const rating = { id: uid(), month_year: month, ...scores, ...areas, ...notes, submitted_at: now(), browser_token: Math.random().toString(36).slice(2) };
    setData(d => { const updated = { ...d, ratings: [...d.ratings, rating] }; saveData(updated); return updated; });
    localStorage.setItem(ratedKey, "1");
    setSubmitted(true);
    toast(t("thankYouToast"), "ok");
  };

  const monthRatings = (data.ratings || []).filter(r => r.month_year === month);
  const avg = (key) => monthRatings.length > 0
    ? (monthRatings.reduce((s, r) => s + (r[key] || 0), 0) / monthRatings.length).toFixed(1) : "—";

  return React.createElement("div", { dir: lang === "ar" ? "rtl" : "ltr", style: { minHeight: "100vh", background: "#f8fafc", padding: "32px 20px", position: "relative" } },
    React.createElement("button", { onClick: toggleLang, style: { position: "absolute", top: 16, right: 16, padding: "6px 12px", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, color: "#94a3b8", fontSize: 12, fontWeight: 700 } }, t("langToggle")),
    React.createElement("div", { style: { maxWidth: 500, margin: "0 auto" } },
      React.createElement("div", { style: { textAlign: "center", marginBottom: 32 } },
        React.createElement("div", { style: { fontSize: 52 } }, "⭐"),
        React.createElement("h1", { style: { fontSize: 26, fontWeight: 800, color: "#1e293b", marginTop: 8 } }, t("rateService")),
        React.createElement("p", { style: { color: "#64748b", fontSize: 14, marginTop: 4 } }, t("anonFeedback") + " · " + month),
        React.createElement("p", { style: { color: "#94a3b8", fontSize: 12, marginTop: 4 } }, t("responsesCount", monthRatings.length))
      ),

      React.createElement("div", { style: { background: "#ffffff", borderRadius: 14, padding: 16, marginBottom: 24, border: "1px solid #e2e8f0" } },
        React.createElement("h3", { style: { fontSize: 12, color: "#64748b", fontWeight: 700, marginBottom: 12 } }, t("monthAverages")),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
          categories.map(cat =>
            React.createElement("div", { key: cat.key, style: { background: "#f8fafc", borderRadius: 10, padding: 10, textAlign: "center" } },
              React.createElement("div", { style: { fontSize: 20 } }, cat.icon),
              React.createElement("div", { style: { fontSize: 22, fontWeight: 900, color: "#d90b2c", lineHeight: 1.3 } }, avg(cat.key) !== "—" ? avg(cat.key) + "★" : "—"),
              React.createElement("div", { style: { fontSize: 10, color: "#64748b", fontWeight: 600 } }, cat.label)
            )
          )
        )
      ),

      submitted
        ? React.createElement("div", { style: { background: "#dcfce7", borderRadius: 14, padding: 24, textAlign: "center", border: "1px solid #15803d" } },
            React.createElement("div", { style: { fontSize: 48 } }, "🎉"),
            React.createElement("h2", { style: { color: "#16a34a", fontWeight: 800, marginTop: 8, fontSize: 20 } }, t("thankyouTitle")),
            React.createElement("p", { style: { color: "#15803d", fontSize: 14, marginTop: 8 } }, t("feedbackDone", month)),
            React.createElement("p", { style: { color: "#64748b", fontSize: 13, marginTop: 8 } }, t("comeBack"))
          )
        : React.createElement("div", {},
            categories.map(cat =>
              React.createElement("div", { key: cat.key, style: { background: "#ffffff", borderRadius: 14, padding: 16, marginBottom: 12, border: "1px solid #e2e8f0" } },
                React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 } },
                  React.createElement("span", { style: { fontSize: 24 } }, cat.icon),
                  React.createElement("div", {},
                    React.createElement("div", { style: { fontWeight: 700, fontSize: 15, color: "#1e293b" } }, cat.label),
                    React.createElement("div", { style: { fontSize: 12, color: "#64748b" } }, cat.desc)
                  )
                ),
                React.createElement("div", { style: { marginTop: 10, display: "flex", justifyContent: "center" } },
                  React.createElement(StarRating, { value: scores[cat.key], onChange: v => setScores(s => ({ ...s, [cat.key]: v })), size: 36 })
                ),
                scores[cat.key] > 0 && React.createElement("p", { style: { textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 6 } }, t("rateLabels")[scores[cat.key]]),
                // Area dropdown
                cat.areaOptions && React.createElement("select", {
                  value: areas[cat.areaKey] || "",
                  onChange: e => setAreas(a => ({ ...a, [cat.areaKey]: e.target.value })),
                  style: selStyle
                },
                  React.createElement("option", { value: "" }, "— Select Area —"),
                  cat.areaOptions.map(a => React.createElement("option", { key: a, value: a }, a))
                ),
                // Note field
                React.createElement("textarea", {
                  value: notes[cat.noteKey] || "",
                  onChange: e => setNotes(n => ({ ...n, [cat.noteKey]: e.target.value })),
                  placeholder: "Add a note (optional)…",
                  rows: 2,
                  style: noteStyle
                })
              )
            ),
            React.createElement("button", {
              onClick: handleSubmit,
              style: { width: "100%", padding: 16, background: "#d90b2c", color: "#fff", borderRadius: 14, fontWeight: 900, fontSize: 16, marginTop: 8 }
            }, t("submitFeedback"))
          )
    )
  );
}

// ═══════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════
function usePullToRefresh(onRefresh, scrollRef) {
  const [pulling, setPulling] = useState(false);
  const [progress, setProgress] = useState(0);
  const startY = React.useRef(null);
  const THRESHOLD = 72;

  useEffect(() => {
    const onTouchStart = e => {
      const el = scrollRef?.current;
      const atTop = el ? el.scrollTop === 0 : window.scrollY === 0;
      if (atTop) startY.current = e.touches[0].clientY;
    };
    const onTouchMove = e => {
      if (startY.current === null) return;
      const el = scrollRef?.current;
      const atTop = el ? el.scrollTop === 0 : window.scrollY === 0;
      if (!atTop) { startY.current = null; return; }
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) { startY.current = null; return; }
      setProgress(Math.min(dy / THRESHOLD, 1));
      setPulling(dy >= THRESHOLD);
    };
    const onTouchEnd = () => {
      if (pulling) { onRefresh(); }
      setProgress(0);
      setPulling(false);
      startY.current = null;
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("touchend", onTouchEnd);
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [pulling, onRefresh, scrollRef]);

  return { progress, pulling };
}

function App() {
  const [data, setData] = useState(() => initData());
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("cleantrack_user")); } catch { return null; } });
  const login = (u) => { localStorage.setItem("cleantrack_user", JSON.stringify(u)); setUser(u); };
  const [lang, setLang] = useState(() => localStorage.getItem("cleantrack_lang") || "en");
  const { toasts, toast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const scrollRef = React.useRef(null);

  // Load from server on mount, then poll every 30s to sync across devices
  useEffect(() => { syncServerTime(); }, []);

  const doSync = useCallback(() => {
    setSyncing(true);
    fetchServerData().then(serverData => {
      if (serverData) {
        const { data: migrated, changed: migrationChanged } = applyMigrations(serverData);
        setData(prev => {
          const merged = { ...migrated };

          // Merge notifPrefs: server wins on conflicts (multi-device admin)
          // But if server has empty {} (got wiped by stale save), keep local copy
          const serverPrefs = migrated.notifPrefs || {};
          const localPrefs  = prev?.notifPrefs || {};
          if (Object.keys(serverPrefs).length === 0 && Object.keys(localPrefs).length > 0) {
            merged.notifPrefs = localPrefs; // server was wiped — restore from local
          } else {
            merged.notifPrefs = { ...localPrefs, ...serverPrefs }; // server wins on conflicts
          }

          // If server has a new reset_token, discard all local arrays and use server as-is
          const serverToken = migrated.reset_token || "";
          const localToken  = prev?.reset_token || "";
          const hardReset   = serverToken && serverToken !== localToken;

          if (!hardReset) {
            // Normal mode: union server + local so no records are ever lost across devices
            ["tasks","confirmations","approvals","supplyRequests","notifications","ratings","performanceRecords"].forEach(key => {
              if (prev && Array.isArray(prev[key]) && Array.isArray(merged[key])) {
                const serverIds = new Set(merged[key].map(x => x.id));
                const localOnly = prev[key].filter(x => x.id && !serverIds.has(x.id));
                if (localOnly.length > 0) merged[key] = [...merged[key], ...localOnly];
              }
            });
          }
          // (hard reset: merged already equals server data — local cache fully replaced)

          // Preserve local read-marks — don't reset to unread on sync
          if (prev && Array.isArray(prev.notifications) && Array.isArray(merged.notifications)) {
            const localReadIds = new Set(prev.notifications.filter(n => n.read).map(n => n.id));
            merged.notifications = merged.notifications.map(n =>
              localReadIds.has(n.id) ? { ...n, read: true } : n
            );
          }

          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          // If migration added missing fields (e.g. schedule templates), push back to server
          if (migrationChanged) {
            fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: merged }) }).catch(() => {});
          }
          return merged;
        });
      }
    }).finally(() => setSyncing(false));
  }, []);

  useEffect(() => {
    doSync();
    const interval = setInterval(doSync, 30000);
    // Sync immediately when app comes back to foreground
    const onVisible = () => { if (document.visibilityState === "visible") doSync(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(interval); document.removeEventListener("visibilitychange", onVisible); };
  }, [doSync]);

  const { progress, pulling } = usePullToRefresh(useCallback(() => {
    doSync();
    toast("↻ Refreshed", "ok");
  }, [doSync]), scrollRef);

  const toggleLang = useCallback(() => {
    const next = lang === "en" ? "ar" : "en";
    setLang(next);
    localStorage.setItem("cleantrack_lang", next);
  }, [lang]);

  const t = useCallback((key, ...args) => {
    const s = STRINGS[lang] || STRINGS.en;
    const val = s[key] ?? STRINGS.en[key] ?? key;
    return typeof val === "function" ? val(...args) : val;
  }, [lang]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !user) return;
    const registerPush = async () => {
      try {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
        const reg = await navigator.serviceWorker.ready;
        const res = await fetch("/api/vapid-public-key");
        if (!res.ok) return;
        const { key } = await res.json();
        // Only auto-register if permission already granted (don't prompt without user gesture)
        if (Notification.permission !== "granted") return;
        // Always force fresh subscription — stale subs cause silent failures
        let sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe().catch(() => {});
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) });
        if (!sub) return;
        await fetch("/api/subscribe", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscription: sub, role: user.role }),
        });
        console.log("🔔 Push subscription refreshed for role:", user.role);
      } catch (e) { console.error("Push registration failed:", e); }
    };
    registerPush();
  }, [user]);


  // Auto-update: check for new SW every 30s + on tab focus/visibility, reload instantly when found
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const check = () => {
      navigator.serviceWorker.getRegistration().then(reg => { if (reg) reg.update(); });
    };
    // Reload when new SW takes control (via controllerchange or postMessage from SW activate)
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload());
    navigator.serviceWorker.addEventListener("message", e => {
      if (e.data?.type === "SW_UPDATED") window.location.reload();
    });
    // Check periodically
    const interval = setInterval(check, 30 * 1000);
    // Check whenever the user returns to the tab
    const onVisible = () => { if (document.visibilityState === "visible") check(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
    };
  }, []);

  // Geofence — report location to server every 2 min; server detects crossing and sends push
  useEffect(() => {
    if (!user) return;
    if (!navigator.geolocation) return;

    const reportLocation = () => {
      navigator.geolocation.getCurrentPosition(
        pos => {
          fetch("/api/location", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: user.id,
              userName: user.name,
              role: user.role,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          }).catch(() => {});
        },
        () => {}, // GPS denied — silent
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    };

    reportLocation(); // report immediately on login / app open

    // Report every hour while app is open
    const id = setInterval(reportLocation, 60 * 60 * 1000);

    // Also report whenever user brings the app back to foreground (screen unlock, tab switch, etc.)
    const onVisible = () => { if (document.visibilityState === "visible") reportLocation(); };
    document.addEventListener("visibilitychange", onVisible);

    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [user]);

  const isRatePage = window.location.pathname === "/rate" || window.location.pathname === "/rate/";

  const pullIndicator = React.createElement("div", {
    style: {
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 9999,
      display: "flex", alignItems: "center", justifyContent: "center",
      height: 52,
      transform: `translateY(${(progress * 52) - 52}px)`,
      transition: progress === 0 ? "transform 0.3s ease" : "none",
      background: "#d90b2c", color: "#fff",
      fontSize: 13, fontWeight: 700, gap: 8,
      borderBottomLeftRadius: 16, borderBottomRightRadius: 16,
      pointerEvents: "none",
    }
  },
    React.createElement("span", {
      style: { display: "inline-block", transition: "transform 0.2s", transform: pulling ? "rotate(180deg)" : `rotate(${progress * 180}deg)` }
    }, syncing ? "↻" : "↓"),
    syncing ? "Refreshing…" : pulling ? "Release to refresh" : "Pull to refresh"
  );

  if (isRatePage) {
    return React.createElement("div", {},
      React.createElement(RatingsPage, { data, setData, toast, t, lang, toggleLang }),
      React.createElement(Toast, { toasts })
    );
  }

  if (!user) {
    return React.createElement("div", {},
      React.createElement(EmailVerifyPage, { onLogin: login, t, lang, toggleLang }),
      React.createElement(Toast, { toasts })
    );
  }

  const handleLogout = () => { localStorage.removeItem("cleantrack_user"); setUser(null); };

  // Both admin and manager use AdminPage — isAdmin controls extra tabs visibility
  if (user.role === "admin" || user.role === "manager") {
    return React.createElement("div", {},
      pullIndicator,
      React.createElement(AdminPage, { data, user, setData, toast, onLogout: handleLogout, t, lang, toggleLang, scrollRef, isAdmin: user.role === "admin" }),
      React.createElement(Toast, { toasts })
    );
  }

  return React.createElement("div", {},
    pullIndicator,
    React.createElement(OfficeBoyPage, { data, user, setData, toast, onLogout: handleLogout, t, lang, toggleLang, scrollRef }),
    React.createElement(Toast, { toasts })
  );
}

// ═══════════════════════════════════════════════
// MOUNT
// ═══════════════════════════════════════════════
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));
