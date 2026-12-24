// src/components/BranchesMap.jsx
import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Phone,
  Navigation,
  Check,
  Copy,
  ExternalLink,
  Building2,
  Factory,
  MessageCircle,
  Search,
  X,
  Layers,
  Sparkles,
  Compass,
  Store,
  PhoneCall,
  Maximize2,
  Table as TableIcon,
  LayoutGrid,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useSiteSettings } from "../context/SiteSettingsContext";

export const BRANCHES = [
  {
    id: 1,
    name: "المقر الرئيسي وصرح المصانع - العاشر من رمضان",
    gov: "الشرقية",
    city: "العاشر من رمضان",
    address: "المنطقة الصناعية الثالثة B4، العاشر من رمضان",
    phone: "01144505575",
    mapUrl: "https://maps.app.goo.gl/oPo8iH7z8xPM3ZW16?g_st=ac",
    lat: 30.303949,
    lng: 31.815855,
    served: "العاشر من رمضان، بلبيس، الشرقية، العبور، مدن القناة",
    type: "المجمع الصناعي الرئيسي لكافة خطوط إنتاج التعبئة والتغليف والألومنيوم",
    isHQ: true,
    isIntegrated: true
  },
  {
    id: 2,
    name: "معرض الإسماعيلية",
    gov: "الإسماعيلية",
    city: "الإسماعيلية",
    address: "ميدان عثمان احمد عثمان طريق نزل الشباب خلف مكتبة مصر العامة",
    phone: "01144505514",
    mapUrl: "https://www.google.com/maps/place/30%C2%B036'19.7%22N+32%C2%B017'52.5%22E/@30.6054632,32.2953434,17z/data=!3m1!4b1!4m4!3m3!8m2!3d30.6054632!4d32.2979183?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 30.6054632,
    lng: 32.2979183,
    served: "الإسماعيلية، السويس، بورسعيد، القنطرة، فايد، مدن القناة",
    type: "معرض ونقطة توزيع سريعة لمدن القناة"
  },
  {
    id: 3,
    name: "معرض سموحه",
    gov: "الإسكندرية",
    city: "سموحه",
    address: "سموحه 16 شارع الفردوس السوق التجارى الفرع الثانى",
    phone: "01129105505",
    mapUrl: "https://www.google.com/maps/place/31%C2%B012'33.4%22N+29%C2%B057'05.0%22E/@31.2092689,29.9488054,17z/data=!3m1!4b1!4m4!3m3!8m2!3d31.2092689!4d29.9513803?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 31.2092689,
    lng: 29.9513803,
    served: "سموحه، الاسكندريه والمناطق المجاورة لها بالكامل",
    type: "معرض رئيسي متكامل (عينات تعبئة وتغليف وقطاعات ألومنيوم)",
    isIntegrated: true
  },
  {
    id: 4,
    name: "معرض المندره",
    gov: "الإسكندرية",
    city: "المندره",
    address: "438 شارع جمال عبد الناصر تقاطع شارع مورتنيا",
    phone: "01144505517",
    mapUrl: "https://maps.app.goo.gl/hjAzm25ps6Y7fPP59?g_st=aw",
    lat: 31.278235,
    lng: 30.010067,
    served: "المندره، الاسكندريه والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 5,
    name: "معرض فيصل",
    gov: "الجيزة",
    city: "فيصل",
    address: "345 ش الملك فيصل امام بنك مصر وخير زمان",
    phone: "01144505510",
    mapUrl: "https://www.google.com/maps/place/30%C2%B000'12.8%22N+31%C2%B010'23.8%22E/@30.0035553,31.1706944,17z/data=!3m1!4b1!4m4!3m3!8m2!3d30.0035553!4d31.1732693?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 30.0035553,
    lng: 31.1732693,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض رئيسي متكامل (عينات تعبئة وتغليف وقطاعات ألومنيوم)",
    isIntegrated: true
  },
  {
    id: 6,
    name: "معرض حلوان",
    gov: "القاهرة",
    city: "حلوان",
    address: "18 ش ذكى على مصطفى صفوت امام المقاولون العرب",
    phone: "01111674224",
    mapUrl: "https://www.google.com/maps/search/Hakim+Misr+Paco/@29.8465025,31.3398675,18.5z?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 29.8465025,
    lng: 31.3398675,
    served: "حلوان، القاهره والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 7,
    name: "معرض شبرا مصر",
    gov: "القاهرة",
    city: "شبرا مصر",
    address: "40 شارع شبرا بجوار الحى",
    phone: "01144505513",
    mapUrl: "https://www.google.com/maps?q=30.070114135742188,31.24498176574707&z=17&hl=en",
    lat: 30.070114,
    lng: 31.244982,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 8,
    name: "معرض بورسعيد",
    gov: "بورسعيد",
    city: "بورسعيد",
    address: "حى المناخ خان الخليلى ش الجهاز",
    phone: "01144505529",
    mapUrl: "https://www.google.com/maps?q=31.2672844,32.2862392&z=17&hl=en",
    lat: 31.2672844,
    lng: 32.2862392,
    served: "الإسماعيلية، السويس، بورسعيد، القنطرة، فايد، مدن القناة",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 9,
    name: "معرض اكتوبر",
    gov: "الجيزة",
    city: "اكتوبر",
    address: "الحي السادس مجاورة 6 مجمع الاهرام عند مكتب البريد",
    phone: "01144505523",
    mapUrl: "https://www.google.com/maps/place/29%C2%B056'07.0%22N+30%C2%B054'59.3%22E/@29.9352886,30.9139017,17z/data=!3m1!4b1!4m4!3m3!8m2!3d29.9352886!4d30.9164766?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 29.9352886,
    lng: 30.9164766,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 10,
    name: "معرض جسر السويس",
    gov: "القاهرة",
    city: "جسر السويس",
    address: "١ ه ارض النهضة شارع جسر السويس النزهة",
    phone: "01144505518",
    mapUrl: "https://www.google.com/maps?q=30.1306018,31.3731943&z=17&hl=en",
    lat: 30.1306018,
    lng: 31.3731943,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 11,
    name: "معرض دمياط",
    gov: "دمياط",
    city: "دمياط",
    address: "دمياط ش الاعصر برج الشرق لتأمين",
    phone: "01101958999",
    mapUrl: "https://www.google.com/maps?q=31.4299443,31.8028771&z=17&hl=en",
    lat: 31.4299443,
    lng: 31.8028771,
    served: "دمياط، دمياط والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 12,
    name: "معرض الترجمان",
    gov: "القاهرة",
    city: "الترجمان",
    address: "1 ش الترجمان متفرع ش محمد علي العتبة قسم الموسكي",
    phone: "01144505509",
    mapUrl: "https://www.google.com/maps?q=30.048851,31.25043&z=17&hl=en",
    lat: 30.048851,
    lng: 31.25043,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 13,
    name: "معرض المنصورة",
    gov: "الدقهلية",
    city: "المنصورة",
    address: "عمارات الميناء الجديده عماره 5",
    phone: "01144505503",
    mapUrl: "https://www.google.com/maps?q=31.0392616,31.4035719&z=17&hl=en",
    lat: 31.0392616,
    lng: 31.4035719,
    served: "المنصورة، طلخا، ميت غمر، السنبلاوين، دكرنس، بلقاس، شربين، دمياط، كفر الشيخ",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 14,
    name: "معرض كفر الشيخ",
    gov: "كفر الشيخ",
    city: "كفر الشيخ",
    address: "ش مستشفى العبور امام المركز",
    phone: "01144505512",
    mapUrl: "https://maps.app.goo.gl/ooZQPxKchP9ymFKw7?g_st=aw",
    lat: 31.108409,
    lng: 30.946663,
    served: "كفر الشيخ، كفر الشيخ والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 15,
    name: "معرض طنطا",
    gov: "الغربية",
    city: "طنطا",
    address: "84 ش سعد الدين تقاطع ش طه الحكيم",
    phone: "01144505505",
    mapUrl: "https://www.google.com/maps/place/30%C2%B047'18.7%22N+30%C2%B059'45.3%22E/@30.7885178,30.99333,17z/data=!3m1!4b1!4m4!3m3!8m2!3d30.7885178!4d30.9959049?hl=en&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 30.7885178,
    lng: 30.9959049,
    served: "طنطا، المحلة الكبرى، كفر الزيات، زفتى، سمنود، الغربية",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 16,
    name: "معرض ممتاز",
    gov: "القاهرة",
    city: "العتبة",
    address: "ش ممتاز متفرع من شارع محمد على العتبه قسم الموسكي",
    phone: "01144505506",
    mapUrl: "https://www.google.com/maps?q=30.0481041,31.2503692&z=17&hl=en",
    lat: 30.0481041,
    lng: 31.2503692,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 17,
    name: "معرض المطرية",
    gov: "القاهرة",
    city: "المطرية",
    address: "101 ش المطراوى بجوار القسم القديم",
    phone: "01144505504",
    mapUrl: "https://www.google.com/maps?q=30.123235,31.3079547&z=17&hl=en",
    lat: 30.123235,
    lng: 31.3079547,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 18,
    name: "معرض عين شمس",
    gov: "القاهرة",
    city: "عين شمس",
    address: "عمارة 23 ش عين شمس عزبه النخل الشرقيه امام كوفى شوب ابو الدهب",
    phone: "01144505521",
    mapUrl: "https://www.google.com/maps?q=30.1349645,31.3244581&z=17&hl=en",
    lat: 30.1349645,
    lng: 31.3244581,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 19,
    name: "معرض بهتيم",
    gov: "القليوبية",
    city: "بهتيم",
    address: "حى شرق شبرا الخيمه منطقه ابراهيم بك",
    phone: "01144505522",
    mapUrl: "https://www.google.com/maps?q=30.1336869,31.2706443&z=17&hl=en",
    lat: 30.1336869,
    lng: 31.2706443,
    served: "بهتيم، القليوبية والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 20,
    name: "معرض السبتية",
    gov: "القاهرة",
    city: "السبتية",
    address: "52 ش السبتية بجوار بنك CIB",
    phone: "01157897850",
    mapUrl: "https://www.google.com/maps?q=30.0644501,31.2386942&z=17&hl=en",
    lat: 30.0644501,
    lng: 31.2386942,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 21,
    name: "معرض السويس",
    gov: "السويس",
    city: "السويس",
    address: "السلام 1 امام اسواق البدر",
    phone: "01144505916",
    mapUrl: "https://www.google.com/maps?q=30.0023141,32.4858098&z=17&hl=en",
    lat: 30.0023141,
    lng: 32.4858098,
    served: "الإسماعيلية، السويس، بورسعيد، القنطرة، فايد، مدن القناة",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 22,
    name: "معرض سوهاج",
    gov: "سوهاج",
    city: "سوهاج",
    address: "حى الكوثر ابراج الاوقاف برج رقم 9",
    phone: "01144505511",
    mapUrl: "https://www.google.com/maps?q=26.6139605,31.7779507&z=17&hl=en",
    lat: 26.6139605,
    lng: 31.7779507,
    served: "سوهاج، سوهاج والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 23,
    name: "معرض اسيوط",
    gov: "اسيوط",
    city: "اسيوط",
    address: "ابراج التوحيد ش محمد فريد برج رقم 1",
    phone: "01144505519",
    mapUrl: "https://www.google.com/maps?q=27.1778986,31.1873329&z=17&hl=en",
    lat: 27.1778986,
    lng: 31.1873329,
    served: "اسيوط، اسيوط والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 24,
    name: "معرض امبابه",
    gov: "الجيزة",
    city: "امبابه",
    address: "ش الوحدة نزله كوبرى الساحل امام كنتاكي",
    phone: "01111899753",
    mapUrl: "https://www.google.com/maps?q=30.0862739,31.2211456&z=17&hl=en",
    lat: 30.0862739,
    lng: 31.2211456,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 25,
    name: "معرض مدينة نصر",
    gov: "القاهرة",
    city: "مدينة نصر",
    address: "65 ش مصطفى النحاس",
    phone: "01144505507",
    mapUrl: "https://www.google.com/maps?q=30.053115,31.3487017&z=17&hl=en",
    lat: 30.053115,
    lng: 31.3487017,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض رئيسي متكامل (عينات تعبئة وتغليف وقطاعات ألومنيوم)",
    isIntegrated: true
  },
  {
    id: 26,
    name: "معرض الجيزة",
    gov: "الجيزة",
    city: "الجيزة",
    address: "12 عمارات المانسترلي ش 6 اكتوبر متفرع من ش البحر الاعظم",
    phone: "01111544275",
    mapUrl: "https://www.google.com/maps?q=29.99858,31.2131934&z=17&hl=en",
    lat: 29.99858,
    lng: 31.2131934,
    served: "القاهرة، الجيزة، فيصل، الهرم، وسط البلد، الفجالة، المعادي، مدينة نصر، أكتوبر، زايد",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 27,
    name: "معرض بركه السبع",
    gov: "المنوفية",
    city: "بركه السبع",
    address: "عمارات الروضه السكنيه على الطريق السريع بد بركه السبع",
    phone: "01210549986",
    mapUrl: "https://www.google.com/maps?q=30.6566565,31.0673299&z=17&hl=en",
    lat: 30.6566565,
    lng: 31.0673299,
    served: "شبين الكوم، مدينة السادات، قويسنا، أشمون، بركة السبع، المنوفية",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 28,
    name: "معرض قنا",
    gov: "قنا",
    city: "قنا",
    address: "كوبري المعنه بجوار مستشفى الرحاب",
    phone: "01111789353",
    mapUrl: "https://www.google.com/maps?q=26.1686617,32.7158702&z=17&hl=en",
    lat: 26.1686617,
    lng: 32.7158702,
    served: "قنا، قنا والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 29,
    name: "معرض بنى سويف",
    gov: "بنى سويف",
    city: "بنى سويف",
    address: "30 - مشروع الهيئة العامة لتعاونيات البناء والاسكان - بني سويف الجديدة - بني سويف",
    phone: "01144505525",
    mapUrl: "https://www.google.com/maps/dir/30.2885028,31.7978816/29.034396,31.117582/@29.6505048,32.0229151,9z/data=!3m1!4b1!4m4!4m3!1m1!4e1!1m0?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 29.034396,
    lng: 31.117582,
    served: "بنى سويف، بنى سويف والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 30,
    name: "معرض السلام",
    gov: "القاهرة",
    city: "السلام",
    address: "15 مايو - 15 مايو - مدينة السلام - القاهرة",
    phone: "01144505524",
    mapUrl: "https://www.google.com/maps/dir/30.2885028,31.7978816/30.175725,31.418514/@30.2208681,31.8864379,10z/data=!3m1!4b1!4m4!4m3!1m1!4e1!1m0?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
    lat: 30.175725,
    lng: 31.418514,
    served: "السلام، القاهره والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 31,
    name: "معرض الزقازيق",
    gov: "الشرقية",
    city: "الزقازيق",
    address: "13 - عمارات بنك الاسكان والتعمير - اسكان الحرية - الشرقية",
    phone: "01144505520",
    mapUrl: "https://www.google.com/maps/dir/?api=1&destination=30.587647,31.50225",
    lat: 30.587647,
    lng: 31.50225,
    served: "العاشر من رمضان، بلبيس، الزقازيق، فاقوس، أبو حماد، ههيا، العبور، بدر، الشروق",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  },
  {
    id: 32,
    name: "معرض العباسية",
    gov: "القاهرة",
    city: "العباسية",
    address: "1 - المستشفى اليوناني - الوايلي - القاهرة",
    phone: "01144505511",
    mapUrl: "https://www.google.com/maps/dir/?api=1&destination=30.061776,31.278909",
    lat: 30.061776,
    lng: 31.278909,
    served: "العباسية، القاهره والمناطق المجاورة لها بالكامل",
    type: "معرض ومبيعات رسمية - عينات واستلام طلبيات"
  }
];

export default function BranchesMap({ className = "" }) {
  const { settings, buildWhatsAppUrl } = useSiteSettings();
  const [selectedGov, setSelectedGov] = useState("الكل");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeBranchId, setActiveBranchId] = useState(1);
  const [viewMode, setViewMode] = useState("directory"); // "directory" or "cards"
  const [copiedId, setCopiedId] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});

  // Extract unique governorates and counts
  const governorates = useMemo(() => {
    const counts = {};
    BRANCHES.forEach((b) => {
      counts[b.gov] = (counts[b.gov] || 0) + 1;
    });
    const list = Object.entries(counts).map(([gov, count]) => ({ gov, count }));
    list.sort((a, b) => b.count - a.count);
    return [{ gov: "الكل", count: BRANCHES.length }, ...list];
  }, []);

  // Filtered branches
  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BRANCHES.filter((b) => {
      const matchGov = selectedGov === "الكل" || b.gov === selectedGov;
      const matchQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.gov.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.served.toLowerCase().includes(q) ||
        b.phone.includes(q);
      return matchGov && matchQuery;
    });
  }, [selectedGov, searchQuery]);

  const activeBranch = useMemo(() => {
    return BRANCHES.find((b) => b.id === activeBranchId) || filteredBranches[0] || BRANCHES[0];
  }, [activeBranchId, filteredBranches]);

  // Group filtered branches by Governorate for the Directory View
  const groupedBranches = useMemo(() => {
    const groups = {};
    filteredBranches.forEach((b) => {
      if (!groups[b.gov]) groups[b.gov] = [];
      groups[b.gov].push(b);
    });
    return groups;
  }, [filteredBranches]);

  // Initialize and manage the Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Create Leaflet Map centered on Egypt
      const map = L.map(mapContainerRef.current, {
        center: [30.0444, 31.2357], // Cairo center
        zoom: 7,
        scrollWheelZoom: true, // تفعيل الزوم بعجلة الماوس
        doubleClickZoom: true,  // تفعيل الزوم بالنقر المزدوج
        touchZoom: true,        // تفعيل الزوم باللمس
        zoomControl: true,      // أزرار الزوم + و -
        attributionControl: false
      });

      // Standard OpenStreetMap tiles (100% Free, Reliable, No API Key required)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    if (map && map.scrollWheelZoom) {
      map.scrollWheelZoom.enable();
      map.doubleClickZoom.enable();
    }

    // Clear existing markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    // Custom Icon Generator with number pin
    const createMarkerIcon = (branch, isSelected) => {
      const isHQ = branch.isHQ;
      const isIntegrated = branch.isIntegrated;
      const bg = isHQ
        ? "#d97706"
        : isSelected
        ? "#1a3a6b"
        : isIntegrated
        ? "#16a34a"
        : "#0284c7";

      const size = isHQ || isSelected ? 34 : 28;

      return L.divIcon({
        className: "custom-leaflet-marker",
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            <div style="
              width: ${size}px;
              height: ${size}px;
              border-radius: 50%;
              background: ${bg};
              color: #ffffff;
              font-family: system-ui, -apple-system, sans-serif;
              font-weight: 800;
              font-size: ${size > 30 ? '12px' : '11px'};
              display: flex;
              align-items: center;
              justify-content: center;
              border: 2.5px solid #ffffff;
              box-shadow: 0 4px 10px rgba(0,0,0,0.3);
              transition: all 0.2s ease;
            ">
              ${branch.id}
            </div>
            ${isHQ ? '<div style="position: absolute; top: -7px; right: -7px; background: #dc2626; color: #fff; font-size: 8px; font-weight: 900; padding: 1px 4px; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">HQ</div>' : ''}
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2 - 4]
      });
    };

    // Plot all 32 branches (or filtered branches)
    const bounds = [];

    BRANCHES.forEach((b) => {
      const isSelected = b.id === activeBranchId;
      const marker = L.marker([b.lat, b.lng], {
        icon: createMarkerIcon(b, isSelected)
      }).addTo(map);

      // Popup Content
      const popupHtml = `
        <div dir="rtl" style="font-family: inherit; min-width: 200px; padding: 4px; text-align: right;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px;">
            <span style="font-size: 10px; font-weight: bold; background: #e0f2fe; color: #0369a1; padding: 2px 6px; border-radius: 6px;">
              فرع #${b.id} · ${b.gov}
            </span>
            ${b.isHQ ? '<span style="font-size: 9px; font-weight: bold; background: #fef3c7; color: #b45309; padding: 1px 5px; border-radius: 4px;">صرح المصانع</span>' : ''}
          </div>
          <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 900; color: #0f172a; line-height: 1.3;">
            ${b.name}
          </h4>
          <p style="margin: 0 0 6px 0; font-size: 11px; color: #475569; line-height: 1.4;">
            📍 ${b.address}
          </p>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-top: 6px; border-top: 1px solid #e2e8f0;">
            <a href="tel:${b.phone}" style="font-size: 11px; font-weight: bold; color: #16a34a; text-decoration: none;" dir="ltr">
              📞 ${b.phone}
            </a>
            <a href="${b.mapUrl}" target="_blank" rel="noopener noreferrer" style="font-size: 10px; font-weight: bold; background: #1a3a6b; color: #ffffff; padding: 3px 8px; border-radius: 6px; text-decoration: none; display: inline-flex; align-items: center; gap: 3px;">
              لوكيشن الخريطة 📍
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { closeButton: false });

      marker.on("click", () => {
        setActiveBranchId(b.id);
      });

      markersRef.current[b.id] = marker;

      // Include in bounds if matching current filter
      if (selectedGov === "الكل" || b.gov === selectedGov) {
        bounds.push([b.lat, b.lng]);
      }
    });

    // Fit map view to current filter
    if (bounds.length > 0) {
      if (selectedGov === "الكل" && !searchQuery) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      } else {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }
  }, [selectedGov, searchQuery]);

  // When activeBranchId changes, fly map to it and open its popup
  useEffect(() => {
    if (!mapInstanceRef.current || !activeBranch) return;
    const marker = markersRef.current[activeBranch.id];
    if (marker) {
      mapInstanceRef.current.flyTo([activeBranch.lat, activeBranch.lng], 14, {
        duration: 0.8
      });
      marker.openPopup();
    }
  }, [activeBranchId]);

  const handleCopy = (id, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const getWhatsappUrl = (b) => {
    const text = `مرحباً، أود الاستفسار عن منتجات وعينات ${b.name} (${b.gov} - ${b.city})`;
    return buildWhatsAppUrl(text);
  };

  const handleResetMap = () => {
    setSelectedGov("الكل");
    setSearchQuery("");
    if (mapInstanceRef.current) {
      const allBounds = BRANCHES.map((b) => [b.lat, b.lng]);
      mapInstanceRef.current.fitBounds(allBounds, { padding: [40, 40] });
    }
  };

  return (
    <section dir="rtl" id="branches-map" className={`py-12 sm:py-16 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/90 text-brand-blue text-xs font-bold mb-3 shadow-xs">
            <Compass size={14} className="text-brand-blue" />
            <span>خريطة ودليل الفروع والمعارض الرسمية لمجموعة حكيم</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight mb-2.5">
            {settings.kpis?.branches || 31} فرعاً ومعرضاً في 17 محافظة على مستوى الجمهورية
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
            جميع المقرات مجهزة بعينات المنتجات وكتالوجات المقاسات (تعبئة وتغليف، ألومنيوم معماري، ومواسير بنية تحتية). اضغط على أي فرع بالخريطة أو القائمة للتنقل المباشر.
          </p>

          {/* Quick Header Indicators */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
            <div className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-1.5 text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>{settings.kpis?.branches || 31} فرع ومعرض</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-1.5 text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              <span>17 محافظة مغطاة</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 shadow-xs flex items-center gap-1.5 text-amber-800">
              <Factory size={14} className="text-amber-600" />
              <span>صرح المصانع: العاشر من رمضان B4</span>
            </div>
            <a
              href={`tel:${String(settings.hotline_mobile || "").replace(/\s+/g, "")}`}
              className="px-3.5 py-1.5 rounded-xl bg-brand-green text-white hover:bg-brand-greenDark shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <PhoneCall size={13} />
              <span>المبيعات الموحد: <strong dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }} className="font-mono inline-block">{settings.hotline_mobile}</strong></span>
            </a>
          </div>
        </div>

        {/* Filter Bar: Search + Governorates + View Mode */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-3.5">
            
            {/* Search Box */}
            <div className="relative w-full md:w-80">
              <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم الفرع، المدينة، العنوان، المنطقة..."
                className="w-full pr-10 pl-8 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue bg-slate-50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* View Mode Switcher + Reset Map Button */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              <button
                type="button"
                onClick={handleResetMap}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                title="إعادة ضبط الخريطة لعرض كافة فروع مصر"
              >
                <Maximize2 size={13} />
                <span>عرض مصر كاملة</span>
              </button>

              <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode("directory")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    viewMode === "directory"
                      ? "bg-white text-brand-blue shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <TableIcon size={14} />
                  <span>دليل مصنف</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    viewMode === "cards"
                      ? "bg-white text-brand-blue shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <LayoutGrid size={14} />
                  <span>بطاقات</span>
                </button>
              </div>
            </div>

          </div>

          {/* Governorate Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {governorates.map((item) => {
              const active = selectedGov === item.gov;
              return (
                <button
                  key={item.gov}
                  type="button"
                  onClick={() => setSelectedGov(item.gov)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-brand-blue text-white shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  <span>{item.gov}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-500 font-normal"
                  }`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Master Interactive Leaflet Map Box */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden mb-8 relative">
          
          {/* Top Banner on Map */}
          <div className="p-3.5 sm:p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-xs sm:text-sm">
                الخريطة الحية: انقر على أي رقم فرع بالخريطة للتفاصيل السريعة
              </span>
            </div>

            {/* Quick Map Legend */}
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                <span>صرح المصانع (HQ)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                <span>معارض رئيسية</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
                <span>نقاط مبيعات وتوزيع</span>
              </span>
            </div>
          </div>

          {/* Leaflet Map Canvas */}
          <div
            ref={mapContainerRef}
            className="w-full h-[400px] sm:h-[480px] lg:h-[520px] bg-slate-100 z-10"
            style={{ width: "100%" }}
          />

          {/* Active Branch Quick Detail Footer directly attached to Map */}
          {activeBranch && (
            <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-start gap-3 w-full md:w-auto">
                <div className="w-10 h-10 rounded-2xl bg-brand-blue text-white flex items-center justify-center font-black text-sm shrink-0">
                  {activeBranch.id}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-black text-slate-900 text-sm sm:text-base">
                      {activeBranch.name}
                    </h3>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-blue border border-blue-200">
                      {activeBranch.gov} · {activeBranch.city}
                    </span>
                    {activeBranch.isHQ && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        صرح المصانع الرئيسي
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 flex items-center gap-1">
                    <MapPin size={13} className="text-brand-blue shrink-0" />
                    <span>{activeBranch.address}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <a
                  href={`tel:${activeBranch.phone}`}
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Phone size={14} className="text-emerald-600" />
                  <span dir="ltr">{activeBranch.phone}</span>
                </a>

                <a
                  href={activeBranch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Navigation size={13} />
                  <span>لوكيشن الخريطة 📍</span>
                </a>

                <a
                  href={getWhatsappUrl(activeBranch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-brand-green transition-colors"
                  title="استفسار واتساب"
                >
                  <MessageCircle size={16} />
                </a>
              </div>
            </div>
          )}

        </div>

        {/* ────────────────────────────────────────────────────────── */}
        {/* NEW & CLEAN PRESENTATION MODES FOR BRANCHES BELOW THE MAP */}
        {/* ────────────────────────────────────────────────────────── */}

        {/* MODE 1: Directory Grouped by Governorate (Clean Corporate Layout) */}
        {viewMode === "directory" ? (
          <div className="space-y-6">
            {Object.entries(groupedBranches).map(([govName, branches]) => (
              <div
                key={govName}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                {/* Governorate Header */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-blue" />
                    <h3 className="font-black text-slate-900 text-sm sm:text-base">
                      محافظة {govName}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {branches.length} {branches.length === 1 ? "فرع" : "فروع"}
                  </span>
                </div>

                {/* Branches List Rows in this Governorate */}
                <div className="divide-y divide-slate-100">
                  {branches.map((b) => {
                    const isSelected = b.id === activeBranchId;
                    return (
                      <div
                        key={b.id}
                        className={`p-4 sm:p-5 transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                          isSelected ? "bg-blue-50/40" : "hover:bg-slate-50/60"
                        }`}
                      >
                        {/* Branch Basic Info */}
                        <div className="flex items-start gap-3 flex-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveBranchId(b.id);
                              document.getElementById("branches-map")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 transition-all ${
                              b.isHQ
                                ? "bg-amber-500 text-white shadow-xs"
                                : isSelected
                                ? "bg-brand-blue text-white shadow-xs"
                                : "bg-slate-100 text-slate-700 hover:bg-brand-blue hover:text-white"
                            }`}
                            title="عرض وتكبير الفرع على الخريطة"
                          >
                            {b.id}
                          </button>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-black text-slate-900 text-sm sm:text-base">
                                {b.name}
                              </h4>
                              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                {b.city}
                              </span>
                              {b.isHQ ? (
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                  صرح المصانع الرئيسي
                                </span>
                              ) : b.isIntegrated ? (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                  معرض رئيسي متكامل
                                </span>
                              ) : null}
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed flex items-center gap-1.5">
                              <MapPin size={13} className="text-slate-400 shrink-0" />
                              <span>{b.address}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(b.id, b.address)}
                                className="text-[10px] text-brand-blue hover:underline inline-flex items-center gap-0.5 mr-1"
                              >
                                {copiedId === b.id ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                                <span>{copiedId === b.id ? "تم النسخ" : "نسخ"}</span>
                              </button>
                            </p>

                            <p className="text-[11px] text-slate-500">
                              <strong className="text-slate-700">المناطق المخدومة: </strong>
                              {b.served}
                            </p>
                          </div>
                        </div>

                        {/* Direct Actions Column */}
                        <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-2 lg:pt-0">
                          <a
                            href={`tel:${b.phone}`}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <Phone size={13} />
                            <span dir="ltr">{b.phone}</span>
                          </a>

                          <a
                            href={b.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
                          >
                            <Navigation size={12} />
                            <span>اللوكيشن 📍</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveBranchId(b.id);
                              document.getElementById("branches-map")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-brand-blue text-slate-700 hover:text-brand-blue text-xs font-bold transition-colors"
                          >
                            على الخريطة
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* MODE 2: Compact Modern Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBranches.map((b) => {
              const isSelected = b.id === activeBranchId;
              return (
                <div
                  key={b.id}
                  className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? "border-brand-blue ring-2 ring-brand-blue/20 shadow-md"
                      : "border-slate-200/90 hover:border-brand-blue/50 hover:shadow-xs"
                  }`}
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-black text-brand-blue bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200">
                        فرع #{b.id} · {b.gov}
                      </span>
                      {b.isHQ ? (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          صرح المصانع
                        </span>
                      ) : b.isIntegrated ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          معرض متكامل
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          مبيعات رسمية
                        </span>
                      )}
                    </div>

                    <h4 className="font-black text-sm sm:text-base text-slate-900 mb-1.5">
                      {b.name}
                    </h4>

                    <p className="text-xs text-slate-600 line-clamp-2 mb-2 leading-relaxed">
                      📍 {b.address}
                    </p>

                    <div className="p-2 rounded-xl bg-slate-50 text-[11px] text-slate-500 mb-3 leading-snug">
                      <strong className="text-slate-700 block mb-0.5">المناطق المخدومة:</strong>
                      <span className="line-clamp-2">{b.served}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 mb-3 text-xs">
                      <a href={`tel:${b.phone}`} className="font-bold text-slate-800 hover:text-brand-green flex items-center gap-1" dir="ltr">
                        <Phone size={12} className="text-brand-green" />
                        <span>{b.phone}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(b.id, b.address)}
                        className="text-[10px] text-slate-500 hover:text-brand-blue flex items-center gap-1"
                      >
                        {copiedId === b.id ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                        <span>{copiedId === b.id ? "تم النسخ" : "نسخ العنوان"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={b.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-[11px] font-bold text-center flex items-center justify-center gap-1 transition-colors"
                      >
                        <Navigation size={12} />
                        <span>اللوكيشن 📍</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBranchId(b.id);
                          document.getElementById("branches-map")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="py-1.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors"
                      >
                        على الخريطة
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty Search Fallback */}
        {filteredBranches.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8">
            <Store size={40} className="mx-auto text-slate-300 mb-2" />
            <h4 className="text-sm font-bold text-slate-800 mb-1">لم نجد فرعاً يطابق بحثك</h4>
            <p className="text-xs text-slate-500 mb-4">جرب البحث باسم محافظة أخرى أو مسح نص البحث.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedGov("الكل");
                setSearchQuery("");
              }}
              className="px-4 py-2 bg-brand-blue text-white text-xs font-bold rounded-xl"
            >
              عرض جميع الفروع (32 فرع)
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
