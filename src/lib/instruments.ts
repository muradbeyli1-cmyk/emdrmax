// Ölçmə alətləri. PCL-5 (PTSD simptomları), AUDIT (WHO, alkoqol), FTND (Fagerström, nikotin).
// Mətnlər Azərbaycan dilinə uyğunlaşdırılıb; bu, rəsmi validasiya olunmuş tərcümə deyil və diaqnoz qoymur.

export interface Option {
  label: string;
  value: number;
}
export interface Question {
  text: string;
  options?: Option[];
}

export const PCL_OPTIONS: Option[] = [
  { label: "Heç", value: 0 },
  { label: "Bir qədər", value: 1 },
  { label: "Orta", value: 2 },
  { label: "Xeyli", value: 3 },
  { label: "Həddindən artıq", value: 4 },
];

export const CHILD_OPTIONS: Option[] = [
  { label: "🙂 Yox", value: 0 },
  { label: "😐 Bəzən", value: 1 },
  { label: "😟 Tez-tez", value: 2 },
];

export const PCL5: Question[] = [
  { text: "Stresli hadisə haqqında təkrarlanan, narahat edən və istənilməyən xatirələr" },
  { text: "Stresli hadisə ilə bağlı təkrarlanan narahat edici yuxular" },
  { text: "Hadisənin sanki yenidən baş verdiyini hiss etmək və ya elə davranmaq (flashback)" },
  { text: "Hadisəni xatırladan şeylər qarşısında emosional olaraq çox pis olmaq" },
  { text: "Xatırladıcılar qarşısında güclü bədən reaksiyaları (ürək döyüntüsü, nəfəs darlığı, tərləmə)" },
  { text: "Hadisə ilə bağlı xatirə, fikir və hisslərdən yayınmaq" },
  { text: "Hadisəni xatırladan xarici şeylərdən (insan, yer, söhbət, əşya) yayınmaq" },
  { text: "Hadisənin mühüm hissələrini xatırlamaqda çətinlik" },
  { text: "Özün, başqaları və ya dünya haqqında güclü mənfi inanclar (“Mən pisəm”, “Heç kəsə etibar etmək olmaz”)" },
  { text: "Hadisənin səbəbi və ya nəticələri üçün özünü və ya başqasını günahlandırmaq" },
  { text: "Güclü mənfi hisslər: qorxu, dəhşət, qəzəb, günah, utanc" },
  { text: "Əvvəllər sevdiyin fəaliyyətlərə marağın azalması" },
  { text: "Başqalarından uzaqlaşmış və ya yadlaşmış hiss etmək" },
  { text: "Müsbət hisslər yaşamaqda çətinlik (sevinc, məhəbbət hiss edə bilməmək)" },
  { text: "Əsəbilik, qəzəb partlayışları və ya aqressiv davranış" },
  { text: "Həddindən artıq risk etmək və ya özünə zərər verə biləcək şeylər etmək" },
  { text: "Həddindən artıq “ayıq”, diqqətli, “keşikdə” olmaq" },
  { text: "Asanlıqla diksinmək, qorxmaq" },
  { text: "Konsentrasiya etməkdə çətinlik" },
  { text: "Yuxuya getməkdə və ya yuxuda qalmaqda çətinlik" },
];

export const CHILD_CHECK: Question[] = [
  { text: "Pis hadisə haqqında fikirlər və ya şəkillər ağlıma gəlir." },
  { text: "Pis yuxular görürəm." },
  { text: "Qorxuram, ürəyim sürətlə döyünür." },
  { text: "O hadisəni xatırladan şeylərdən qaçıram." },
  { text: "Tez əsəbiləşirəm və ya ağlayıram." },
  { text: "Qarnım və ya başım ağrıyır." },
  { text: "Yatmaq çətindir, təkbaşına yatmaq istəmirəm." },
  { text: "Oyunlara və dostlarıma marağım azalıb." },
  { text: "Özümü günahkar və ya pis hiss edirəm." },
  { text: "Gözlənilməz səslərdən çox qorxuram." },
];

// Hər seansın əvvəlindəki qısa simptom yoxlaması (son seansdan bəri)
export const BRIEF_CHECK: Question[] = [
  { text: "Narahat edən xatirə və ya fikirlər gəldi" },
  { text: "Yuxu pozuntusu və ya pis yuxular" },
  { text: "Gərginlik, diksinmə, “keşikdə olmaq” hissi" },
  { text: "Xatırladan şeylərdən yayınma" },
  { text: "Güclü mənfi hisslər (qorxu, utanc, günah, qəzəb)" },
];
export const BRIEF_CHECK_CHILD: Question[] = [
  { text: "Pis fikirlər və ya şəkillər ağlıma gəldi" },
  { text: "Pis yuxu gördüm və ya yata bilmədim" },
  { text: "Qorxdum və ya diksindim" },
  { text: "Pis hadisəni xatırladan şeylərdən qaçdım" },
  { text: "Özümü kədərli, qəzəbli və ya günahkar hiss etdim" },
];

const AUDIT_FREQ: Option[] = [
  { label: "Heç vaxt", value: 0 },
  { label: "Aydan az", value: 1 },
  { label: "Ayda bir dəfə", value: 2 },
  { label: "Həftədə bir dəfə", value: 3 },
  { label: "Hər gün və ya demək olar hər gün", value: 4 },
];
const AUDIT_YESNO: Option[] = [
  { label: "Xeyr", value: 0 },
  { label: "Bəli, amma son ildə yox", value: 2 },
  { label: "Bəli, son il ərzində", value: 4 },
];

export const AUDIT: Question[] = [
  {
    text: "Nə qədər tez-tez alkoqollu içki içirsiniz?",
    options: [
      { label: "Heç vaxt", value: 0 },
      { label: "Ayda 1 dəfə və ya az", value: 1 },
      { label: "Ayda 2–4 dəfə", value: 2 },
      { label: "Həftədə 2–3 dəfə", value: 3 },
      { label: "Həftədə 4 və daha çox", value: 4 },
    ],
  },
  {
    text: "İçdiyiniz adi bir gündə neçə standart içki içirsiniz? (1 standart = 1 stəkan pivə / 1 qədəh şərab / 1 qədəh araq)",
    options: [
      { label: "1–2", value: 0 },
      { label: "3–4", value: 1 },
      { label: "5–6", value: 2 },
      { label: "7–9", value: 3 },
      { label: "10 və daha çox", value: 4 },
    ],
  },
  { text: "Bir dəfəyə 6 və daha çox standart içki nə qədər tez-tez içirsiniz?", options: AUDIT_FREQ },
  { text: "Son il ərzində içməyə başladıqdan sonra özünüzü saxlaya bilmədiyiniz hallar nə qədər tez-tez olub?", options: AUDIT_FREQ },
  { text: "Son il ərzində içki üzündən normalda görməli olduğunuz işləri görə bilmədiyiniz hallar nə qədər tez-tez olub?", options: AUDIT_FREQ },
  { text: "Son il ərzində, ağır içkidən sonra özünüzə gəlmək üçün səhər içki içməyə nə qədər tez-tez ehtiyac duymusunuz?", options: AUDIT_FREQ },
  { text: "Son il ərzində içkidən sonra günah və ya peşmançılıq hissi nə qədər tez-tez keçirmisiniz?", options: AUDIT_FREQ },
  { text: "Son il ərzində içki səbəbindən əvvəlki gecədə baş verənləri xatırlaya bilmədiyiniz hallar nə qədər tez-tez olub?", options: AUDIT_FREQ },
  { text: "Siz və ya başqası içki səbəbindən xəsarət alıb?", options: AUDIT_YESNO },
  { text: "Qohum, dost, həkim içkinizlə bağlı narahatlıq bildirib və ya azaltmağı məsləhət görüb?", options: AUDIT_YESNO },
];

export const FTND: Question[] = [
  {
    text: "Səhər oyandıqdan sonra nə vaxt ilk siqareti çəkirsiniz?",
    options: [
      { label: "60 dəqiqədən sonra", value: 0 },
      { label: "31–60 dəqiqə ərzində", value: 1 },
      { label: "6–30 dəqiqə ərzində", value: 2 },
      { label: "İlk 5 dəqiqə ərzində", value: 3 },
    ],
  },
  {
    text: "Siqaret çəkmək qadağan olan yerlərdə çəkməmək sizə çətindirmi?",
    options: [
      { label: "Xeyr", value: 0 },
      { label: "Bəli", value: 1 },
    ],
  },
  {
    text: "Hansı siqareti tərk etmək sizə ən çətindir?",
    options: [
      { label: "Səhərki ilk siqaret", value: 1 },
      { label: "Digərləri", value: 0 },
    ],
  },
  {
    text: "Gündə neçə siqaret çəkirsiniz?",
    options: [
      { label: "10 və ya az", value: 0 },
      { label: "11–20", value: 1 },
      { label: "21–30", value: 2 },
      { label: "31 və daha çox", value: 3 },
    ],
  },
  {
    text: "Günün ilk saatlarında sonrakı saatlara nisbətən daha çox çəkirsinizmi?",
    options: [
      { label: "Xeyr", value: 0 },
      { label: "Bəli", value: 1 },
    ],
  },
  {
    text: "Xəstə olub gün boyu yataqda qalsanız da siqaret çəkirsinizmi?",
    options: [
      { label: "Xeyr", value: 0 },
      { label: "Bəli", value: 1 },
    ],
  },
];

export const AUDIT_MAX = 40;
export const FTND_MAX = 10;

export const NEGATIVE_COGNITIONS = [
  "Mən təhlükədəyəm",
  "Mən günahkaram",
  "Mən dəyərsizəm",
  "Mən heç nəyə nəzarət edə bilmirəm",
  "Mən kifayət qədər yaxşı deyiləm",
  "Mən sevilməyə layiq deyiləm",
  "Heç kəsə etibar etmək olmaz",
  "Mən zəifəm / çarəsizəm",
  "Mən bunsuz bacarmaram",
];
export const POSITIVE_COGNITIONS = [
  "İndi təhlükəsizəm",
  "Mən əlimdən gələni etdim",
  "Mən dəyərliyəm",
  "İndi seçim edə bilərəm",
  "Mən kifayət qədər yaxşıyam",
  "Mən sevilməyə layiqəm",
  "Etibar edəcəyim insanları seçə bilərəm",
  "Mən güclüyəm, öhdəsindən gələ bilərəm",
  "Mən istəyə qalib gəlməyi öyrənirəm",
];
export const EMOTIONS = [
  "Qorxu",
  "Utanc",
  "Günah",
  "Qəzəb",
  "Kədər",
  "Çarəsizlik",
  "Təklik",
  "Təhqir olunma",
  "Dəhşət",
  "Peşmançılıq",
  "Boşluq",
  "İstək (craving)",
];
export const MOODS = ["😣", "😟", "😐", "🙂", "😊"];
