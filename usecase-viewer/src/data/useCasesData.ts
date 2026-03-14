// =====================================================
// بيانات حالات الاستخدام لمنصة منازل
// Manazil Platform Use Case Data
// =====================================================

export interface UseCase {
  code: string;
  name: string;
  description: string;
  relationships: string;
  sequenceCode?: string;
  sequenceDescription?: string;
  activityCode?: string;
  activityDescription?: string;
}

export interface ActorData {
  id: string;
  code: string;
  nameAr: string;
  description: string;
  useCases: UseCase[];
  relatedActors?: string[];
}

export interface OverviewUseCase {
  code: string;
  actor: string;
  name: string;
  relationship: string;
}

// ===================== الممثلون =====================

export const actors: ActorData[] = [
  // ===================== الضيف/المسافر =====================
  {
    id: "guest",
    code: "ACT-01",
    nameAr: "الضيف/المسافر",
    description: "المستخدم الذي يبحث عن عقارات ويُجري حجوزات قصيرة الأمد",
    relatedActors: ["المالك"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية المستخدم وإدارة الجلسة", relationships: "حالة أساسية لجميع الحالات الأخرى" },
      { code: "UC-Auth-02", name: "إنشاء حساب جديد", description: "تسجيل مستخدم جديد في النظام", relationships: "لا تتطلب تسجيل دخول" },
      { code: "UC-Auth-03", name: "استعادة كلمة المرور", description: "إعادة تعيين كلمة المرور المنسية", relationships: "لا تتطلب تسجيل دخول" },
      { code: "UC-Auth-04", name: "تسجيل الخروج", description: "إنهاء جلسة المستخدم", relationships: "include UC-Auth-01" },
      { code: "UC-G1-01", name: "عرض وتعديل الملف الشخصي", description: "إدارة المعلومات الشخصية للضيف", relationships: "include UC-Auth-01" },
      { code: "UC-G1-02", name: "إدارة طرق الدفع", description: "إضافة وحذف البطاقات الائتمانية", relationships: "include UC-Auth-01" },
      { code: "UC-G1-03", name: "رفع الوثائق الشخصية", description: "رفع جواز السفر أو الوثائق المطلوبة", relationships: "include UC-Auth-01" },
      { code: "UC-G2-01", name: "البحث الأساسي عن عقارات", description: "البحث بالموقع والتواريخ وعدد الضيوف", relationships: "include UC-G2-03" },
      { code: "UC-G2-02", name: "البحث بالخريطة التفاعلية", description: "استكشاف العقارات على خريطة جغرافية", relationships: "include UC-G2-01" },
      { code: "UC-G2-03", name: "عرض نتائج البحث", description: "عرض قائمة العقارات المطابقة", relationships: "" },
      { code: "UC-G2-04", name: "فرز وتصفية النتائج", description: "تطبيق معايير الفرز والتصفية", relationships: "include UC-G2-03" },
      { code: "UC-G2-05", name: "إضافة للمفضلة", description: "حفظ العقارات المفضلة", relationships: "include UC-Auth-01" },
      { code: "UC-G3-01", name: "عرض تفاصيل العقار", description: "عرض الصور والوصف والمرافق", relationships: "" },
      { code: "UC-G3-02", name: "عرض التسعير التفصيلي", description: "عرض تفصيل التكلفة الإجمالية", relationships: "" },
      { code: "UC-G3-03", name: "عرض التقييمات والمراجعات", description: "عرض تقييمات الضيوف السابقين", relationships: "include UC-G3-01" },
      { code: "UC-G3-04", name: "عرض تقويم التوفر", description: "عرض التواريخ المتاحة", relationships: "include UC-G3-01" },
      { code: "UC-G3-05", name: "عرض موقع العقار", description: "عرض الموقع على الخريطة", relationships: "include UC-G3-01" },
      { code: "UC-G4-01", name: "التحقق من التوفر وإجراء القفل", description: "قفل الوحدة مؤقتاً لإتمام الحجز", relationships: "include UC-Auth-01" },
      { code: "UC-G4-02", name: "إدخال بيانات الضيف", description: "إدخال المعلومات المطلوبة للحجز", relationships: "include UC-G4-01" },
      { code: "UC-G4-03", name: "مراجعة ملخص الحجز", description: "مراجعة التفاصيل قبل الدفع", relationships: "include UC-G4-02" },
      { code: "UC-G4-04", name: "معالجة الدفع", description: "تنفيذ عملية الدفع الإلكتروني", relationships: "include UC-G4-03" },
      { code: "UC-G4-05", name: "إنشاء سجل الحجز", description: "حفظ الحجز في قاعدة البيانات", relationships: "include UC-G4-04" },
      { code: "UC-G4-06", name: "تأكيد الحجز وإرسال الإشعار", description: "إرسال تأكيد للضيف والمالك", relationships: "include UC-G4-05" },
      { code: "UC-G5-01", name: "عرض لوحة حجوزاتي", description: "عرض جميع الحجوزات السابقة والحالية", relationships: "include UC-Auth-01" },
      { code: "UC-G5-02", name: "عرض تفاصيل حجز", description: "عرض تفاصيل حجز محدد", relationships: "include UC-G5-01" },
      { code: "UC-G5-03", name: "طلب تعديل الحجز", description: "طلب تغيير التواريخ أو التفاصيل", relationships: "include UC-G5-02, extend UC-G4-06" },
      { code: "UC-G5-04", name: "إلغاء الحجز", description: "إلغاء مع حساب الرسوم", relationships: "include UC-G5-02" },
      { code: "UC-G5-05", name: "طلب خدمات إضافية", description: "طلب خدمات ما قبل الوصول", relationships: "include UC-G5-02" },
      { code: "UC-G6-01", name: "استلام طلب التقييم", description: "إشعار تلقائي بعد الإقامة", relationships: "include UC-Auth-01" },
      { code: "UC-G6-02", name: "إضافة تقييم ومراجعة", description: "كتابة التقييم والمراجعة", relationships: "include UC-G6-01" },
      { code: "UC-G6-03", name: "التحقق من أهلية التقييم", description: "التأكد من إكمال الإقامة", relationships: "include UC-G6-02" },
      { code: "UC-G7-01", name: "استخدام مخطط الرحلات الذكي", description: "إنشاء خطة رحلة مخصصة", relationships: "include UC-Auth-01" },
      { code: "UC-G7-02", name: "التفاعل مع شات بوت ساعد", description: "البحث المحادثي عن فنادق", relationships: "include UC-Auth-01, include UC-G2-01" },
      { code: "UC-G7-03", name: "البحث الدلالي المتقدم", description: "البحث باللغة الطبيعية", relationships: "include UC-G2-01" },
      { code: "UC-G8-01", name: "كسب نقاط الولاء", description: "الحصول على النقاط بعد الإقامة", relationships: "include UC-Auth-01" },
      { code: "UC-G8-02", name: "عرض رصيد النقاط", description: "عرض رصيد وسجل النقاط", relationships: "include UC-Auth-01" },
      { code: "UC-G8-03", name: "استبدال النقاط", description: "استخدام النقاط كخصم", relationships: "include UC-Auth-01, include UC-G4-04" },
    ],
  },
  // ===================== المالك/صاحب العقار =====================
  {
    id: "owner",
    code: "ACT-02",
    nameAr: "المالك/صاحب العقار",
    description: "مالك العقار الذي يُدرج عقاراته ويُدير حجوزاتها",
    relatedActors: ["مختص الشركاء", "الضيف/المسافر", "المستأجر", "المسؤول المالي"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية المالك", relationships: "حالة أساسية" },
      { code: "UC-H1-01", name: "تقديم طلب التسجيل كمالك", description: "تسجيل مالك جديد في النظام", relationships: "actor:مختص الشركاء" },
      { code: "UC-H1-02", name: "رفع الوثائق الرسمية", description: "رفع السجل التجاري والتراخيص", relationships: "include UC-H1-01" },
      { code: "UC-H1-03", name: "عرض حالة الحساب", description: "متابعة حالة طلب التسجيل", relationships: "include UC-Auth-01" },
      { code: "UC-H1-04", name: "إدارة الملف الشخصي للمنشأة", description: "تحديث وصف المنشأة والشعار", relationships: "include UC-Auth-01" },
      { code: "UC-H2-01", name: "إنشاء إدراج عقار جديد", description: "إضافة عقار للمنصة", relationships: "include UC-Auth-01, actor:مختص الشركاء" },
      { code: "UC-H2-02", name: "إضافة معلومات العقار الأساسية", description: "إدخال الاسم والنوع والموقع", relationships: "include UC-H2-01" },
      { code: "UC-H2-03", name: "إضافة وصف العقار والمرافق", description: "كتابة الوصف واختيار المرافق", relationships: "include UC-H2-01" },
      { code: "UC-H2-04", name: "رفع الصور والفيديوهات", description: "إضافة المحتوى المرئي للعقار", relationships: "include UC-H2-01" },
      { code: "UC-H2-05", name: "إدارة وحدات/غرف العقار", description: "إضافة الغرف أو الشقق", relationships: "include UC-H2-01" },
      { code: "UC-H2-06", name: "تعديل إدراج عقار", description: "تحديث معلومات عقار موجود", relationships: "include UC-Auth-01" },
      { code: "UC-H2-07", name: "إخفاء/نشر عقار", description: "التحكم في ظهور العقار", relationships: "include UC-Auth-01" },
      { code: "UC-H3-01", name: "إدارة تقويم التوفر", description: "تحديد التواريخ المتاحة", relationships: "include UC-Auth-01, include UC-H2-01" },
      { code: "UC-H3-02", name: "تحديد السعر الأساسي", description: "تحديد السعر الليلي أو الشهري", relationships: "include UC-Auth-01, include UC-H2-01" },
      { code: "UC-H3-03", name: "تطبيق قواعد الأسعار المتقدمة", description: "أسعار العطلات والخصومات", relationships: "include UC-H3-02" },
      { code: "UC-H3-04", name: "إدارة سياسات العقار", description: "سياسات الإلغاء وقواعد المنزل", relationships: "include UC-Auth-01, include UC-H2-01" },
      { code: "UC-H4-01", name: "عرض لوحة الحجوزات", description: "ملخص الحجوزات الجديدة والحالية", relationships: "include UC-Auth-01" },
      { code: "UC-H4-02", name: "استلام إشعار بحجز جديد", description: "إشعار فوري عند وصول حجز", relationships: "include UC-H4-01" },
      { code: "UC-H4-03", name: "قبول/رفض طلب حجز", description: "الموافقة على طلبات الحجز", relationships: "include UC-H4-01, actor:الضيف/المسافر" },
      { code: "UC-H4-04", name: "عرض تفاصيل حجز", description: "عرض معلومات الضيف والتواريخ", relationships: "include UC-H4-01" },
      { code: "UC-H4-05", name: "طباعة قائمة الوصول", description: "إنشاء قائمة الوصول اليومية", relationships: "include UC-H4-01" },
      { code: "UC-H5-01", name: "إعداد معلومات الحساب البنكي", description: "إدخال بيانات التحويل المالي", relationships: "include UC-Auth-01, actor:المسؤول المالي" },
      { code: "UC-H5-02", name: "عرض تقارير الأرباح", description: "عرض الإيرادات والعمولات", relationships: "include UC-Auth-01" },
      { code: "UC-H5-03", name: "عرض سجل التحويلات", description: "تاريخ التحويلات المالية", relationships: "include UC-Auth-01, actor:المسؤول المالي" },
      { code: "UC-H6-01", name: "التواصل مع الضيوف", description: "المراسلة مع الضيوف", relationships: "include UC-Auth-01, actor:الضيف/المسافر" },
      { code: "UC-H6-02", name: "الرد على التقييمات", description: "كتابة رد على تقييمات الضيوف", relationships: "include UC-Auth-01, actor:الضيف/المسافر" },
      { code: "UC-H7-01", name: "عرض لوحة التحليلات", description: "عرض مؤشرات الأداء", relationships: "include UC-Auth-01" },
      { code: "UC-H8-01", name: "إدارة طلبات الإيجار", description: "استقبال وقبول طلبات المستأجرين", relationships: "include UC-Auth-01, actor:المستأجر" },
      { code: "UC-H8-02", name: "إنشاء وإدارة عقود الإيجار", description: "إنشاء عقود من قوالب", relationships: "include UC-H8-01, actor:المستأجر" },
      { code: "UC-H8-03", name: "عرض دليل المستأجرين", description: "قائمة المستأجرين الحاليين والسابقين", relationships: "include UC-Auth-01" },
      { code: "UC-H9-01", name: "إدارة طلبات الصيانة", description: "نظام تذاكر الصيانة", relationships: "include UC-Auth-01, actor:المستأجر" },
      { code: "UC-H9-02", name: "إدارة عمليات الانتقال", description: "إدارة استلام وتسليم الوحدات", relationships: "include UC-Auth-01, actor:المستأجر" },
      { code: "UC-H10-01", name: "تتبع مصروفات العقار", description: "تسجيل وتصنيف المصروفات", relationships: "include UC-Auth-01" },
      { code: "UC-H10-02", name: "إدارة الوديعة الأمنية", description: "إدارة دورة حياة الوديعة", relationships: "include UC-Auth-01, actor:المستأجر, actor:المسؤول المالي" },
      { code: "UC-H10-03", name: "إنشاء التقارير الإيجارية", description: "تقارير كشف الإيجار والأرباح", relationships: "include UC-Auth-01" },
      { code: "UC-H11-01", name: "إنشاء حسابات الموظفين", description: "إضافة موظفين بصلاحيات محدودة", relationships: "include UC-Auth-01" },
    ],
  },
  // ===================== المستأجر =====================
  {
    id: "tenant",
    code: "ACT-03",
    nameAr: "المستأجر",
    description: "المستخدم الذي يبحث عن عقارات للإيجار طويل الأمد",
    relatedActors: ["المالك", "المسؤول المالي"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية المستأجر", relationships: "حالة أساسية" },
      { code: "UC-T1-01", name: "إنشاء حساب جديد", description: "تسجيل مستأجر جديد", relationships: "" },
      { code: "UC-T1-02", name: "تقديم طلب إيجار", description: "تقديم طلب لعقار إيجار طويل الأمد", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-T1-03", name: "إدارة الملف الشخصي", description: "تحديث المعلومات الشخصية", relationships: "include UC-Auth-01" },
      { code: "UC-T2-01", name: "مراجعة العقد والتوقيع", description: "مراجعة عقد الإيجار والتوقيع إلكترونياً", relationships: "include UC-Auth-01" },
      { code: "UC-T2-02", name: "الوصول للعقد والوثائق", description: "عرض وتحميل العقد والمستندات", relationships: "include UC-Auth-01, include UC-T2-01" },
      { code: "UC-T3-01", name: "دفع الإيجار الشهري", description: "سداد الإيجار عبر البوابة الإلكترونية", relationships: "include UC-Auth-01, include UC-T2-01, actor:المسؤول المالي" },
      { code: "UC-T3-02", name: "دفع الوديعة الأمنية", description: "سداد الوديعة المطلوبة", relationships: "include UC-Auth-01, include UC-T2-01" },
      { code: "UC-T3-03", name: "دفع الرسوم الإضافية", description: "سداد أي رسوم أخرى", relationships: "include UC-Auth-01, include UC-T2-01" },
      { code: "UC-T3-04", name: "عرض سجل المدفوعات", description: "عرض تاريخ جميع المدفوعات", relationships: "include UC-Auth-01" },
      { code: "UC-T4-01", name: "تقديم طلب صيانة", description: "إنشاء طلب صيانة مع وصف وصور", relationships: "include UC-Auth-01, include UC-T2-01, actor:المالك" },
      { code: "UC-T4-02", name: "تتبع حالة طلب الصيانة", description: "متابعة حالة الطلب", relationships: "include UC-T4-01" },
      { code: "UC-T4-03", name: "التواصل مع المالك", description: "المراسلة مع المالك", relationships: "include UC-Auth-01, include UC-T2-01, actor:المالك" },
      { code: "UC-T5-01", name: "البحث عن عقارات للإيجار", description: "البحث عن عقارات إيجار طويل الأمد", relationships: "include UC-T5-02" },
      { code: "UC-T5-02", name: "عرض تفاصيل عقار إيجار", description: "عرض معلومات عقار الإيجار", relationships: "" },
      { code: "UC-T5-03", name: "إضافة عقار للمفضلة", description: "حفظ عقارات الإيجار المفضلة", relationships: "include UC-Auth-01" },
    ],
  },
  // ===================== مختص الشركاء =====================
  {
    id: "partners",
    code: "ACT-04",
    nameAr: "مختص الشركاء",
    description: "موظف المنصة المسؤول عن التحقق من الملاك وإدارة جودة المحتوى",
    relatedActors: ["المالك", "الضيف/المسافر"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية مختص الشركاء", relationships: "حالة أساسية" },
      { code: "UC-P1-01", name: "عرض لوحة العمل والمهام", description: "عرض ملخص المهام المعلقة", relationships: "include UC-Auth-01" },
      { code: "UC-P1-02", name: "عرض الإحصائيات السريعة", description: "عرض عدد الملاك المعتمدين", relationships: "include UC-P1-01" },
      { code: "UC-P2-01", name: "عرض قائمة طلبات التسجيل", description: "عرض طلبات الملاك المعلقة", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-P2-02", name: "مراجعة طلب تسجيل", description: "عرض معلومات ووثائق المالك", relationships: "include UC-P2-01, actor:المالك" },
      { code: "UC-P2-03", name: "قبول طلب التسجيل", description: "الموافقة على طلب المالك", relationships: "include UC-P2-02, actor:المالك" },
      { code: "UC-P2-04", name: "رفض طلب التسجيل", description: "رفض طلب مع تحديد السبب", relationships: "include UC-P2-02, extend UC-P2-05, actor:المالك" },
      { code: "UC-P2-05", name: "تحديد سبب الرفض", description: "كتابة سبب الرفض", relationships: "include UC-P2-04" },
      { code: "UC-P2-06", name: "تفعيل حساب المالك", description: "تغيير حالة الحساب إلى نشط", relationships: "include UC-P2-03" },
      { code: "UC-P2-07", name: "إرسال إشعار بالقرار", description: "إرسال نتيجة المراجعة للمالك", relationships: "include UC-P2-03, include UC-P2-04, actor:المالك" },
      { code: "UC-P3-01", name: "البحث عن عقار", description: "البحث في عقارات المنصة", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-P3-02", name: "عرض العقارات المبلغة", description: "عرض العقارات المبلغ عنها", relationships: "include UC-Auth-01, actor:الضيف/المسافر" },
      { code: "UC-P3-03", name: "إخفاء عقار مخالف", description: "إخفاء عقار مؤقتاً", relationships: "include UC-P3-02, actor:المالك" },
      { code: "UC-P3-04", name: "تعديل عقار", description: "تصحيح معلومات عقار", relationships: "include UC-P3-01, actor:المالك" },
      { code: "UC-P3-05", name: "حذف عقار", description: "إزالة عقار مخالف", relationships: "include UC-P3-02, actor:المالك" },
      { code: "UC-P3-06", name: "إرسال إشعار للمالك بالإجراء", description: "إبلاغ المالك بالإجراء المتخذ", relationships: "include UC-P3-03, include UC-P3-05, actor:المالك" },
      { code: "UC-P4-01", name: "البحث عن حساب مالك", description: "الوصول لملف مالك معين", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-P4-02", name: "عرض سجل المخالفات", description: "عرض تاريخ المخالفات", relationships: "include UC-P4-01, actor:المالك" },
      { code: "UC-P4-03", name: "إصدار تحذير", description: "تحذير المالك رسمياً", relationships: "include UC-P4-01, actor:المالك" },
      { code: "UC-P4-04", name: "تعليق حساب مالك", description: "تعطيل الحساب مؤقتاً", relationships: "include UC-P4-01, actor:المالك" },
      { code: "UC-P4-05", name: "حظر حساب مالك", description: "إغلاق الحساب نهائياً", relationships: "include UC-P4-01, actor:المالك" },
    ],
  },
  // ===================== مختص الدعم والنزاعات =====================
  {
    id: "support",
    code: "ACT-05",
    nameAr: "مختص الدعم والنزاعات",
    description: "موظف المنصة المسؤول عن تذاكر الدعم وحل النزاعات",
    relatedActors: ["الضيف/المسافر", "المالك", "المستأجر", "المسؤول المالي", "مدير النظام"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية مختص الدعم", relationships: "حالة أساسية" },
      { code: "UC-S1-01", name: "عرض لوحة الدعم", description: "عرض ملخص حالة التذاكر", relationships: "include UC-Auth-01" },
      { code: "UC-S1-02", name: "عرض قائمة التذاكر", description: "عرض جميع التذاكر مع الفرز", relationships: "include UC-Auth-01" },
      { code: "UC-S2-01", name: "عرض تفاصيل تذكرة", description: "عرض محتوى التذكرة والمحادثات", relationships: "include UC-S1-02" },
      { code: "UC-S2-02", name: "تعيين تذكرة", description: "تعيين التذكرة للنفس أو لآخر", relationships: "include UC-S2-01" },
      { code: "UC-S2-03", name: "الرد على المستخدم", description: "إرسال رد داخل التذكرة", relationships: "include UC-S2-01" },
      { code: "UC-S2-04", name: "إضافة ملاحظة داخلية", description: "كتابة ملاحظات للفريق", relationships: "include UC-S2-01" },
      { code: "UC-S2-05", name: "تغيير حالة التذكرة", description: "تحديث حالة التذكرة", relationships: "include UC-S2-01" },
      { code: "UC-S2-06", name: "تصعيد التذكرة", description: "نقل التذكرة لدور أعلى", relationships: "include UC-S2-01, actor:المسؤول المالي, actor:مدير النظام" },
      { code: "UC-S3-01", name: "إنشاء نزاع رسمي", description: "تحويل تذكرة إلى نزاع", relationships: "include UC-S2-01" },
      { code: "UC-S3-02", name: "عرض واجهة النزاع", description: "عرض معلومات النزاع والأدلة", relationships: "include UC-S3-01" },
      { code: "UC-S3-03", name: "التواصل المنفصل مع الأطراف", description: "التواصل مع كل طرف على حدة", relationships: "include UC-S3-02, actor:الضيف/المسافر, actor:المالك" },
      { code: "UC-S3-04", name: "اتخاذ قرار - استرداد أموال", description: "إصدار قرار باسترداد الأموال", relationships: "include UC-S3-02, actor:المسؤول المالي" },
      { code: "UC-S3-05", name: "اتخاذ قرار - رفض المطالبة", description: "إغلاق النزاع لصالح المالك", relationships: "include UC-S3-02, actor:المالك" },
      { code: "UC-S3-06", name: "اتخاذ قرار - قسيمة ائتمان", description: "إصدار قسيمة للضيف", relationships: "include UC-S3-02, actor:الضيف/المسافر" },
      { code: "UC-S3-07", name: "توثيق القرار", description: "تسجيل القرار وسببه", relationships: "include UC-S3-04, include UC-S3-05, include UC-S3-06" },
      { code: "UC-S3-08", name: "إرسال إشعار بالقرار", description: "إبلاغ الطرفين بالنتيجة", relationships: "include UC-S3-07, actor:الضيف/المسافر, actor:المالك" },
      { code: "UC-S4-01", name: "البحث عن مستخدم", description: "الوصول لملف مستخدم", relationships: "include UC-Auth-01" },
      { code: "UC-S4-02", name: "عرض سجل المستخدم", description: "عرض حجوزات وتذاكر المستخدم", relationships: "include UC-S4-01" },
      { code: "UC-S4-03", name: "المساعدة في إجراءات محدودة", description: "تأكيد البريد دون تعديل بيانات", relationships: "include UC-S4-01" },
    ],
  },
  // ===================== المسؤول المالي =====================
  {
    id: "financial",
    code: "ACT-06",
    nameAr: "المسؤول المالي",
    description: "موظف المنصة المسؤول عن الإدارة المالية والمدفوعات",
    relatedActors: ["المالك", "مختص الدعم والنزاعات", "مدير النظام"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية المسؤول المالي", relationships: "حالة أساسية" },
      { code: "UC-F1-01", name: "عرض لوحة المؤشرات المالية", description: "عرض إجمالي المعاملات والإيرادات", relationships: "include UC-Auth-01" },
      { code: "UC-F1-02", name: "عرض إجمالي حجم المعاملات GTV", description: "عرض إجمالي قيمة المعاملات", relationships: "include UC-F1-01" },
      { code: "UC-F1-03", name: "عرض إيرادات المنصة", description: "عرض إجمالي العمولات", relationships: "include UC-F1-01" },
      { code: "UC-F1-04", name: "عرض المدفوعات المستحقة", description: "عرض المبالغ المستحقة للملاك", relationships: "include UC-F1-01, actor:المالك" },
      { code: "UC-F1-05", name: "عرض المعاملات الفاشلة", description: "عرض حالات الفشل أو الاسترداد", relationships: "include UC-F1-01" },
      { code: "UC-F1-06", name: "عرض التنبيهات المالية", description: "عرض تنبيهات الحالات العاجلة", relationships: "include UC-F1-01" },
      { code: "UC-F2-01", name: "عرض سجل المعاملات", description: "عرض جميع المعاملات مع البحث", relationships: "include UC-Auth-01" },
      { code: "UC-F2-02", name: "تصفية المعاملات", description: "تصفية حسب الحالة والتاريخ", relationships: "include UC-F2-01" },
      { code: "UC-F2-03", name: "عرض تفاصيل معاملة", description: "عرض تفاصيل معاملة محددة", relationships: "include UC-F2-01" },
      { code: "UC-F2-04", name: "تنفيذ استرداد يدوي", description: "استرداد كامل أو جزئي", relationships: "include UC-Auth-01, actor:مختص الدعم والنزاعات" },
      { code: "UC-F3-01", name: "جدولة المدفوعات للملاك", description: "تجميع المبالغ المستحقة", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-F3-02", name: "عرض قائمة المدفوعات المستحقة", description: "عرض التحويلات المجدولة", relationships: "include UC-F3-01" },
      { code: "UC-F3-03", name: "مراجعة وتنفيذ الدفع", description: "تنفيذ التحويلات البنكية", relationships: "include UC-F3-01, actor:المالك" },
      { code: "UC-F3-04", name: "إدارة حالات فشل التحويل", description: "إعادة المحاولة أو التواصل مع المالك", relationships: "include UC-F3-03, actor:المالك" },
      { code: "UC-F4-01", name: "إدارة نسبة العمولة الافتراضية", description: "تعديل نسبة العمولة", relationships: "include UC-Auth-01, actor:مدير النظام" },
      { code: "UC-F4-02", name: "تعيين عمولات مخصصة", description: "عمولات خاصة لمالكين محددين", relationships: "include UC-Auth-01, actor:المالك" },
      { code: "UC-F4-03", name: "إدارة الرسوم الخدمية", description: "إدارة رسوم المنصة الإضافية", relationships: "include UC-Auth-01" },
      { code: "UC-F5-01", name: "إنشاء تقرير إيرادات", description: "تقرير شهري أو ربع سنوي", relationships: "include UC-Auth-01" },
      { code: "UC-F5-02", name: "إنشاء تقرير عمولات", description: "تقرير تفصيلي للعمولات", relationships: "include UC-F5-01, actor:المالك" },
      { code: "UC-F5-03", name: "إنشاء تقرير ضريبي", description: "تقرير للأغراض الضريبية", relationships: "include UC-F5-01" },
      { code: "UC-F5-04", name: "إنشاء فواتير المالكين", description: "فواتير تلقائية للملاك", relationships: "include UC-Auth-01, actor:المالك" },
    ],
  },
  // ===================== مدير النظام =====================
  {
    id: "admin",
    code: "ACT-07",
    nameAr: "مدير النظام",
    description: "المسؤول عن إدارة النظام وإعداداته وصلاحيات المستخدمين",
    relatedActors: ["مختص الشركاء", "مختص الدعم والنزاعات", "المسؤول المالي"],
    useCases: [
      { code: "UC-Auth-01", name: "تسجيل الدخول", description: "المصادقة على هوية مدير النظام", relationships: "حالة أساسية" },
      { code: "UC-A1-01", name: "إدارة حسابات الفريق الداخلي", description: "إنشاء وتعديل وحذف حسابات الموظفين", relationships: "include UC-Auth-01, actor:مختص الشركاء, actor:مختص الدعم والنزاعات, actor:المسؤول المالي" },
      { code: "UC-A1-02", name: "إنشاء حساب موظف جديد", description: "إضافة موظف جديد للفريق", relationships: "include UC-A1-01" },
      { code: "UC-A1-03", name: "تعديل حساب موظف", description: "تحديث معلومات الموظف", relationships: "include UC-A1-01" },
      { code: "UC-A1-04", name: "تعطيل حساب موظف", description: "إيقاف صلاحيات الموظف", relationships: "include UC-A1-01" },
      { code: "UC-A1-05", name: "إدارة الأدوار", description: "تعريف أدوار النظام", relationships: "include UC-Auth-01" },
      { code: "UC-A1-06", name: "تعيين صلاحيات الدور", description: "تحديد صلاحيات كل دور", relationships: "include UC-A1-05" },
      { code: "UC-A2-01", name: "إدارة السياسات العامة", description: "تعديل شروط الخدمة وسياسة الخصوصية", relationships: "include UC-Auth-01" },
      { code: "UC-A2-02", name: "تعديل شروط الخدمة", description: "تحديث نص شروط الخدمة", relationships: "include UC-A2-01" },
      { code: "UC-A2-03", name: "تعديل سياسة الخصوصية", description: "تحديث نص سياسة الخصوصية", relationships: "include UC-A2-01" },
      { code: "UC-A2-04", name: "إدارة قوالب الإشعارات", description: "تعديل قوالب البريد والرسائل", relationships: "include UC-Auth-01" },
      { code: "UC-A2-05", name: "إدارة قوالب البريد الإلكتروني", description: "تعديل قوالب الإيميلات التلقائية", relationships: "include UC-A2-04" },
      { code: "UC-A3-01", name: "عرض لوحة التحكم الشاملة", description: "عرض نظرة عامة على المنصة", relationships: "include UC-Auth-01" },
      { code: "UC-A3-02", name: "عرض عدد المستخدمين النشطين", description: "عرض إحصائيات المستخدمين", relationships: "include UC-A3-01" },
      { code: "UC-A3-03", name: "عرض الحجوزات اليومية", description: "عرض إحصائيات الحجوزات", relationships: "include UC-A3-01" },
      { code: "UC-A3-04", name: "عرض سجل النشاطات", description: "عرض سجل جميع الإجراءات", relationships: "include UC-Auth-01" },
      { code: "UC-A4-01", name: "إدارة قاعدة المعرفة للذكاء الاصطناعي", description: "إدارة بيانات RAG", relationships: "include UC-Auth-01" },
      { code: "UC-A4-02", name: "إعادة فهرسة البيانات", description: "تحديث متجهات البحث الدلالي", relationships: "include UC-A4-01" },
      { code: "UC-A4-03", name: "تحديث وثائق السياسات", description: "تحديث مستندات السياسات للـ AI", relationships: "include UC-A4-01" },
      { code: "UC-A4-04", name: "تطبيق سياسات الأمان", description: "تعريف سياسات RLS", relationships: "include UC-Auth-01" },
      { code: "UC-A4-05", name: "تدقيق سياسات RLS", description: "اختبار سياسات الأمان", relationships: "include UC-A4-04" },
      { code: "UC-A4-06", name: "مراجعة سجلات الأمان", description: "عرض سجلات الأمان والامتثال", relationships: "include UC-Auth-01" },
    ],
  },
];

// ===================== بيانات المنظور العام =====================
export const overviewUseCases: OverviewUseCase[] = [
  { code: "UC-AUTH", actor: "جميع الممثلين", name: "تسجيل الدخول", relationship: "حالة أساسية" },
  { code: "UC-G-01", actor: "الضيف/المسافر", name: "البحث عن عقارات", relationship: "include UC-AUTH" },
  { code: "UC-G-02", actor: "الضيف/المسافر", name: "إجراء حجز", relationship: "include UC-AUTH, include UC-G-01" },
  { code: "UC-G-03", actor: "الضيف/المسافر", name: "إدارة الحجوزات", relationship: "include UC-AUTH" },
  { code: "UC-G-04", actor: "الضيف/المسافر", name: "التقييم والمراجعات", relationship: "include UC-AUTH, include UC-G-03" },
  { code: "UC-G-05", actor: "الضيف/المسافر", name: "التفاعل مع المساعد الذكي", relationship: "include UC-AUTH" },
  { code: "UC-H-01", actor: "المالك", name: "إدارة العقارات", relationship: "include UC-AUTH" },
  { code: "UC-H-02", actor: "المالك", name: "إدارة الحجوزات", relationship: "include UC-AUTH" },
  { code: "UC-H-03", actor: "المالك", name: "الإدارة المالية", relationship: "include UC-AUTH" },
  { code: "UC-H-04", actor: "المالك", name: "إدارة المستأجرين", relationship: "include UC-AUTH, include UC-H-01" },
  { code: "UC-T-01", actor: "المستأجر", name: "تقديم طلب إيجار", relationship: "include UC-AUTH" },
  { code: "UC-T-02", actor: "المستأجر", name: "إدارة عقد الإيجار", relationship: "include UC-AUTH" },
  { code: "UC-T-03", actor: "المستأجر", name: "دفع الإيجار", relationship: "include UC-AUTH, include UC-T-02" },
  { code: "UC-T-04", actor: "المستأجر", name: "طلب الصيانة", relationship: "include UC-AUTH, include UC-T-02" },
  { code: "UC-P-01", actor: "مختص الشركاء", name: "التحقق من الملاك", relationship: "include UC-AUTH" },
  { code: "UC-P-02", actor: "مختص الشركاء", name: "إدارة جودة المحتوى", relationship: "include UC-AUTH, include UC-P-01" },
  { code: "UC-S-01", actor: "مختص الدعم", name: "إدارة التذاكر", relationship: "include UC-AUTH" },
  { code: "UC-S-02", actor: "مختص الدعم", name: "حل النزاعات", relationship: "include UC-AUTH, include UC-S-01" },
  { code: "UC-F-01", actor: "المسؤول المالي", name: "إدارة المعاملات المالية", relationship: "include UC-AUTH" },
  { code: "UC-F-02", actor: "المسؤول المالي", name: "إدارة المدفوعات للملاك", relationship: "include UC-AUTH, include UC-F-01" },
  { code: "UC-A-01", actor: "مدير النظام", name: "إدارة المستخدمين والصلاحيات", relationship: "include UC-AUTH" },
  { code: "UC-A-02", actor: "مدير النظام", name: "إدارة إعدادات النظام", relationship: "include UC-AUTH, include UC-A-01" },
];

// ===================== أسماء التبويبات =====================
export const tabNames = [
  { id: "overview", label: "نظرة عامة" },
  { id: "guest", label: "الضيف/المسافر" },
  { id: "owner", label: "المالك" },
  { id: "tenant", label: "المستأجر" },
  { id: "partners", label: "مختص الشركاء" },
  { id: "support", label: "مختص الدعم" },
  { id: "financial", label: "المسؤول المالي" },
  { id: "admin", label: "مدير النظام" },
  { id: "all", label: "المخطط الشامل" },
  { id: "sequence", label: "مخططات التسلسل" },
  { id: "activity", label: "مخططات الأنشطة" },
];
