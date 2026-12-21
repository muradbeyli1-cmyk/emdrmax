// Ümumi texnika skriptləri: nəfəs, yerə bağlanma, bədən skanı, konteyner, əzələ boşalması, EFT.

export interface BreathPattern {
  id: string;
  name: string;
  desc: string;
  phases: { label: string; sec: number; scale: number }[];
}

export const BREATH_PATTERNS: BreathPattern[] = [
  {
    id: "box",
    name: "Kvadrat nəfəs (4-4-4-4)",
    desc: "Fokus və sakitlik üçün. Panika və gərginlik anında effektivdir.",
    phases: [
      { label: "Nəfəs al", sec: 4, scale: 1 },
      { label: "Saxla", sec: 4, scale: 1 },
      { label: "Nəfəs ver", sec: 4, scale: 0.55 },
      { label: "Saxla", sec: 4, scale: 0.55 },
    ],
  },
  {
    id: "478",
    name: "4-7-8 nəfəsi",
    desc: "Yuxuya getməzdən əvvəl və yüksək həyəcanda sinir sistemini yavaşladır.",
    phases: [
      { label: "Nəfəs al", sec: 4, scale: 1 },
      { label: "Saxla", sec: 7, scale: 1 },
      { label: "Nəfəs ver", sec: 8, scale: 0.55 },
    ],
  },
  {
    id: "coherent",
    name: "Rezonans nəfəs (5-5)",
    desc: "Dəqiqədə ~6 nəfəs: ürək ritmini balanslaşdırır, hər gün üçün idealdır.",
    phases: [
      { label: "Nəfəs al", sec: 5, scale: 1 },
      { label: "Nəfəs ver", sec: 5, scale: 0.55 },
    ],
  },
  {
    id: "long",
    name: "Uzun nəfəsvermə (4-6)",
    desc: "Uzun çıxarış parasimpatik sistemi aktivləşdirir. Uşaqlar üçün də rahatdır.",
    phases: [
      { label: "Burundan al", sec: 4, scale: 1 },
      { label: "Ağızdan yavaş ver", sec: 6, scale: 0.55 },
    ],
  },
];

export const GROUND_54321 = [
  { n: 5, sense: "GÖRÜRƏM", prompt: "Ətrafınızda gördüyünüz 5 şeyi adlandırın." },
  { n: 4, sense: "TOXUNURAM", prompt: "Toxuna biləcəyiniz 4 şeyi hiss edin (paltar, stol, ayaqlarınızın yerə təması)." },
  { n: 3, sense: "ESİDİRƏM", prompt: "İndi eşitdiyiniz 3 səsi tapın." },
  { n: 2, sense: "QOXU ALIRAM", prompt: "Hiss etdiyiniz 2 qoxunu tapın (və ya sevdiyiniz 2 qoxunu xatırlayın)." },
  { n: 1, sense: "DADIRAM", prompt: "Bir dad hiss edin və ya sevdiyiniz dadı təsəvvür edin. Sonra dərin nəfəs alın." },
];

export interface Script {
  id: string;
  title: string;
  intro: string;
  steps: string[];
}

export const BODY_SCAN: Script = {
  id: "bodyscan",
  title: "Bədən skanı",
  intro: "Bilateral stimulyasiyadan sonra bədəndə qalan gərginliyi yoxlayırıq.",
  steps: [
    "Gözlərinizi yumun və yavaş nəfəs alın. Diqqətinizi başınıza yönəldin: alın, gözlər, çənə. Hər hansı gərginlik varmı?",
    "Boyun və çiyinlərə keçin. Çiyinlərinizi yüngülcə endirin və boşaldın.",
    "Sinə və ürək nahiyəsi: nəfəsinizin hərəkətini hiss edin. Sıxıntı və ya yüngüllük varmı?",
    "Qarın və mədə: orada düyün, boşluq və ya istilik varmı? Nəfəsi ora göndərin.",
    "Qollar, əllər, sonra bud və ayaqlar: ağırlıq, qarışma və ya istilik hiss edin.",
    "Bədəninizin ümumi vəziyyətinə baxın. Gərginlik qalırsa, harada olduğunu qeyd edin.",
  ],
};

export const SCRIPTS: Script[] = [
  {
    id: "container",
    title: "Konteyner texnikası",
    intro: "Seansdan sonra və ya gün ərzində bitməmiş fikir və hissləri “qoruyucu qutuya” qoyur.",
    steps: [
      "Gözlərinizi yumun. Çox möhkəm bir konteyner (sandıq, seyf, qutu) təsəvvür edin. Ölçüsünü, rəngini və qapağını görün.",
      "Sizi narahat edən fikir, şəkil və ya hissləri bir-bir bu konteynerə yerləşdirin. Bütöv və ya parça-parça olması fərq etmir.",
      "Qapağı bağlayın və açarla kilidləyin. Konteyneri uzaq, təhlükəsiz yerə qoyun (dəniz dibi, dağ, bank seyfi).",
      "Bədəninizdə yaranan yüngüllüyü hiss edin. Konteynerə yalnız hazır olduqda qayıdacaqsınız. Üç dərin nəfəs alın.",
    ],
  },
  {
    id: "pmr",
    title: "Mərhələli əzələ boşalması",
    intro: "Əzələləri bir-bir gərib buraxmaqla bədən dərin rahatlığa keçir. Hər addım ~20 saniyə.",
    steps: [
      "Əllərinizi yumruq edin, 5 saniyə sıxın, sonra tam buraxın. Fərqi hiss edin.",
      "Qolları dirsəkdən bükün, biseps əzələsini gərin, 5 saniyə saxlayın və buraxın.",
      "Çiyinlərinizi qulaqlara doğru qaldırın, sıxın və birdən buraxın.",
      "Üz əzələlərini: qaşları çatın, gözləri bərk yumun, dişləri yüngül sıxın. Sonra hamısını buraxın.",
      "Qarın əzələlərini gərin, saxlayın və buraxın.",
      "Budları və baldırları gərin, ayaq barmaqlarını yuxarı çəkin. Sonra buraxın.",
      "Bütün bədəni dərin rahatlıq dalğasının yuyduğunu hiss edin. Yavaş nəfəs alın.",
    ],
  },
  {
    id: "tapping",
    title: "EFT: akupressur vuruşları",
    intro: "Barmaqların ucu ilə yüngül, ritmik vuruşlar edin. Hər nöqtədə 7–8 dəfə vurun və gərginlik haqqında bir cümlə söyləyin.",
    steps: [
      "Əlin kənarı (“karate nöqtəsi”): “Bu hissi yaşasam da, özümü qəbul edirəm.”",
      "Qaşın başlanğıcı: “Bu gərginlik”",
      "Gözün kənarı: “Bu gərginlik”",
      "Gözün altı: “Bu gərginlik bədənimdə”",
      "Burun altı: “Buraxmağa hazıram”",
      "Çənə: “Buraxmağa hazıram”",
      "Körpücük sümüyü: “Mən təhlükəsizəm”",
      "Baş təpəsi: “İndi sakitləşirəm.” Dərin nəfəs alın və gərginliyi 0–10 qiymətləndirin.",
    ],
  },
];

export interface ToolMeta {
  id: string;
  title: string;
  desc: string;
  icon: string;
  tag: string;
}

export const TOOLS: ToolMeta[] = [
  { id: "bls", title: "Bilateral stimulyasiya", desc: "Hərəkət edən nöqtə, sol–sağ səs və titrəmə ilə EMDR üslubu stimulyasiya.", icon: "👁️", tag: "EMDR" },
  { id: "breath", title: "Nəfəs məşqləri", desc: "Kvadrat, 4-7-8, rezonans və uzun nəfəsvermə: animasiyalı bələdçi.", icon: "🌬️", tag: "Sakitləşmə" },
  { id: "ground", title: "5-4-3-2-1 yerə bağlanma", desc: "Panika və flashback anında diqqəti “indiyə” qaytarır.", icon: "🌿", tag: "Təcili" },
  { id: "butterfly", title: "Kəpənək qucaqlaması", desc: "Özünə tətbiq olunan bilateral toxunuş: sol–sağ ritm bələdçisi.", icon: "🦋", tag: "Özünə kömək" },
  { id: "safe", title: "Təhlükəsiz məkan", desc: "Daxili sığınacağı təsəvvür etmək üçün səsli bələdçi.", icon: "🏝️", tag: "Resurs" },
  { id: "light", title: "İşıq axını", desc: "Bədəndəki gərginliyi işıqla həll edən vizuallaşdırma.", icon: "✨", tag: "Şüuraltı" },
  { id: "container", title: "Konteyner texnikası", desc: "Narahat fikirləri müvəqqəti “kilidlənmiş qutuya” yerləşdirin.", icon: "📦", tag: "Qoruyucu" },
  { id: "innerchild", title: "Daxili uşaqla görüş", desc: "Kiçik yaşdakı “Mən”ə qoruma və sevgi vermək.", icon: "🧒", tag: "Şüuraltı" },
  { id: "pmr", title: "Əzələ boşalması", desc: "Gərib-buraxma ilə bədəni dərin rahatlığa gətirir.", icon: "💆", tag: "Bədən" },
  { id: "tapping", title: "EFT vuruşları", desc: "Akupressur nöqtələrində ritmik vuruşlar.", icon: "👆", tag: "Bədən" },
  { id: "urge", title: "Həvəs dalğası", desc: "İçki/siqaret istəyini dalğa kimi izləyib keçirmək, canlı qrafik.", icon: "🌊", tag: "Asılılıq" },
  { id: "sound", title: "Səs mənzərələri və binaural vurğular", desc: "Alfa, teta, delta dalğaları, dəniz və yağış. Qulaqcıq tövsiyə olunur.", icon: "🎧", tag: "Qulaqcıq" },
];
