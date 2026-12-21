import type { ClientFlags } from "./types";

export type Pattern = "horizontal" | "diagonal" | "infinity" | "circle" | "butterfly";
export type SoundId = "theta" | "alpha" | "delta" | "ocean" | "rain" | "none";
export type StageId = "stab" | "proc" | "deep" | "future" | "ext";
export type PhaseId =
  | "checkin"
  | "ground"
  | "target"
  | "bls"
  | "install"
  | "body"
  | "subconscious"
  | "closing";

export const STAGES: Record<StageId, { title: string; range: string; color: string }> = {
  stab: { title: "Stabilizasiya və hazırlıq", range: "1–4", color: "bg-sky-100 text-sky-800" },
  proc: { title: "Əsas emal (desensibilizasiya)", range: "5–10", color: "bg-indigo-100 text-indigo-800" },
  deep: { title: "Kök xatirələr və daxili uşaq", range: "11–13", color: "bg-violet-100 text-violet-800" },
  future: { title: "Gələcək və inteqrasiya", range: "14–16", color: "bg-emerald-100 text-emerald-800" },
  ext: { title: "Uzadılmış konsolidasiya", range: "17–20", color: "bg-amber-100 text-amber-800" },
};

export const PHASES: { id: PhaseId; title: string; emdr: string; icon: string }[] = [
  { id: "checkin", title: "Giriş ölçməsi", emdr: "Tarixçə və qiymətləndirmə", icon: "📋" },
  { id: "ground", title: "Hazırlıq: nəfəs və yerə bağlanma", emdr: "Hazırlıq (Faza 2)", icon: "🌬️" },
  { id: "target", title: "Hədəfin müəyyənləşdirilməsi", emdr: "Qiymətləndirmə (Faza 3)", icon: "🎯" },
  { id: "bls", title: "Bilateral stimulyasiya", emdr: "Desensibilizasiya (Faza 4)", icon: "👁️" },
  { id: "install", title: "Müsbət inancın yerləşdirilməsi", emdr: "Yerləşdirmə (Faza 5)", icon: "🌱" },
  { id: "body", title: "Bədən skanı", emdr: "Bədən skanı (Faza 6)", icon: "🧘" },
  { id: "subconscious", title: "Şüuraltı tapşırığı", emdr: "Dərinləşdirmə / inteqrasiya", icon: "🌌" },
  { id: "closing", title: "Yekun ölçmə və bağlanış", emdr: "Bağlanış və yenidən qiymətləndirmə (Faza 7–8)", icon: "✅" },
];

/** Cəmi həmişə 50 dəqiqə */
export function phaseMinutes(flags: ClientFlags): Record<PhaseId, number> {
  const both = flags.trauma && (flags.alcohol || flags.smoking);
  if (both) {
    return { checkin: 4, ground: 4, target: 5, bls: 14, install: 4, body: 3, subconscious: 13, closing: 3 };
  }
  return { checkin: 4, ground: 5, target: 5, bls: 16, install: 5, body: 4, subconscious: 8, closing: 3 };
}

export interface SessionPlan {
  n: number;
  title: string;
  stage: StageId;
  mode: "stabilize" | "process" | "integrate";
  goal: string;
  focus: string;
  bls: { pattern: Pattern; speed: number; setSec: number };
  sound: SoundId;
  subconscious: { title: string; intro: string; steps: string[]; prompt: string };
  addiction: { title: string; steps: string[]; prompt: string };
  homework: string[];
  affirmation: string;
}

export const PLANS: SessionPlan[] = [
  {
    n: 1,
    title: "Təhlükəsiz məkan və tanışlıq",
    stage: "stab",
    mode: "stabilize",
    goal: "Təhlükəsizlik hissi yaratmaq, ilkin tarixçəni müəyyənləşdirmək və “Təhlükəsiz məkan” resursunu yerləşdirmək.",
    focus: "Bu seansda travmatik xatirəyə girmirik. Məqsəd bədən və zehnin sakitləşmə qabiliyyətini gücləndirməkdir.",
    bls: { pattern: "horizontal", speed: 0.5, setSec: 20 },
    sound: "alpha",
    subconscious: {
      title: "Daxili Təhlükəsiz Məkan",
      intro: "Şüuraltınız sizə ən təhlükəsiz gələn yerləri yaxşı xatırlayır. Həmin yeri sakitləşmə “açarı” kimi yaradırıq.",
      steps: [
        "Gözlərinizi yumun. Özünüzü tam rahat və sakit hiss etdiyiniz bir yer (real və ya xəyali) düşünün: dəniz sahili, meşə, uşaqlıq otağı, dağ...",
        "Orada nə görürsünüz? Rənglərə, işığa və formalara baxın. Ətrafı ən kiçik detallarına qədər müşahidə edin.",
        "İndi səsləri və qoxuları əlavə edin: külək, su, quş səsi, yağış, təzə çörək qoxusu... Dərinizdə havanın istiliyini hiss edin.",
        "Bədəninizdə rahatlığın harada olduğunu tapın. Bir “açar söz” seçin (məs. “Sülh”, “Dəniz”) və içinizdə 3 dəfə təkrarlayın.",
      ],
      prompt: "Təhlükəsiz məkanım və açar sözüm:",
    },
    addiction: {
      title: "Niyə dəyişmək istəyirəm? (Motivasiya xəritəsi)",
      steps: [
        "Asılılığın həyatınıza verdiyi 3 ən böyük zərəri düşünün (sağlamlıq, ailə, maliyyə, özünə hörmət).",
        "Asılılıq maddəsi olmayan həyatda sizi gözləyən 3 ən dəyərli şeyi təsəvvür edin.",
        "Ən güclü səbəbinizi bir cümləyə sığdırın və onu bədəninizdə hiss edin.",
      ],
      prompt: "Mənim ən güclü səbəbim:",
    },
    homework: ["Təhlükəsiz məkana gündə 2 dəfə 3 dəqiqə gedin.", "Axşam gündəlikdə günün ən sakit anını yazın."],
    affirmation: "Mən indi təhlükəsizəm.",
  },
  {
    n: 2,
    title: "Resurs: daxili güc mənbəyi",
    stage: "stab",
    mode: "stabilize",
    goal: "Daxili dəstək obrazlarını gücləndirmək və “Kəpənək qucaqlaması” texnikasını öyrənmək.",
    focus: "Travma ilə işləməzdən əvvəl daxili dayaq sistemi qurulur: qoruyan, müdrik və qayğıkeş obrazlar.",
    bls: { pattern: "butterfly", speed: 0.6, setSec: 20 },
    sound: "ocean",
    subconscious: {
      title: "Güc mənbəyi (Resurs obrazı)",
      intro: "Resurs, çətin anda sizi dəstəkləyən insan, heyvan, simvol və ya müdrik obrazdır. Real və ya xəyali ola bilər.",
      steps: [
        "Həyatınızda sizi dəstəkləyən, qoruyan biri (və ya simvol, heyvan, müdrik obraz) haqqında düşünün.",
        "Onun sizə baxışını, səsini, duruşunu təsəvvür edin. Yanınızda dayandığını hiss edin.",
        "Ondan sizə hansı cümlə gəlir? Məsələn: “Sən təkdə deyilsən”, “Sən bacarırsan”. Bu sözləri qəbul edin.",
        "Kəpənək qucaqlaması: qollarınızı sinənizdə çarpaz edin, əllərinizlə çiyinlərinizə növbə ilə (sol–sağ) yavaşca vurun və resursun gücünü bədəninizdə yerləşdirin.",
      ],
      prompt: "Resurs obrazım və ondan eşitdiyim cümlə:",
    },
    addiction: {
      title: "“Yeni Mən”in ilk eskizi",
      steps: [
        "Özünüzü 1 il sonra içkisiz/siqaretsiz təsəvvür edin: necə görünürsünüz, necə danışırsınız?",
        "O “gələcək Mən” bu gün sizə hansı məsləhəti verir?",
        "Bu obrazı Kəpənək qucaqlaması ilə 30 saniyə möhkəmləndirin.",
      ],
      prompt: "Gələcək Mənin mənə məsləhəti:",
    },
    homework: ["Kəpənək qucaqlamasını gündə 2 dəfə 1 dəqiqə edin.", "Resurs obrazınızı söz və ya şəkil kimi telefonda saxlayın."],
    affirmation: "Mənim daxilimdə güc var.",
  },
  {
    n: 3,
    title: "Həyat xətti və trigger xəritəsi",
    stage: "stab",
    mode: "stabilize",
    goal: "Travmatik xatirələrin xəritəsini çıxarmaq, hədəf siyahısı və SUD sıralaması hazırlamaq.",
    focus: "Hələ xatirələrə dərindən girmirik, yalnız onlara ad verib sıralayırıq. Yüngül xatirə ilə “isinmə” aparılır.",
    bls: { pattern: "horizontal", speed: 0.6, setSec: 20 },
    sound: "alpha",
    subconscious: {
      title: "Həyat xətti: kök, budaq, meyvə",
      intro: "Həyat boyu hadisələr bir-birinə bağlıdır. Xəritə şüuraltının “arxivini” nizamlayır.",
      steps: [
        "Kağız götürün. Doğulduğunuzdan bu günə qədər uzun üfüqi xətt çəkin.",
        "Xəttin üstünə xoş, altına çətin hadisələri qeyd edin. Hər birinə 0–10 SUD balı verin.",
        "Ən yüksək 3 hadisəni seçin: bunlar növbəti seanslarda hədəf olacaq. Hələ onlara girmirik, yalnız adını qoyuruq.",
        "Hər hədəf üçün soruşun: “Bu xatirə mənə hansı inancı verdi?” (məs. “Mən təhlükədəyəm”).",
      ],
      prompt: "Hədəf siyahım (1, 2, 3) və hər birinin SUD balı:",
    },
    addiction: {
      title: "Trigger xəritəsi",
      steps: [
        "Son həftədə istəyi artıran yer, vaxt, insan, hiss və fikirləri yazın.",
        "Onları “çox güclü / orta / zəif” kateqoriyalarına bölün.",
        "Ən güclü trigger üçün 1 konkret əvəzləyici hərəkət seçin (su iç, 10 dəqiqə gəzinti, nəfəs məşqi).",
      ],
      prompt: "Ən güclü triggerlərim və əvəzləyici hərəkətim:",
    },
    homework: ["Həyat xəttini kağızda tamamlayın.", "Gün ərzində gördüyünüz triggerləri qeyd edin."],
    affirmation: "Mən keçmişimlə üz-üzə gəlməyə hazıram.",
  },
  {
    n: 4,
    title: "Bədən, nəfəs və həvəs dalğası",
    stage: "stab",
    mode: "stabilize",
    goal: "Bədən gərginliyini tanımaq, nəfəs və “həvəs dalğası” (urge surfing) bacarıqlarını möhkəmləndirmək.",
    focus: "Bədən travmanı yaddaşda saxlayır. Bədənin “dilini” öyrənir və ilk yüngül emala hazırlaşırıq.",
    bls: { pattern: "infinity", speed: 0.6, setSec: 25 },
    sound: "alpha",
    subconscious: {
      title: "Bədən skanı və gərginlik xəritəsi",
      intro: "Gərginlik bədəndə “rəng”, “forma” və “yer” kimi qeyd olunur. Onu tanımaq azaltmağın ilk addımıdır.",
      steps: [
        "Başdan ayağa bədəninizi izləyin: hansı hissələr sıxılıb, ağır, soyuq və ya keyidir?",
        "Ən gərgin nöqtəyə nəfəs göndərin. Sanki nəfəs ora axır və gərginliyi yumşaldır.",
        "Bu gərginliyin forması, rəngi və ölçüsü nədir? Ona ad verin.",
        "Rəngi yavaş-yavaş dəyişdirin (məs. qaranlıqdan yumşaq işığa) və sakitliyin bədənə yayıldığını hiss edin.",
      ],
      prompt: "Bədənimdə gərginliyin yeri, rəngi və adı:",
    },
    addiction: {
      title: "Həvəs dalğasında üzmək (Urge surfing)",
      steps: [
        "İstək gələndə onu bədəninizdə harada hiss etdiyinizi tapın (boğaz, sinə, qarın).",
        "İstəyi dalğa kimi təsəvvür edin: yüksəlir, zirvəyə çatır və mütləq enir (adətən 15–20 dəqiqə). Onunla vuruşmayın, izləyin.",
        "Dalğa enənə qədər nəfəs alın və hər 2 dəqiqədən bir intensivliyi 0–10 qiymətləndirin.",
      ],
      prompt: "İstək dalğasının zirvə və enmə vaxtı:",
    },
    homework: ["Gündə 3 dəfə 4–6 nəfəs məşqi edin.", "İstək gələndə “dalğanı” 10 dəqiqə izləyin."],
    affirmation: "Bədənim mənim müttəfiqimdir.",
  },
  {
    n: 5,
    title: "Hədəf №1: emal başlayır",
    stage: "proc",
    mode: "process",
    goal: "Orta gərginlikli birinci hədəf xatirəni desensibilizasiya etmək.",
    focus: "Xatirə “şəkil – inanc – hiss – bədən” dörd komponenti ilə qiymətləndirilir və bilateral stimulyasiya ilə emal olunur.",
    bls: { pattern: "horizontal", speed: 0.8, setSec: 30 },
    sound: "alpha",
    subconscious: {
      title: "Kinoteatr texnikası",
      intro: "Müşahidəçi mövqeyi xatirənin emosional yükünü azaldır, çünki siz hadisənin içində deyil, kənarındasınız.",
      steps: [
        "Özünüzü kinoteatrda təsəvvür edin. Ekranda xatirənin “dayandırılmış kadrı” var, siz isə son cərgədəsiniz.",
        "Kinoproyektor otağına keçin və oradan həm özünüzü, həm ekranı izləyin: siz həm izləyici, həm də rejissorsunuz.",
        "Filmi qara-ağ edin, səsi azaldın, sonra sürətlə geri sarıyın: son kadrdan əvvələ.",
        "Ekran söndü. Siz indiki təhlükəsiz otaqdasınız. Dərin nəfəs alın və bədəninizi hiss edin.",
      ],
      prompt: "Kənardan izləyəndə nəyi fərqli gördüm?",
    },
    addiction: {
      title: "Craving hədəfi: güclü istək anı",
      steps: [
        "İstəyin ən güclü olduğu son anı seçin: harada, kiminlə, nə hiss edirdiniz?",
        "Bu obrazı, onunla gələn fikri (“Mən bunsuz bacarmaram”) və bədən hissini birləşdirin, BLS ilə emal edin.",
        "Seansın sonunda istək intensivliyini yenidən qiymətləndirin.",
      ],
      prompt: "İstək anının şəkli və fikri:",
    },
    homework: [
      "Emaldan sonra gələ biləcək yuxu, xatirə və hissləri gündəlikdə qeyd edin (bu normaldır).",
      "Yatmazdan əvvəl təhlükəsiz məkana gedin.",
    ],
    affirmation: "Bu keçdi, mən indi təhlükəsizəm.",
  },
  {
    n: 6,
    title: "Mənfi inancı dəyişmək: günah və məsuliyyət",
    stage: "proc",
    mode: "process",
    goal: "“Mən günahkaram” inancını “Mən əlimdən gələni etdim” inancı ilə əvəz etmək.",
    focus: "Hədəf №1-in davamı. Günah və məsuliyyət fərqləndirilir; VOC (inancın doğruluğu) 6–7 səviyyəsinə yüksəldilir.",
    bls: { pattern: "diagonal", speed: 0.8, setSec: 30 },
    sound: "theta",
    subconscious: {
      title: "Məsuliyyət dairəsi",
      intro: "Travma sağ qalanlar çox vaxt “bunu mən etdim” hissi daşıyırlar. Dairə real payı göstərir.",
      steps: [
        "Dairə çəkin. Hadisədə payı olan hər kəsi və amili (şərait, yaş, qəfillik) dairənin hissələrinə bölün.",
        "Öz payınızı real ölçüdə qeyd edin: o vaxtkı yaşınızda və bildiklərinizlə nə edə bilərdiniz?",
        "Özünüzə mehribanlıqla deyin: “O vaxt əlimdən gələni etdim.” Cümləni bədəninizdə hiss edin.",
        "Cümləni BLS ilə yavaş-yavaş möhkəmləndirin və təkrar edin.",
      ],
      prompt: "Məsuliyyət dairəm və yeni inancım:",
    },
    addiction: {
      title: "Mənfi inanc: “Mən bunsuz bacarmaram”",
      steps: [
        "Bu inancın ilk dəfə nə vaxt yarandığını xatırlayın.",
        "Əks sübutları tapın: maddəsiz keçirdiyiniz çətin günlər, bacardığınız anlar.",
        "Yeni inancı seçin: “Mən istəyə qalib gəlməyi öyrənirəm” və VOC (1–7) ilə qiymətləndirin.",
      ],
      prompt: "Əks sübutlarım:",
    },
    homework: ["Yeni inancı səhər və axşam 3 dəfə ucadan söyləyin.", "Günah fikri gələndə “məsuliyyət dairəsi”ni yada salın."],
    affirmation: "Mən əlimdən gələni etdim.",
  },
  {
    n: 7,
    title: "Qorxu və təhlükə hissi: işıq axını",
    stage: "proc",
    mode: "process",
    goal: "Hədəf №2: qorxu və təhlükə hissini bədəndən buraxmaq.",
    focus: "Bədənə yerləşmiş qorxu işıq axını vizuallaşdırması və BLS ilə birlikdə emal olunur.",
    bls: { pattern: "infinity", speed: 0.8, setSec: 30 },
    sound: "theta",
    subconscious: {
      title: "İşıq axını texnikası",
      intro: "Dərin vizuallaşdırma travmatik hissin bədəndəki “izini” silməyə kömək edir.",
      steps: [
        "Narahatlığın bədəninizdə harada yerləşdiyini tapın. Formasını və rəngini təsəvvür edin.",
        "Başınızın üstündən sizə sakitləşdirici bir işığın (sizin seçdiyiniz rəng) axdığını təsəvvür edin.",
        "İşıq bədənə daxil olur, gərginlik olan yerə çatır və onu yumşaldır. Hər nəfəsvermə ilə köhnə rəng ayaqlarınızdan yerə axıb çıxır.",
        "Bədəninizin hər yerinin işıqla dolduğunu hiss edin. İşıq sizin qoruyucunuzdur.",
      ],
      prompt: "İşığın rəngi və bədənimdə dəyişən hiss:",
    },
    addiction: {
      title: "Stress → istək dövrəsi",
      steps: [
        "Stress anında asılılıq maddəsinə gedən yolu addım-addım yazın: Trigger → Fikir → Hiss → Hərəkət.",
        "Zəncirin ən zəif halqasını tapın və orada “fasilə” qoyun.",
        "Fasilədə edəcəyiniz 3 əvəzedici hərəkəti seçin.",
      ],
      prompt: "Mənim stress–istək zəncirim:",
    },
    homework: ["İşıq axını məşqini gündə 1 dəfə edin.", "Narahatlıq anlarında bədəndəki yeri və SUD balını qeyd edin."],
    affirmation: "Mən qorxunu idarə edə bilərəm.",
  },
  {
    n: 8,
    title: "Utanc və qəzəb: daxili yükü buraxmaq",
    stage: "proc",
    mode: "process",
    goal: "Hədəf №2-nin davamı: utanc, qəzəb və təhqir olunma hisslərini emal etmək.",
    focus: "Deyilməmiş sözlər və boğulmuş qəzəb ifadə olunur, utanc şəfqətə çevrilir.",
    bls: { pattern: "horizontal", speed: 0.9, setSec: 30 },
    sound: "theta",
    subconscious: {
      title: "Məktub və buraxma ritualı",
      intro: "Heç vaxt göndərilməyəcək məktub emosiyaların təhlükəsiz ifadəsi üçün yoldur.",
      steps: [
        "Hadisədə sizə ağrı verən şəxsə və ya hadisəyə ünvanlanmış məktub yazın: nə hiss etdiniz, nəyə ehtiyacınız vardı?",
        "Məktubu ucadan və ya içinizdə oxuyun. Hər hiss üçün özünüzə icazə verin.",
        "Məktubu təsəvvürdə (və ya real, təhlükəsiz şəkildə) yandırın/yırtın və tüstünün göyə yüksəldiyini izləyin.",
        "Boşalan yerə özünüzə hörmət və şəfqət sözləri yazın.",
      ],
      prompt: "Məktubun ən vacib cümləsi:",
    },
    addiction: {
      title: "Utanc və günahdan təmizlənmə",
      steps: [
        "Asılılıqla bağlı ən ağır utanc hissini bir cümlə ilə ifadə edin.",
        "Eyni vəziyyətdə olan sevdiyiniz dosta nə deyərdiniz? Eyni sözləri özünüzə deyin.",
        "Özünüzü bağışlama cümləsini seçin: “Mən səhv etdim, amma mən səhvimdən daha böyüyəm.”",
      ],
      prompt: "Özümü bağışlama cümləm:",
    },
    homework: ["Utanc hissi gələndə özünüzə dost kimi müraciət edin.", "Bir nəfərə təşəkkür və ya xoş söz deyin."],
    affirmation: "Mən özümü bağışlaya bilərəm.",
  },
  {
    n: 9,
    title: "İtki və kədər: vidalaşma",
    stage: "proc",
    mode: "process",
    goal: "Hədəf №3: itki, ayrılıq və kədər ilə bağlı xatirələri emal etmək.",
    focus: "Kədər sevginin başqa formasıdır. Xatirə ağrıdan sevgiyə çevrilir.",
    bls: { pattern: "circle", speed: 0.7, setSec: 30 },
    sound: "ocean",
    subconscious: {
      title: "Vida məktubu və xatirə qutusu",
      intro: "Vidalaşmaq unutmaq demək deyil, xatirənin sevgi şəklində qalmasıdır.",
      steps: [
        "İtirdiyiniz şəxs/şey/dövr haqqında ən gözəl xatirəni canlandırın.",
        "Ona demək istədiyiniz, deyilməmiş sözləri deyin.",
        "Xatirəni qəlbinizdəki “xatirə qutusuna” qoyun: o artıq ağrı deyil, sevgi kimi sizinlədir.",
        "Kədərə yer verin, nəfəs alın. Qutunun qapağını yumşaqca bağlayın.",
      ],
      prompt: "Deyilməmiş sözlərim:",
    },
    addiction: {
      title: "Boşluğu doldurmaq: itki və maddə",
      steps: [
        "Asılılıq maddəsinin həyatınızda hansı boşluğu doldurduğunu düşünün (tənhalıq, kədər, darıxma).",
        "Həmin ehtiyacı sağlam yolla doldurmağın 3 variantını yazın.",
        "Bu həftə bunlardan birini mütləq sınayın.",
      ],
      prompt: "Boşluğu dolduracaq 3 sağlam yol:",
    },
    homework: ["Xatirə qutusuna hər gün bir xoş xatirə əlavə edin.", "Yaxın biri ilə 15 dəqiqə ünsiyyət qurun."],
    affirmation: "Sevgi qalır, mən davam edə bilərəm.",
  },
  {
    n: 10,
    title: "Bədən yaddaşı: donmuş reaksiyanı tamamlamaq",
    stage: "proc",
    mode: "process",
    goal: "Travma anında tamamlanmamış bədən reaksiyalarını (qaçmaq, müdafiə) tamamlamaq.",
    focus: "Bədən “donub” qalıbsa, şüur bunu başa düşsə də, gərginlik qalır. Burada somatik tamamlama aparılır.",
    bls: { pattern: "butterfly", speed: 0.7, setSec: 30 },
    sound: "delta",
    subconscious: {
      title: "Somatik tamamlama",
      intro: "Bədən yaddaşı hərəkətlə yeniləşir. Yavaş, təhlükəsiz və öz tempinizlə edin.",
      steps: [
        "Travma anında bədəniniz nə etmək istəyirdi? (qaçmaq, itələmək, qışqırmaq, gizlənmək)",
        "Təhlükəsiz məkanınızda bu hərəkəti yavaşca (təsəvvürdə və ya real) tamamlayın: əllərinizlə itələyin, ayaqlarla yeri basın.",
        "Titrəmə, dərin nəfəs və ya ah çəkmə gələ bilər, bunlar bədənin boşalmasıdır. Mane olmayın.",
        "Qollarınızı özünüzə dolayın və deyin: “Təhlükə keçdi. Mən sağam, mən təhlükəsizəm.”",
      ],
      prompt: "Bədənimin tamamlamaq istədiyi hərəkət:",
    },
    addiction: {
      title: "Bədəndəki istək: somatik müşahidə",
      steps: [
        "İstək gələndə bədəninizdə nə baş verir? Əllər, boğaz, mədə...",
        "Bu hissləri 30 saniyə dəyişmədən müşahidə edin (təbii olaraq zəifləyir).",
        "Soyuq su, gərilmə-boşalma və ya yeriş kimi bədən əsaslı əvəzedici hərəkətlə bitirin.",
      ],
      prompt: "İstəyin bədəndəki “xəritəsi”:",
    },
    homework: ["Gündə 10 dəqiqə yeriş və ya yüngül gimnastika edin.", "Gərginlik anında əllərinizi soyuq su ilə yuyun və 5 nəfəs alın."],
    affirmation: "Mən bədənimdə təhlükəsizəm.",
  },
  {
    n: 11,
    title: "Şüuraltı körpü: kök xatirələr",
    stage: "deep",
    mode: "process",
    goal: "Bu günkü hissin ən erkən köklərini tapmaq (affect bridge) və hədəf siyahısına əlavə etmək.",
    focus: "Çox vaxt yetkin yaşdakı reaksiya erkən yaşdakı təcrübəyə bağlıdır. Körpü şüuraltıdakı kökləri üzə çıxarır.",
    bls: { pattern: "infinity", speed: 0.8, setSec: 30 },
    sound: "theta",
    subconscious: {
      title: "Hissdən keçmişə körpü",
      intro: "Heç nəyi zorlamayın. Gələn hər şəkil, söz və ya hiss dəyərlidir.",
      steps: [
        "Bu gün sizi narahat edən hissi (dəyərsizlik, qorxu, tənhalıq) bədəninizdə tapın.",
        "Bu hissi körpü kimi görün və ağlınıza gələn ən erkən xatirəyə yavaşca addımlayın.",
        "Gələn şəkil, səs və ya hiss nədirsə, qeyd edin. Bu, kökün özü ola bilər.",
        "Körpüdən geri qayıdın. Tapdığınız xatirəni növbəti BLS üçün hədəf kimi qeyd edin.",
      ],
      prompt: "Körpüdə gördüyüm ən erkən xatirə/şəkil:",
    },
    addiction: {
      title: "Asılılığın kökləri",
      steps: [
        "Maddə ilə ilk tanışlığınızı xatırlayın: neçə yaşda, harada, hansı hiss ona “sığınacaq” oldu?",
        "O anda sizə nə çatışmırdı? (qəbul, rahatlıq, güc, mənsubiyyət)",
        "Həmin ehtiyacı indi böyük “Mən” kimi özünüzə verin.",
      ],
      prompt: "İlk tanışlıq anında çatışmayan şey:",
    },
    homework: ["Gələn şəkil və xatirələri tənqid etmədən qeyd edin.", "Hər gün 5 dəqiqə sakit oturub bədəninizi dinləyin."],
    affirmation: "Kökləri anlayıram və yeni yol seçə bilərəm.",
  },
  {
    n: 12,
    title: "Daxili uşaqla görüş",
    stage: "deep",
    mode: "process",
    goal: "Travma anındakı yaşda olan “daxili uşağı” qoruyub sakitləşdirmək.",
    focus: "Böyük “Mən” kiçik “Mən”ə lazım olan qoruma və sevgini verir. Bu, dərin şəfa addımıdır.",
    bls: { pattern: "butterfly", speed: 0.6, setSec: 30 },
    sound: "ocean",
    subconscious: {
      title: "Daxili uşağın xilası",
      intro: "Daxili uşaq sizin kiçik yaşdakı “Mən”inizdir. O, yalnız mehribanlıq və təhlükəsizlik gözləyir.",
      steps: [
        "Təhlükəsiz məkanınızda kiçik yaşınızdakı özünüzü (travma anındakı yaşda) görün.",
        "Böyük “siz” ona yaxınlaşın, yanında oturun və soruşun: “Sənə nə lazımdır?” Cavabı dinləyin.",
        "Ona ehtiyac duyduğu şeyi verin: qucaqlama, qoruma, sözlər: “Sən günahkar deyilsən, mən səni heç vaxt tərk etməyəcəyəm.”",
        "Onu özünüzlə indiki təhlükəsiz həyatınıza gətirin və ürəyinizdə ona yer verin.",
      ],
      prompt: "Daxili uşağıma dediyim sözlər:",
    },
    addiction: {
      title: "Daxili uşağın ehtiyacları",
      steps: [
        "Daxili uşaq içki/siqarete nə vaxt “sığınır”? Onun real ehtiyacı nədir?",
        "O ehtiyaca cavab verəcək gündəlik kiçik ritual seçin (isti çay, musiqi, zəng, gəzinti).",
        "Özünüzə deyin: “Mən sənə baxıram.”",
      ],
      prompt: "Gündəlik qayğı ritualım:",
    },
    homework: ["Daxili uşağınıza hər axşam 1 mehriban cümlə deyin.", "Kiçik yaşda xoşunuza gələn fəaliyyətlə məşğul olun."],
    affirmation: "Daxili uşağım qorunur.",
  },
  {
    n: 13,
    title: "Bu günün tetikləyiciləri",
    stage: "deep",
    mode: "process",
    goal: "Hazırda sizi “keçmişə qaytaran” tetikləyiciləri emal etmək və yeni cavab yaratmaq.",
    focus: "Hər tetikləyici keçmişin “xatırladıcısıdır”. Beyin fərqi öyrənir: “Bu indi deyil, o vaxt idi”.",
    bls: { pattern: "horizontal", speed: 0.9, setSec: 30 },
    sound: "alpha",
    subconscious: {
      title: "Hazırkı tetikləyicilərin emalı",
      intro: "Tetikləyici ilə travma arasındakı bağı görmək, tetikləyicinin gücünü azaldır.",
      steps: [
        "Son həftədə sizi qəfil keçmişə qaytaran bir vəziyyəti seçin (səs, qoxu, söz, yer).",
        "Tetikləyici ilə travma arasındakı əlaqəni görün: “Bu indi deyil, o vaxt idi.”",
        "Tetikləyicini BLS ilə emal edin və hər set arasında özünüzə deyin: “Mən indiki zamandayam, təhlükəsizəm.”",
        "Yeni reaksiyanı təsəvvür edin: tetikləyici qarşısında sakit və bacarıqlı özünüzü görün.",
      ],
      prompt: "Tetikləyici və yeni reaksiyam:",
    },
    addiction: {
      title: "Yüksək riskli vəziyyətdə “Yox” demək",
      steps: [
        "Yaxın günlərdə sizi sınaya biləcək vəziyyəti (şadlıq, dost təklifi, stress) seçin.",
        "Ən güclü “Yox” cümlənizi hazırlayın və ucadan deyin: “Yox, təşəkkürlər, mən içmirəm/çəkmirəm.”",
        "Vəziyyəti təsəvvürdə baş-başa yaşayın və uğurla keçin.",
      ],
      prompt: "“Yox” cümləm və plan:",
    },
    homework: ["Tetikləyici anlarını “indi deyil, o vaxt idi” cümləsi ilə qeyd edin.", "“Yox” cümləsini ucadan 5 dəfə məşq edin."],
    affirmation: "Mən indiki zamandayam.",
  },
  {
    n: 14,
    title: "Gələcək şablonu I: yeni reaksiyalar",
    stage: "future",
    mode: "integrate",
    goal: "Əvvəllər qorxu doğuran vəziyyətlərdə yeni, sakit reaksiyanı beyində “proqramlaşdırmaq”.",
    focus: "Keçmiş xatirələr təmizləndikdən sonra gələcək üçün yeni “şablon” yaradılır.",
    bls: { pattern: "horizontal", speed: 0.6, setSec: 25 },
    sound: "alpha",
    subconscious: {
      title: "Gələcək şablonu",
      intro: "Beyin real və təsəvvür olunan təcrübəni oxşar şəkildə yaddaşa yazır. Biz xoş ssenari yazırıq.",
      steps: [
        "Əvvəllər sizi qorxudan və ya gərginləşdirən gələcək vəziyyəti seçin.",
        "Özünüzü həmin vəziyyətdə sakit, güclü və bacarıqlı təsəvvür edin: nə görürsünüz, nə deyirsiniz?",
        "Bu “filmə” müsbət inancı əlavə edin (“Mən bacararam”) və BLS ilə möhkəmləndirin.",
        "Mümkün çətinlik təsəvvür edin və onu necə idarə etdiyinizi izləyin.",
      ],
      prompt: "Gələcək ssenarim və müsbət inancım:",
    },
    addiction: {
      title: "Maddəsiz gələcək: bir günün filmi",
      steps: [
        "Sabahkı gününüzü səhərdən axşama içkisiz/siqaretsiz təsəvvür edin.",
        "Ən çətin anı və onu necə keçdiyinizi görün.",
        "Axşam özünüzlə fəxr etdiyinizi hiss edin.",
      ],
      prompt: "Sabahkı planım:",
    },
    homework: ["Gələcək ssenarini hər gün 3 dəqiqə təsəvvür edin.", "Bir kiçik qorxu hədəfini real həyatda sınayın."],
    affirmation: "Mən gələcəyə hazıram.",
  },
  {
    n: 15,
    title: "Gələcək şablonu II: özünə inam",
    stage: "future",
    mode: "integrate",
    goal: "Müsbət inancı keçmiş, indiki və gələcək hadisələrlə dərinləşdirmək; dəstək şəbəkəsini qurmaq.",
    focus: "Yeni inanc sadəcə fikir deyil, bədən və davranış səviyyəsində möhkəmlənir.",
    bls: { pattern: "infinity", speed: 0.5, setSec: 25 },
    sound: "alpha",
    subconscious: {
      title: "Müsbət inancın dərinləşməsi",
      intro: "Yerləşdirmə mərhələsi müsbət inancı şüuraltının “əsas proqramı” edir.",
      steps: [
        "Əsas müsbət inancınızı seçin (məs. “Mən güclüyəm”, “Mən dəyərliyəm”).",
        "İnancı keçmiş, indiki və gələcək hadisələrlə birləşdirin: bu inancın düzgün olduğunu göstərən anlar hansılardır?",
        "BLS ilə hər cümləni yavaş sürətlə möhkəmləndirin.",
        "İnancı bədəninizdə hiss edin: duruşunuz və nəfəsiniz necə dəyişdi?",
      ],
      prompt: "Müsbət inancım və onu təsdiqləyən 3 hadisə:",
    },
    addiction: {
      title: "Dəstək şəbəkəsi və “Plan B”",
      steps: [
        "Çətin anda zəng edə biləcəyiniz 3 nəfəri yazın.",
        "İstək dalğası gələndə addım-addım planınız: nəfəs → su → hərəkət → zəng.",
        "Plan B-ni bu gündən telefonunuzda qeyd edin.",
      ],
      prompt: "Dəstək nəfərləri və Plan B:",
    },
    homework: ["Müsbət inancı təsdiqləyən 1 real hadisəni hər gün qeyd edin.", "Dəstək şəbəkənizlə əlaqə saxlayın."],
    affirmation: "Mən dəyərliyəm və bacarıram.",
  },
  {
    n: 16,
    title: "Yekun inteqrasiya: “Yeni Mən”",
    stage: "future",
    mode: "integrate",
    goal: "Bütün yolu inteqrasiya etmək, qalıq gərginliyi qiymətləndirmək və yekun yenidən qiymətləndirmə.",
    focus: "Standart proqramın son seansı: nəticələr dəyərləndirilir. Hədəflər təmizlənibsə proqram tamamlanır, əks halda 17–20-ci seanslar açılır.",
    bls: { pattern: "horizontal", speed: 0.5, setSec: 25 },
    sound: "ocean",
    subconscious: {
      title: "Dəyişim ritualı və “Yeni Mən”",
      intro: "Bu ritual keçdiyiniz yolu tanıyır və yeni kimliyi möhkəmləndirir.",
      steps: [
        "Proqramın əvvəlindən bu günə qədər yolunuzu fikrən keçin: hansı hadisələr yüngülləşib?",
        "İlk seansdakı özünüzə mehribanlıqla baxın və deyin: “Çox çətin idi, amma sən davam etdin.”",
        "Yeni “Mən” obrazını yaradın: duruşu, baxışı, səsi.",
        "Yeni Mənə bir söz/simvol verin və onu gündəlik həyata aparın.",
      ],
      prompt: "Yeni Mənin adı, simvolu və mənə dediyi cümlə:",
    },
    addiction: {
      title: "Relaps (geri dönüş) profilaktikası",
      steps: [
        "Geri dönüş xəbərdarlıq əlamətlərini yazın (yuxusuzluq, tənhalıq, “bir dəfə nə olar” fikri).",
        "Hər əlamət üçün konkret cavab planı hazırlayın.",
        "Büdrəmənin səhv yox, dərs olduğunu və dərhal dəstək istəməyin güc göstəricisi olduğunu xatırlayın.",
      ],
      prompt: "Xəbərdarlıq əlamətlərim və cavab planım:",
    },
    homework: ["“Yeni Mən” simvolunu hər gün görünən yerdə saxlayın.", "Relaps planınızı yaxın birinə göstərin."],
    affirmation: "Mən yeni həyat seçirəm.",
  },
  {
    n: 17,
    title: "Qalıq hədəflərin təmizlənməsi",
    stage: "ext",
    mode: "process",
    goal: "Hələ də yüksək qalan xatirələri və istək nöqtələrini tapıb emal etmək.",
    focus: "Uzadılmış mərhələ: hədəflər 0–10 ilə yenidən yoxlanılır, qalıq gərginlik təmizlənir.",
    bls: { pattern: "horizontal", speed: 0.8, setSec: 30 },
    sound: "alpha",
    subconscious: {
      title: "Qalıq gərginlik axtarışı",
      intro: "Çox vaxt əsas xatirə təmizlənir, lakin kiçik “qalıq” hissə qalır.",
      steps: [
        "Əvvəlki hədəflərə fikrən qayıdın və hər birini 0–10 qiymətləndirin: harada gərginlik qalıb?",
        "Qalan ən yüksək hədəfi seçin və BLS üçün hazırlayın.",
        "Bu xatirədə “tıxanmış” hissəni (şəkil, səs, hiss) tapın.",
        "O hissəyə yumşaq nəfəs göndərin.",
      ],
      prompt: "Qalan hədəf və SUD balı:",
    },
    addiction: {
      title: "Qalıq istək nöqtələri",
      steps: [
        "Hansı vəziyyətlərdə istək hələ də güclüdür?",
        "Onların hər biri üçün yeni əvəzedici hərəkət seçin.",
        "Ən çətinini BLS ilə emala aparın.",
      ],
      prompt: "Qalan istək nöqtələrim:",
    },
    homework: ["Qalıq hədəfləri hər gün 0–10 qiymətləndirin.", "Əvvəlki işıq axını və ya təhlükəsiz məkan məşqlərini davam etdirin."],
    affirmation: "Mən hər gün daha sərbəstəm.",
  },
  {
    n: 18,
    title: "Dərin emal: bloklanmış xatirələr",
    stage: "ext",
    mode: "process",
    goal: "Emalın qarşısını alan daxili blokları şüuraltı dialoqu ilə tapmaq.",
    focus: "Bəzən şüuraltı bizi qorumaq üçün xatirəni “kilidləyir”. Biz onunla düşmənçilik etmir, əməkdaşlıq edirik.",
    bls: { pattern: "infinity", speed: 0.7, setSec: 30 },
    sound: "theta",
    subconscious: {
      title: "Şüuraltı ilə dialoq",
      intro: "Şüuraltı sizin düşməniniz deyil. O, sizi qorumaq üçün çalışır.",
      steps: [
        "Sakitləşin və şüuraltınızı mehriban müdrik fiqur kimi təsəvvür edin.",
        "Ondan soruşun: “Mənim sağalmağıma hələ nə mane olur?”",
        "Gələn hər cavabı mühakiməsiz qəbul edin: söz, şəkil, rəng, hiss.",
        "Ona təşəkkür edin: “Məni qoruduğun üçün sağ ol. İndi mən təhlükəsizəm və səni dinləyirəm.”",
      ],
      prompt: "Şüuraltımın cavabı:",
    },
    addiction: {
      title: "Gizli faydalar (ikinci dərəcəli qazanc)",
      steps: [
        "Asılılığın sizə “verdiyi” gizli faydaları yazın (sakitlik, mənsubiyyət, təcrid).",
        "Həmin faydaları əvəz edəcək sağlam yollar tapın.",
        "Dəyişikliyə qarşı daxili “razılıq” hissini yoxlayın.",
      ],
      prompt: "Asılılığın gizli faydaları:",
    },
    homework: ["Şüuraltı dialoqunu gündəlikdə davam etdirin.", "Yuxularınızı səhər qeyd edin."],
    affirmation: "Mən özümə etibar edirəm.",
  },
  {
    n: 19,
    title: "Stressə qarşı “peyvənd”",
    stage: "ext",
    mode: "integrate",
    goal: "Gələcək çətin vəziyyətlərə hazırlıq və resursların praktikada möhkəmləndirilməsi.",
    focus: "Stress inokulyasiyası: çətin hadisəni təsəvvürdə əvvəlcədən keçərək real həyatda sakit qalmağı öyrənirik.",
    bls: { pattern: "diagonal", speed: 0.7, setSec: 25 },
    sound: "alpha",
    subconscious: {
      title: "Stress inokulyasiyası",
      intro: "Çətinliyə əvvəlcədən hazırlıq, real hadisədə reaksiyanı dəyişir.",
      steps: [
        "Yaxın həftələrdə gözlənilən çətin hadisəni seçin.",
        "Özünüzü həmin hadisənin içində təsəvvür edin və 3 dərin nəfəslə sakitləşin.",
        "Bədənin ilk gərginlik əlamətini tanıyın və resurs tətbiq edin (açar söz, Kəpənək qucaqlaması).",
        "Hadisəni uğurla keçdiyinizi görün və BLS ilə yerləşdirin.",
      ],
      prompt: "Çətin vəziyyət və istifadə edəcəyim resurs:",
    },
    addiction: {
      title: "Çətin vəziyyətdə istək idarəsi",
      steps: [
        "Ən yüksək riskli yaxın hadisəni seçin (toy, stress, ayrılıq).",
        "“Nəfəs → su → hərəkət → zəng” planını təsəvvürdə addım-addım icra edin.",
        "İstəyin dalğa kimi azaldığını izləyin.",
      ],
      prompt: "Risk anı üçün planım:",
    },
    homework: ["Gözlənilən çətin hadisədən əvvəl 2 dəqiqəlik resurs məşqi edin.", "Hər gün 1 kiçik çətinliyi resurslarla keçin."],
    affirmation: "Mən çətinlikdə sakit qala bilərəm.",
  },
  {
    n: 20,
    title: "Yekun, təkrar ölçmə və gələcək plan",
    stage: "ext",
    mode: "integrate",
    goal: "Proqramı tamamlamaq, nailiyyətləri qeyd etmək və uzunmüddətli dəstək planı qurmaq.",
    focus: "Son seans: bütün texnikalar toplanır, yekun qiymətləndirmə aparılır və imzalı hesabat hazırlanır.",
    bls: { pattern: "horizontal", speed: 0.5, setSec: 25 },
    sound: "ocean",
    subconscious: {
      title: "Şəfa qeydləri və yekun ritual",
      intro: "Son ritual sizə öyrəndiklərinizi birləşdirir və gələcək üçün dayaq yaradır.",
      steps: [
        "Bütün proqram ərzində sizin üçün ən güclü olan 3 texnikanı seçin.",
        "Özünüzə məktub yazın: “Mən bu yolda nəyi öyrəndim, mənə nə kömək etdi?”",
        "Çətinlik olarsa, hansı addımları atacağınızı yazın və psixoloqla əlaqə planı qurun.",
        "Daxili təhlükəsiz məkana son dəfə gedin və oradan yeni başlanğıc üçün güc götürün.",
      ],
      prompt: "Özümə məktub:",
    },
    addiction: {
      title: "Yekun: yeni həyat öhdəliyim",
      steps: [
        "Növbəti 90 günün hədəfini yazın.",
        "Tərəqqinizi və qazandığınız maddəsiz gün sayını qeyd edin.",
        "Özünüzə mükafat seçin.",
      ],
      prompt: "90 günlük hədəfim:",
    },
    homework: ["Yekun məktubu bir həftə sonra yenidən oxuyun.", "Gündəlik məşqlərdən ən azı birini davam etdirin."],
    affirmation: "Mən sağalıram və güclüyəm.",
  },
];

export function getPlan(n: number): SessionPlan | undefined {
  return PLANS.find((p) => p.n === n);
}
