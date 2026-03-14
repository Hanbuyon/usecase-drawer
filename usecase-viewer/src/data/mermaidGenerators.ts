import { type ActorData, type UseCase } from './useCasesData';

export function getDefaultSequenceDescription(uc: UseCase): string {
    if (uc.sequenceDescription) return uc.sequenceDescription;
    return `هذا المخطط يوضح المعالجة التسلسلية لعملية "${uc.name}". يبدأ التفاعل من المستخدم عبر واجهة النظام، ثم ينتقل الطلب إلى الخادم للتحقق والمعالجة، ويتواصل مع قاعدة البيانات لاختبار البيانات وإرجاع النتيجة. يوضح المخطط مسارين محتملين (نجاح أو فشل العملية) باستخدام الإطار المنطقي (alt).`;
}

export function getDefaultSequenceDiagram(actor: ActorData, uc: UseCase): string {
    if (uc.sequenceCode) return uc.sequenceCode;

    // Check if there are other actors involved in the relationships
    let relatedActorsStr = '';
    const rels = uc.relationships.split(',').map(s => s.trim());
    for (const r of rels) {
        if (r.startsWith('actor:')) {
            const relatedName = r.split(':')[1].trim();
            relatedActorsStr += `    actor R as ${relatedName}\n`;
        }
    }

    return `sequenceDiagram
    autonumber
    
    actor U as ${actor.nameAr}
${relatedActorsStr ? relatedActorsStr : ''}    participant UI as واجهة النظام
    participant API as الخادم (API)
    participant DB as قاعدة البيانات

    %% تفاعل البداية
    U->>UI: طلب إجراء "${uc.name}"
    activate UI
    
    %% إرسال الطلب للخادم
    UI->>API: تمرير الطلب والبيانات
    activate API
    
    %% معالجة داخلية (Self-Call)
    API->>API: التحقق من صحة البيانات
    
    %% استعلام قواعد البيانات
    API->>DB: استعلام / حفظ البيانات
    activate DB
    DB-->>API: إرجاع النتيجة
    deactivate DB

    alt في حالة النجاح (البيانات صحيحة)
        API-->>UI: تأكيد العملية بنجاح
        UI-->>U: عرض رسالة النجاح
${relatedActorsStr ? `        API-->>R: إرسال إشعار\n` : ''}    else في حالة الفشل (البيانات خاطئة)
        API-->>UI: رسالة خطأ (بيانات غير صالحة)
        UI-->>U: إظهار تنبيه بالخطأ للمستخدم
    end

    deactivate API
    deactivate UI
`;
}

export function getDefaultActivityDescription(uc: UseCase): string {
    if (uc.activityDescription) return uc.activityDescription;
    return `يوضح مخطط الأنشطة هذا مسار تدفق العمليات لمنظور وظيفة "${uc.name}". يبدأ المخطط من النقطة الأولية وينتقل عبر الإجراءات المتعاقبة للنظام، متضمناً نقاط قرار (مثل التحقق من الصحة) التي تتفرع إلى مسارات نجاح وفشل، قبل الوصول في النهاية لنقطة توقف العملية.`;
}

export function getDefaultActivityDiagram(uc: UseCase): string {
    if (uc.activityCode) return uc.activityCode;

    return `stateDiagram-v2
    direction TB
    %% النقطة الأولية
    [*] --> StartAction

    %% النشاط الأساسي
    state "إجراء '${uc.name}'" as StartAction
    state "إرسال البيانات للنظام وتمريرها للخادم" as UIAction
    state "التحقق من صحة ومعالجة الطلب" as VerifyAction
    
    StartAction --> UIAction
    UIAction --> VerifyAction

    %% عقدة القرار (Decision) الماسية
    state if_state <<choice>>
    VerifyAction --> if_state : تحقق النظام

    %% مسار الفشل
    state "بيانات غير صالحة" as ErrorState
    state "ظهور تنبيه بالخطأ للمستخدم" as HandleError
    if_state --> ErrorState : [عملية خاطئة]
    ErrorState --> HandleError
    HandleError --> [*]

    %% مسار النجاح
    state "البيانات صالحة" as SuccessState
    
    %% التفرع (Fork) لتنفيذ مهام متوازية
    state fork_state <<fork>>
    if_state --> SuccessState : [عملية صحيحة]
    SuccessState --> fork_state
    
    state "تحديث وتعديل قاعدة البيانات" as DbAction
    state "إرسال الإشعارات وعرض النتيجة" as NotifyAction
    
    fork_state --> DbAction
    fork_state --> NotifyAction
    
    %% الربط (Join)
    state join_state <<join>>
    DbAction --> join_state
    NotifyAction --> join_state
    
    state "إتمام الإجراء بنجاح" as FinalAction
    join_state --> FinalAction
    
    %% نقطة النهاية (الدائرة بالمنتصف)
    FinalAction --> [*]
`;
}
