import { Question } from '../types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Qaysi kunni yana bir bor boshidan yashashni xohlarding?",
    icon: "Heart",
    answers: [
      { text: "Birinchi uchrashuvimiz", icon: "Sparkles" },
      { text: "Birinchi sovg'amiz", icon: "Gift" },
      { text: "Birga to'yib kulgan kunimiz", icon: "Smile" },
      { 
        text: "Biz uchun har bir lahza bebahodir", 
        icon: "Heart",
        isPlayful: true,
        playfulMessages: [
          "Buni bosing, bu sarguzashtimizning ramzi!",
          "Chindan ham hammasi ajoyib!",
          "Siz mening baxtimsiz!"
        ]
      }
    ]
  },
  {
    id: 2,
    text: "To'yimizdan keyingi birinchi sayohat qayerga bo'lsin?",
    icon: "Compass",
    answers: [
      { text: "Istanbul: Dengiz shabadasi va tarix", icon: "Compass" },
      { text: "Maldives: Beg'ubor moviy okean", icon: "Sun" },
      { text: "Italy: Romantik sokin uchrashuvlar", icon: "Map" },
      { 
        text: "Siz bilan istalgan joy jannat", 
        icon: "Heart",
        isPlayful: true,
        playfulMessages: [
          "Siz bilan har qayer go'zal!",
          "O'zimning dunyo sayohatchim!",
          "Qayerga desangiz tayyorman!"
        ]
      }
    ]
  },
  {
    id: 3,
    text: "Birga quyosh botishini qayerda tomosha qilamiz?",
    icon: "Sunset",
    answers: [
      { text: "Mayin to'lqinli dengiz bo'yida", icon: "Sunset" },
      { text: "Baland, go'zal tog' cho'qqisida", icon: "Mountain" },
      { text: "Shaharning sehrli chiroqlari ostida", icon: "Sparkles" },
      { text: "Shunchaki uyimizning derazasidan", icon: "Home" }
    ]
  },
  {
    id: 4,
    text: "Dam olish kunini qanday o'tkazamiz?",
    icon: "Coffee",
    answers: [
      { text: "Coffee Date: Shakarli suhbatlar", icon: "Coffee" },
      { text: "Kino: Biz sevgan qadrdon filmlar", icon: "Film" },
      { text: "Uyda: Shirin taomlar tayyorlab", icon: "Utensils" },
      { text: "Tabiat qo'ynida: Sokin sayrlar", icon: "Trees" }
    ]
  },
  {
    id: 5,
    text: "Uyda eng ko'p kim hazil qiladi?",
    icon: "Smile",
    answers: [
      { text: "Albatta, siz (men)", icon: "Smile" },
      { text: "Ikkalamiz ham: To'xtovsiz kulgilar!", icon: "Sparkles" },
      { 
        text: "Faqat men (siz)", 
        icon: "Heart",
        isPlayful: true,
        playfulMessages: [
          "Balki birga kularmiz?",
          "Hazilkashim o'zimning!",
          "Siz jilmayganda men baxtliman!"
        ]
      }
    ]
  },
  {
    id: 6,
    text: "Meni bir so'z bilan ta'riflasang?",
    icon: "HeartHandshake",
    answers: [
      { text: "Mehribon va samimiy", icon: "HeartHandshake" },
      { text: "Qadrdon va sodiq", icon: "Shield" },
      { text: "Butun mening hayotim", icon: "Heart" },
      { text: "Yuqoridagilarning hammasi!", icon: "Sparkles" }
    ]
  },
  {
    id: 7,
    text: "Birga tinglaydigan qo'shig'imiz qaysi bo'ladi?",
    icon: "Music",
    answers: [
      { text: "Romantik va mayin sevgi taronasi", icon: "Music" },
      { text: "Bizni raqsga tushiradigan quvnoq ohang", icon: "Headphones" },
      { text: "Shunchaki sokin yomg'ir ovozi", icon: "Cloud" },
      { text: "Bir-birimizga aytadigan shirin so'zlar", icon: "Mic" }
    ]
  },
  {
    id: 8,
    text: "Kelajakda qaysi davlatga birga borishni xohlaysan?",
    icon: "Globe",
    answers: [
      { text: "Yaponiya: Sakura daraxtlari ostida", icon: "Trees" },
      { text: "Fransiya: Eyfel minorasi yonida qahva", icon: "Coffee" },
      { text: "Shveytsariya: Yam-yashil tog'lar va sokinlik", icon: "Mountain" },
      { text: "Dunyoning barcha burchaklariga birga!", icon: "Globe" }
    ]
  },
  {
    id: 9,
    text: "Orzudagi uyimiz qanday bo'lsin?",
    icon: "Home",
    answers: [
      { text: "Katta shinam kutubxonali uy", icon: "BookOpen" },
      { text: "Atrofi yashil gullarga burkangan hovli", icon: "Flower" },
      { text: "Shahardagi baland va zamonaviy xonadon", icon: "Building" },
      { text: "Ichida faqat baxt to'la kichik uycha", icon: "Home" }
    ]
  },
  {
    id: 10,
    text: "Bizning eng buyuk birgalikda erishadigan orzuimiz nima?",
    icon: "Baby",
    answers: [
      { text: "Baxtli va ahil, mustahkam oila bo'lish", icon: "Heart" },
      { text: "Bir-birimizni har doim qo'llab-quvvatlash", icon: "HeartHandshake" },
      { text: "Farzandlarimiz quvonchi va shirin kulgusi", icon: "Baby" },
      { text: "Har kuni birga kutib, birga qarish", icon: "Sun" }
    ]
  },
  {
    id: 11,
    text: "Menga eng ko'p qachon kulasan?",
    icon: "Flower",
    answers: [
      { text: "Kutilmaganda menga qaragan paytingizda", icon: "Eye" },
      { text: "Shirin va samimiy hazillar qilganimda", icon: "Smile" },
      { text: "Shunchaki xursand va baxtli bo'lganingizda", icon: "Sparkles" },
      { text: "Har doim, sizni ko'rgan har bir lahzada", icon: "Heart" }
    ]
  },
  {
    id: 12,
    text: "Agar vaqtni to'xtata olsang, qaysi lahzani tanlarding?",
    icon: "Clock",
    answers: [
      { text: "Birinchi bor bir-birimizni ko'rgan onni", icon: "Eye" },
      { text: "Ilk bor 'Sizni sevaman' degan paytimizni", icon: "Sparkles" },
      { text: "To'yimiz kuni baxtdan porlagan paytni", icon: "Calendar" },
      { text: "Hozirgi, shu shirin hayajonli lahzani", icon: "Clock" }
    ]
  },
  {
    id: 13,
    text: "Bir-birimizga bergan eng katta va'damiz nima?",
    icon: "Sparkles",
    answers: [
      { text: "Har qanday holatda ham qo'llarni qo'yib yubormaslik", icon: "HeartHandshake" },
      { text: "Har kuni mehr berish va birga o'sish", icon: "Flame" },
      { text: "Dunyodagi eng baxtli juftlik bo'lish", icon: "Award" },
      { text: "Bir umr sadoqatli va mehribon qolish", icon: "Shield" }
    ]
  },
  {
    id: 14,
    text: "Seni har kuni yana qayta-qayta tanlaymanmi?",
    icon: "MailOpen",
    answers: [
      { text: "Har doim, cheksiz muhabbat bilan", icon: "Heart" },
      { text: "Albatta, mening go'zal taqdirim", icon: "Calendar" },
      { text: "Umrbod va abadiy, boshqa yo'lim yo'q!", icon: "Sparkles" }
    ]
  },
  {
    id: 15,
    text: "Birgalikdagi eng chiroyli hikoyamiz endi boshlanyaptimi?",
    icon: "Infinity",
    answers: [
      { text: "Ha, bu faqat boshlanishi", icon: "Flame" },
      { text: "Eng chiroyli bobi hali oldinda", icon: "Sparkles" },
      { text: "Umrbod birgamiz va birga baxtlimiz", icon: "Heart" }
    ]
  }
];
