import type { SafeCommandReference, TroubleshootingGuide } from '../types/it';

export const TROUBLESHOOTING_GUIDES: ReadonlyArray<TroubleshootingGuide> = [
  // ===========================================================================
  // Android Troubleshooting (8 Guides)
  // ===========================================================================
  {
    id: 'android-slow',
    platform: 'android',
    title: {
      en: 'Android Phone Running Slow',
      bn: 'ফোন স্লো হলে করণীয়',
    },
    summary: {
      en: 'Sluggish animations, delayed app launches, or lagging touch responses.',
      bn: 'অ্যাপ খুলতে দেরি হওয়া, স্ক্রল আটকে যাওয়া বা ফোন ধীর হয়ে যাওয়া।',
    },
    causes: [
      {
        en: 'Too many background apps consuming RAM and CPU.',
        bn: 'ব্যাকগ্রাউন্ডে বেশি অ্যাপ চলায় RAM ও CPU ব্যস্ত থাকা।',
      },
      {
        en: 'Internal storage nearly full (less than 15% free).',
        bn: 'ফোনের ইন্টারনাল স্টোরেজ প্রায় পূর্ণ হয়ে যাওয়া (১৫%-এর কম খালি)।',
      },
      {
        en: 'Pending Android or app updates, or cached junk files.',
        bn: 'সিস্টেম বা অ্যাপ আপডেট বাকি থাকা এবং অতিরিক্ত ক্যাশ জমা।',
      },
    ],
    steps: [
      {
        en: 'Restart the phone once to clear stuck background processes.',
        bn: 'আটকে থাকা ব্যাকগ্রাউন্ড প্রসেস পরিষ্কার করতে ফোনটি একবার রিস্টার্ট করুন।',
      },
      {
        en: 'Check Settings → Storage and keep at least 15–20% free space.',
        bn: 'Settings → Storage-এ গিয়ে অন্তত ১৫–২০% জায়গা খালি রাখুন।',
      },
      {
        en: 'Uninstall unused apps and disable heavy live wallpapers/widgets.',
        bn: 'অপ্রয়োজনীয় অ্যাপ আনইনস্টল করুন এবং ভারী লাইভ ওয়ালপেপার/উইজেট বন্ধ করুন।',
      },
      {
        en: 'Update Android system and core apps from Google Play Store.',
        bn: 'Google Play Store থেকে অ্যাপ ও Android সিস্টেম আপডেট করুন।',
      },
      {
        en: 'Clear cache of the slowest apps (Settings → Apps → Storage → Clear cache).',
        bn: 'বেশি স্লো অ্যাপগুলোর ক্যাশ মুছুন (Settings → Apps → Storage → Clear cache)।',
      },
    ],
    safetyWarning: {
      en: 'Avoid third-party "RAM booster" apps and never tap "Clear storage/data" unless you have backed up that app.',
      bn: 'থার্ড-পার্টি "RAM Booster" অ্যাপ ব্যবহার করবেন না এবং ব্যাকআপ ছাড়া "Clear storage/data" চাপবেন না।',
    },
    verifyQuestion: {
      en: 'Do apps open smoothly and respond quickly without lag now?',
      bn: 'এখন কি অ্যাপগুলো দ্রুত ও মসৃণভাবে খুলছে?',
    },
    aiPrompt: {
      en: 'My Android phone is still slow after restarting and clearing cache. Give me safe next steps to find which app is causing lag.',
      bn: 'রিস্টার্ট ও ক্যাশ পরিষ্কারের পরও আমার Android ফোন স্লো লাগছে। কোন অ্যাপ ফোনের গতি কমাচ্ছে তা নিরাপদভাবে কীভাবে খুঁজে বের করব?',
    },
  },
  {
    id: 'android-hang',
    platform: 'android',
    title: {
      en: 'Phone Frozen or Unresponsive',
      bn: 'ফোন হ্যাং বা ফ্রিজ হলে করণীয়',
    },
    summary: {
      en: 'Screen stops responding to touch, stays black, or freezes inside an app.',
      bn: 'স্ক্রিনে টাচ কাজ না করা, কোনো অ্যাপে আটকে থাকা বা স্ক্রিন জমে যাওয়া।',
    },
    causes: [
      {
        en: 'A single app crashed and blocked the UI thread.',
        bn: 'কোনো একটি অ্যাপ ক্র্যাশ করে পুরো স্ক্রিন আটকে দিয়েছে।',
      },
      {
        en: 'Low available memory on heavy multitasking.',
        bn: 'একসাথে অনেক ভারী অ্যাপ চলায় RAM শেষ হয়ে যাওয়া।',
      },
      {
        en: 'Software glitch or faulty screen protector affecting touch.',
        bn: 'সফটওয়্যার বাগ অথবা ক্ষতিগ্রস্ত স্ক্রিন প্রটেক্টরের কারণে টাচ সমস্যা।',
      },
    ],
    steps: [
      {
        en: 'Wait 15–20 seconds to let Android show the "App isn\'t responding" dialog.',
        bn: '১৫–২০ সেকেন্ড অপেক্ষা করুন যাতে Android "App isn\'t responding" অপশন দেখায়।',
      },
      {
        en: 'Press the lock/power button briefly, wait 5 seconds, and wake the screen.',
        bn: 'পাওয়ার বাটন একবার চেপে স্ক্রিন বন্ধ করে ৫ সেকেন্ড পর আবার চালু করুন।',
      },
      {
        en: 'Perform a force restart: hold Power + Volume Down for 10–15 seconds.',
        bn: 'ফোর্স রিস্টার্ট করুন: Power + Volume Down বাটন একসাথে ১০–১৫ সেকেন্ড ধরে রাখুন।',
      },
      {
        en: 'If it freezes repeatedly, boot into Safe Mode (hold Power Off on screen) to test.',
        bn: 'বারবার হ্যাং হলে Safe Mode-এ চালু করে দেখুন কোনো থার্ড-পার্টি অ্যাপ দায়ী কি না।',
      },
      {
        en: 'Uninstall the last app you installed or updated right before freezing began.',
        bn: 'সমস্যা শুরু হওয়ার আগে সর্বশেষ ইনস্টল বা আপডেট করা অ্যাপটি আনইনস্টল করুন।',
      },
    ],
    safetyWarning: {
      en: 'Do not confuse Safe Mode with Factory Reset. Never factory reset before backing up photos, contacts, and chats.',
      bn: 'Safe Mode ও Factory Reset এক নয়। ছবি, কন্টাক্ট ও চ্যাট ব্যাকআপ ছাড়া কখনোই Factory Reset করবেন না।',
    },
    verifyQuestion: {
      en: 'Is the screen responsive and staying stable without freezing?',
      bn: 'ফোনের স্ক্রিন কি এখন ঠিকমতো কাজ করছে এবং আর হ্যাং হচ্ছে না?',
    },
    aiPrompt: {
      en: 'My Android phone freezes randomly even after a force restart. How do I safely check if a rogue app is causing it?',
      bn: 'ফোর্স রিস্টার্টের পরও আমার Android ফোন হঠাৎ হ্যাং হয়ে যাচ্ছে। কোনো অ্যাপের কারণে হচ্ছে কি না নিরাপদভাবে কীভাবে বুঝব?',
    },
  },
  {
    id: 'android-battery',
    platform: 'android',
    title: {
      en: 'Battery Draining Quickly',
      bn: 'ব্যাটারি দ্রুত শেষ হলে করণীয়',
    },
    summary: {
      en: 'Charge drops unusually fast even with light or standby usage.',
      bn: 'কম ব্যবহার করেও বা স্ট্যান্ডবাই অবস্থায় চার্জ দ্রুত কমে যাওয়া।',
    },
    causes: [
      {
        en: 'High screen brightness, 5G weak signal, or always-on GPS/Bluetooth.',
        bn: 'বেশি ব্রাইটনেস, দুর্বল নেটওয়ার্ক সিগন্যাল বা সবসময় চালু থাকা GPS/Bluetooth।',
      },
      {
        en: 'Background apps waking the CPU frequently (social/video apps).',
        bn: 'ব্যাকগ্রাউন্ডে সোশ্যাল বা ভিডিও অ্যাপ বারবার CPU ব্যবহার করা।',
      },
      {
        en: 'Aging lithium-ion battery with reduced capacity.',
        bn: 'পুরনো ব্যাটারির চার্জ ধরে রাখার ক্ষমতা কমে যাওয়া।',
      },
    ],
    steps: [
      {
        en: 'Open Settings → Battery → Battery usage to spot the top draining apps.',
        bn: 'Settings → Battery → Battery usage খুলে কোন অ্যাপ বেশি চার্জ নিচ্ছে দেখুন।',
      },
      {
        en: 'Set non-essential draining apps to "Restricted" background usage.',
        bn: 'অপ্রয়োজনীয় অ্যাপগুলোর ব্যাকগ্রাউন্ড ব্যবহার "Restricted" করে দিন।',
      },
      {
        en: 'Lower screen brightness, use Dark Mode, and shorten screen timeout to 30s–1m.',
        bn: 'ব্রাইটনেস কমান, Dark Mode চালু করুন এবং স্ক্রিন টাইমআউট ৩০ সেকেন্ড–১ মিনিট দিন।',
      },
      {
        en: 'Turn off GPS, Hotspot, and Bluetooth when not actively needed.',
        bn: 'প্রয়োজন না থাকলে GPS, Hotspot ও Bluetooth বন্ধ রাখুন।',
      },
      {
        en: 'Use Battery Saver mode when mobile signal is weak or traveling.',
        bn: 'দুর্বল নেটওয়ার্কে বা ভ্রমণের সময় Battery Saver চালু রাখুন।',
      },
    ],
    safetyWarning: {
      en: 'Avoid draining the battery to 0% repeatedly and stop using any battery that looks swollen.',
      bn: 'বারবার ০% পর্যন্ত চার্জ শেষ করবেন না। ব্যাটারি ফুলে গেলে ব্যবহার বন্ধ করে সার্ভিস সেন্টারে নিন।',
    },
    verifyQuestion: {
      en: 'Did standby and screen-on battery life noticeably improve?',
      bn: 'ব্যাকগ্রাউন্ড ও সাধারণ ব্যবহারে ব্যাটারি ব্যাকআপ কি আগের চেয়ে ভালো হয়েছে?',
    },
    aiPrompt: {
      en: 'How can I diagnose whether fast Android battery drain is caused by software or an aging battery?',
      bn: 'Android ফোনের ব্যাটারি দ্রুত শেষ হওয়ার কারণ সফটওয়্যার নাকি পুরনো ব্যাটারি—তা কীভাবে বুঝব?',
    },
  },
  {
    id: 'android-overheat',
    platform: 'android',
    title: {
      en: 'Phone Overheating',
      bn: 'ফোন অতিরিক্ত গরম হলে করণীয়',
    },
    summary: {
      en: 'Device feels hot to the touch during charging, video, gaming, or idle time.',
      bn: 'চার্জ দেওয়ার সময়, ভিডিও/গেম খেলায় বা সাধারণ অবস্থাতেই ফোন বেশি গরম হয়ে যাওয়া।',
    },
    causes: [
      {
        en: 'Heavy gaming, video recording, or Local AI running inside a thick case.',
        bn: 'মোটা কভার পরিয়ে ভারী গেম, ভিডিও রেকর্ডিং বা লোকাল AI চালানো।',
      },
      {
        en: 'Charging in direct sunlight or using damaged/non-original adapters.',
        bn: 'রোদে চার্জ দেওয়া অথবা নন-অরিজিনাল বা ত্রুটিপূর্ণ চার্জার ব্যবহার।',
      },
      {
        en: 'Stuck background sync or weak mobile data forcing max radio power.',
        bn: 'দুর্বল নেটওয়ার্ক সিগন্যাল বা ব্যাকগ্রাউন্ড অ্যাপ আটকে থাকা।',
      },
    ],
    steps: [
      {
        en: 'Close heavy apps, remove the phone case, and let it rest in a cool shaded place.',
        bn: 'ভারী অ্যাপ বন্ধ করুন, ফোনের কভার খুলে ছায়ায় ঠান্ডা হতে দিন।',
      },
      {
        en: 'Unplug the charger if it gets very hot while charging; avoid gaming while plugged in.',
        bn: 'চার্জিংয়ের সময় অতিরিক্ত গরম হলে চার্জার খুলুন এবং চার্জে বসিয়ে গেম খেলবেন না।',
      },
      {
        en: 'Switch on Airplane Mode briefly to stop runaway network retries while cooling.',
        bn: 'ঠান্ডা হওয়ার সময় কিছুক্ষণের জন্য Airplane Mode চালু রাখতে পারেন।',
      },
      {
        en: 'Check Settings → Battery usage for any background app stuck at high CPU.',
        bn: 'Settings → Battery usage দেখে কোন অ্যাপ ব্যাকগ্রাউন্ডে বেশি কাজ করছে তা বন্ধ করুন।',
      },
    ],
    safetyWarning: {
      en: 'Never put a hot phone in a refrigerator or freezer — condensation can permanently damage the circuit board.',
      bn: 'গরম ফোন কখনোই ফ্রিজে রাখবেন না—জলীয় বাষ্প জমে মাদারবোর্ড স্থায়ীভাবে নষ্ট হতে পারে।',
    },
    verifyQuestion: {
      en: 'Has the phone returned to a comfortable normal temperature?',
      bn: 'ফোন কি এখন স্বাভাবিক তাপমাত্রায় ফিরে এসেছে?',
    },
    aiPrompt: {
      en: 'My Android phone gets hot even when idle on Wi-Fi. Give me safe steps to find the cause.',
      bn: 'Wi-Fi-তে সাধারণ অবস্থায়ও আমার Android ফোন গরম হচ্ছে। নিরাপদভাবে কারণ খুঁজে বের করার উপায় বলো।',
    },
  },
  {
    id: 'android-wifi',
    platform: 'android',
    title: {
      en: 'Android Wi-Fi & Internet Issues',
      bn: 'Wi-Fi ও ইন্টারনেট সমস্যা',
    },
    summary: {
      en: 'Connected without internet, frequent drops, or failing to load websites.',
      bn: 'Wi-Fi সংযুক্ত থাকলেও ইন্টারনেট না চলা, বারবার ডিসকানেক্ট বা ধীর গতি।',
    },
    causes: [
      {
        en: 'Stale DNS cache or router lease conflict.',
        bn: 'পুরনো DNS ক্যাশ বা রাউটারের IP লিজ সমস্যা।',
      },
      {
        en: 'Wrong date/time causing HTTPS certificate errors.',
        bn: 'ফোনের তারিখ ও সময় ভুল থাকায় HTTPS সংযোগ ব্যর্থ হওয়া।',
      },
      {
        en: 'Router ISP outage or private DNS / VPN blocking traffic.',
        bn: 'ISP ইন্টারনেট সমস্যা অথবা VPN / Private DNS ব্লক করা।',
      },
    ],
    steps: [
      {
        en: 'Toggle Airplane Mode ON for 10 seconds, then OFF.',
        bn: 'Airplane Mode ১০ সেকেন্ড চালু রেখে আবার বন্ধ করুন।',
      },
      {
        en: 'Temporarily pause any active VPN or set Private DNS to Automatic to test.',
        bn: 'চালু থাকা VPN সাময়িকভাবে বন্ধ করুন এবং Private DNS "Automatic" করে পরীক্ষা করুন।',
      },
      {
        en: 'Tap Forget on the Wi-Fi network and reconnect using the password.',
        bn: 'Wi-Fi নেটওয়ার্কটি Forget করে পাসওয়ার্ড দিয়ে আবার সংযুক্ত করুন।',
      },
      {
        en: 'Verify Settings → Date & Time is set to Automatic.',
        bn: 'Settings → Date & Time-এ গিয়ে Automatic চালু আছে কি না দেখুন।',
      },
      {
        en: 'Restart the Wi-Fi router for 30 seconds and test on another device.',
        bn: 'Wi-Fi রাউটার ৩০ সেকেন্ড বন্ধ রেখে চালু করুন এবং অন্য ডিভাইসে ইন্টারনেট যাচাই করুন।',
      },
    ],
    safetyWarning: {
      en: 'Only reset Network Settings if needed — it removes saved Wi-Fi passwords and Bluetooth pairings.',
      bn: 'একান্ত প্রয়োজন না হলে Network Settings রিসেট করবেন না—এতে সেভ করা Wi-Fi পাসওয়ার্ড ও Bluetooth পেয়ারিং মুছে যাবে।',
    },
    verifyQuestion: {
      en: 'Can your phone open web pages reliably on Wi-Fi/mobile data now?',
      bn: 'এখন কি ফোনে Wi-Fi বা মোবাইল ডেটা দিয়ে স্বাভাবিকভাবে ইন্টারনেট চলছে?',
    },
    aiPrompt: {
      en: 'My Android phone says "Connected, no internet" on my home Wi-Fi. Walk me through fixing it step by step.',
      bn: 'আমার Android ফোনে Wi-Fi "Connected, no internet" দেখাচ্ছে। ধাপে ধাপে সমাধানের উপায় বলো।',
    },
  },
  {
    id: 'android-storage',
    platform: 'android',
    title: {
      en: 'Storage Full',
      bn: 'স্টোরেজ ফুল হলে করণীয়',
    },
    summary: {
      en: 'Cannot install apps, take photos, or update Android due to low space.',
      bn: 'জায়গা না থাকায় নতুন অ্যাপ ইনস্টল, ছবি তোলা বা আপডেট করা যাচ্ছে না।',
    },
    causes: [
      {
        en: 'Messaging apps (WhatsApp/Telegram) accumulating forwarded videos.',
        bn: 'WhatsApp/Telegram-এ জমে থাকা বড় ভিডিও ও ফাইল।',
      },
      {
        en: 'Old Downloads, screen recordings, duplicate photos, or app caches.',
        bn: 'পুরনো ডাউনলোড, স্ক্রিন রেকর্ডিং, ডুপ্লিকেট ছবি ও বড় অ্যাপ ক্যাশ।',
      },
      {
        en: 'Trash/Recycle bin inside Gallery/Files still holding deleted files.',
        bn: 'গ্যালারি বা ফাইল ম্যানেজারের Trash বিন খালি না করা।',
      },
    ],
    steps: [
      {
        en: 'Open Settings → Storage (or Google Files) to see which category is largest.',
        bn: 'Settings → Storage বা Google Files খুলে কোন ক্যাটাগরি বেশি জায়গা নিয়েছে দেখুন।',
      },
      {
        en: 'Empty the Trash/Bin folder in Google Photos, Gallery, and Files app.',
        bn: 'Gallery, Google Photos ও Files অ্যাপের Trash/Bin ফোল্ডার খালি করুন।',
      },
      {
        en: 'Review WhatsApp → Storage and data → Manage storage to remove huge videos.',
        bn: 'WhatsApp → Storage and data → Manage storage থেকে বড় অপ্রয়োজনীয় ভিডিও মুছুন।',
      },
      {
        en: 'Delete old APK/PDF files from the Downloads folder that you no longer need.',
        bn: 'Downloads ফোল্ডারের পুরনো অপ্রয়োজনীয় APK বা বড় ফাইল মুছে ফেলুন।',
      },
      {
        en: 'Keep cached Local AI models if you use offline chat; delete only unused apps.',
        bn: 'অফলাইন চ্যাটের জন্য ক্যাশ করা Local AI মডেল নিরাপদ রাখুন; শুধু অব্যবহৃত অ্যাপ সরান।',
      },
    ],
    safetyWarning: {
      en: 'Double-check before permanently emptying Trash or deleting folders — deleted files may not be recoverable.',
      bn: 'Trash স্থায়ীভাবে খালি বা ফোল্ডার মোছার আগে নিশ্চিত হন—মুছে যাওয়া ফাইল পরে ফেরত নাও পাওয়া যেতে পারে।',
    },
    verifyQuestion: {
      en: 'Do you now have at least 15% free storage space?',
      bn: 'ফোনে এখন কি অন্তত ১৫% খালি স্টোরেজ আছে?',
    },
    aiPrompt: {
      en: 'Android shows "Other" or "System" storage taking lots of space. How can I safely free storage without losing data?',
      bn: 'Android-এ "Other" স্টোরেজ অনেক জায়গা দখল করে রেখেছে। কোনো জরুরি ডেটা না হারিয়ে কীভাবে নিরাপদে জায়গা খালি করব?',
    },
  },
  {
    id: 'android-app-crash',
    platform: 'android',
    title: {
      en: 'Apps Keep Crashing',
      bn: 'অ্যাপ ক্র্যাশ করলে করণীয়',
    },
    summary: {
      en: 'An app closes immediately, shows "keeps stopping", or freezes on launch.',
      bn: 'কোনো অ্যাপ খোলার সাথে সাথে বন্ধ হয়ে যাওয়া বা "keeps stopping" দেখানো।',
    },
    causes: [
      {
        en: 'Corrupted app cache or buggy recent update.',
        bn: 'অ্যাপের ক্যাশ নষ্ট হওয়া বা নতুন আপডেটের বাগ।',
      },
      {
        en: 'Outdated Android System WebView or Google Play Services.',
        bn: 'Android System WebView বা Google Play Services পুরনো থাকা।',
      },
      {
        en: 'Insufficient RAM or storage space during app startup.',
        bn: 'অ্যাপ চালু হতে প্রয়োজনীয় RAM বা স্টোরেজের অভাব।',
      },
    ],
    steps: [
      {
        en: 'Force stop the app: Settings → Apps → [App] → Force stop, then reopen.',
        bn: 'Settings → Apps → [অ্যাপ] → Force stop দিয়ে আবার চালু করে দেখুন।',
      },
      {
        en: 'Clear only the app Cache (do not clear app data first).',
        bn: 'প্রথমে কেবল অ্যাপের Cache পরিষ্কার করুন (ডেটা নয়)।',
      },
      {
        en: 'Update the crashing app AND "Android System WebView" from Play Store.',
        bn: 'Play Store থেকে অ্যাপটি এবং "Android System WebView" আপডেট করুন।',
      },
      {
        en: 'Restart the phone and check permissions needed by the app.',
        bn: 'ফোন রিস্টার্ট করুন এবং অ্যাপের প্রয়োজনীয় পারমিশন ঠিক আছে কি না দেখুন।',
      },
      {
        en: 'As a last step, uninstall and reinstall the app (ensure cloud backup first).',
        bn: 'শেষ উপায় হিসেবে ব্যাকআপ নিশ্চিত করে অ্যাপটি আনইনস্টল ও পুনরায় ইনস্টল করুন।',
      },
    ],
    safetyWarning: {
      en: 'Only use "Clear storage/data" if the app syncs online or you have a backup — it resets logins and local drafts.',
      bn: 'লগইন বা লোকাল ডেটা রিসেট হয়ে যায় বলে ব্যাকআপ ছাড়া "Clear storage/data" ব্যবহার করবেন না।',
    },
    verifyQuestion: {
      en: 'Does the app open and stay running without crashing now?',
      bn: 'অ্যাপটি কি এখন আর ক্র্যাশ না করে স্বাভাবিকভাবে চলছে?',
    },
    aiPrompt: {
      en: 'A specific Android app crashes immediately after an update. What are the safest troubleshooting steps?',
      bn: 'আপডেটের পর একটি নির্দিষ্ট Android অ্যাপ খোলার সাথে সাথেই ক্র্যাশ করছে। সবচেয়ে নিরাপদ সমাধানের ধাপগুলো বলো।',
    },
  },
  {
    id: 'android-charging',
    platform: 'android',
    title: {
      en: 'Phone Not Charging',
      bn: 'ফোন চার্জ না হলে করণীয়',
    },
    summary: {
      en: 'No charging icon, extremely slow charging, or cable disconnects randomly.',
      bn: 'চার্জ না ওঠা, খুব ধীরে চার্জ হওয়া বা কেবল লাগালেও চার্জিং আইকন না আসা।',
    },
    causes: [
      {
        en: 'Dust or lint packed inside the USB-C charging port.',
        bn: 'USB-C পোর্টের ভেতরে ধুলা বা ময়লা জমে থাকা।',
      },
      {
        en: 'Faulty cable, loose wall adapter, or moisture detection alert.',
        bn: 'নষ্ট কেবল, দুর্বল অ্যাডাপ্টার বা পোর্টে আর্দ্রতা (moisture) সতর্কতা।',
      },
      {
        en: 'Temporary software charging controller glitch.',
        bn: 'সফটওয়্যারের চার্জিং কন্ট্রোলারে অস্থায়ী ত্রুটি।',
      },
    ],
    steps: [
      {
        en: 'Try a different wall socket and test with another known-good cable + adapter.',
        bn: 'অন্য সকেট এবং আরেকটি ভালো কেবল ও অ্যাডাপ্টার দিয়ে পরীক্ষা করুন।',
      },
      {
        en: 'Inspect the charging port with a flashlight for lint or bent pins.',
        bn: 'টর্চলাইট দিয়ে চার্জিং পোর্টে ধুলা বা বাঁকা পিন আছে কি না দেখুন।',
      },
      {
        en: 'If there is dust, gently brush it out using a dry wooden toothpick (phone OFF).',
        bn: 'ফোন বন্ধ করে শুকনো কাঠের টুথপিক দিয়ে খুব সাবধানে ধুলা পরিষ্কার করুন।',
      },
      {
        en: 'Restart the phone while unplugged, then plug the charger back in.',
        bn: 'চার্জার খুলে ফোন রিস্টার্ট করুন, তারপর আবার চার্জ দিন।',
      },
      {
        en: 'If moisture was detected, wait until the port air-dries completely before charging.',
        bn: 'আর্দ্রতার সতর্কতা এলে পোর্ট পুরোপুরি না শুকানো পর্যন্ত চার্জ দেবেন না।',
      },
    ],
    safetyWarning: {
      en: 'Never insert metal pins/needles into the charging port and never use a frayed cable or damaged adapter.',
      bn: 'চার্জিং পোর্টে কখনোই লোহার পিন বা সুই ঢোকাবেন না এবং ছেঁড়া কেবল ব্যবহার করবেন না।',
    },
    verifyQuestion: {
      en: 'Is the phone now charging steadily at normal speed?',
      bn: 'ফোনটি কি এখন স্বাভাবিক গতিতে স্থিরভাবে চার্জ হচ্ছে?',
    },
    aiPrompt: {
      en: 'My Android phone charges very slowly even with the original adapter. How do I check whether it is the cable, port, or battery?',
      bn: 'অরিজিনাল অ্যাডাপ্টার দিয়েও আমার Android ফোন খুব ধীরে চার্জ হচ্ছে। সমস্যাটি কেবল, পোর্ট নাকি ব্যাটারির—তা কীভাবে বুঝব?',
    },
  },

  // ===========================================================================
  // Computer / Windows Troubleshooting (7 Guides)
  // ===========================================================================
  {
    id: 'pc-slow',
    platform: 'computer',
    title: {
      en: 'Windows PC Running Slow',
      bn: 'Windows PC স্লো হলে করণীয়',
    },
    summary: {
      en: 'Slow boot times, high CPU/Disk usage, or freezing desktop windows.',
      bn: 'কম্পিউটার দেরিতে চালু হওয়া, Task Manager-এ বেশি CPU/Disk ব্যবহার বা হ্যাং করা।',
    },
    causes: [
      {
        en: 'Too many startup programs launching automatically with Windows.',
        bn: 'Windows চালুর সাথে অনেক স্টার্টআপ প্রোগ্রাম একসাথে খোলা।',
      },
      {
        en: 'Nearly full OS drive (C:) or failing/fragmented HDD.',
        bn: 'C: ড্রাইভ প্রায় পূর্ণ হয়ে যাওয়া অথবা ধীরগতির/পুরনো HDD।',
      },
      {
        en: 'Background Windows updates, malware, or heavy browser tabs.',
        bn: 'ব্যাকগ্রাউন্ড আপডেট, ম্যালওয়্যার বা অতিরিক্ত ব্রাউজার ট্যাব।',
      },
    ],
    steps: [
      {
        en: 'Press Ctrl + Shift + Esc to open Task Manager and check CPU, Memory, and Disk.',
        bn: 'Ctrl + Shift + Esc চেপে Task Manager খুলে CPU, Memory ও Disk ব্যবহার দেখুন।',
      },
      {
        en: 'Disable unnecessary apps in Task Manager → Startup apps.',
        bn: 'Task Manager → Startup apps থেকে অপ্রয়োজনীয় প্রোগ্রাম Disable করুন।',
      },
      {
        en: 'Keep at least 20 GB (15–20%) free space on the C: drive.',
        bn: 'C: ড্রাইভে অন্তত ২০ GB (১৫–২০%) খালি জায়গা রাখুন।',
      },
      {
        en: 'Run a Quick Scan in built-in Windows Security (Virus & threat protection).',
        bn: 'Windows Security দিয়ে একটি Quick Scan চালান।',
      },
      {
        en: 'Restart Windows fully (use Restart, not just Shut down with Fast Startup).',
        bn: 'Shut down-এর বদলে Restart অপশন ব্যবহার করে PC রিস্টার্ট করুন।',
      },
    ],
    safetyWarning: {
      en: 'Do not end unfamiliar Windows system processes in Task Manager and avoid registry "cleaner" tools.',
      bn: 'Task Manager-এ অচেনা Windows সিস্টেম প্রসেস বন্ধ করবেন না এবং রেজিস্ট্রি ক্লিনার টুল ব্যবহার করবেন না।',
    },
    verifyQuestion: {
      en: 'Does Windows feel faster and stay below 100% disk/CPU when idle?',
      bn: 'সাধারণ অবস্থায় কি PC এখন দ্রুত কাজ করছে এবং Disk/CPU ব্যবহার স্বাভাবিক আছে?',
    },
    aiPrompt: {
      en: 'My Windows PC shows 100% Disk usage in Task Manager. What safe built-in steps should I check?',
      bn: 'আমার Windows PC-তে Task Manager-এ Disk ১০০% দেখাচ্ছে। নিরাপদভাবে কোন ধাপগুলো পরীক্ষা করব?',
    },
  },
  {
    id: 'pc-wifi',
    platform: 'computer',
    title: {
      en: 'PC Wi-Fi & Network Issues',
      bn: 'Wi-Fi ও Network সমস্যা',
    },
    summary: {
      en: 'Wi-Fi adapter missing, weak signal, or disconnecting repeatedly on Windows.',
      bn: 'Wi-Fi অ্যাডাপ্টার না পাওয়া, সিগন্যাল দুর্বল বা বারবার ডিসকানেক্ট হয়ে যাওয়া।',
    },
    causes: [
      {
        en: 'Airplane mode enabled or Wi-Fi adapter disabled/glitched.',
        bn: 'Airplane mode চালু থাকা বা Wi-Fi অ্যাডাপ্টার নিষ্ক্রিয় হয়ে যাওয়া।',
      },
      {
        en: 'Outdated network driver or power-saving turning off the Wi-Fi card.',
        bn: 'পুরনো নেটওয়ার্ক ড্রাইভার বা পাওয়ার সেভিংয়ে Wi-Fi কার্ড বন্ধ হয়ে যাওয়া।',
      },
      {
        en: 'Stale IP address or local firewall/VPN conflict.',
        bn: 'ভুল IP লিজ বা VPN/ফায়ারওয়াল কনফ্লিক্ট।',
      },
    ],
    steps: [
      {
        en: 'Confirm Airplane Mode is OFF and Wi-Fi toggle is ON in Quick Settings.',
        bn: 'Quick Settings-এ Airplane Mode বন্ধ এবং Wi-Fi চালু আছে কি না নিশ্চিত করুন।',
      },
      {
        en: 'Run Windows Settings → System → Troubleshoot → Network and Internet.',
        bn: 'Settings → System → Troubleshoot → Network and Internet চালিয়ে দেখুন।',
      },
      {
        en: 'Test your connection using "ipconfig" and "ping 8.8.8.8" in Command Prompt.',
        bn: 'CMD-তে "ipconfig" এবং "ping 8.8.8.8" চালিয়ে সংযোগ পরীক্ষা করুন।',
      },
      {
        en: 'Check Device Manager → Network adapters for yellow warning icons.',
        bn: 'Device Manager → Network adapters-এ কোনো হলুদ সতর্কতা চিহ্ন আছে কি না দেখুন।',
      },
      {
        en: 'Update the Wi-Fi driver from the laptop/motherboard maker\'s official site.',
        bn: 'প্রয়োজনে অফিসিয়াল ওয়েবসাইট থেকে Wi-Fi ড্রাইভার আপডেট করুন।',
      },
    ],
    safetyWarning: {
      en: 'Only download network drivers from your official PC/chipset manufacturer site, never random driver updater tools.',
      bn: 'অজানা ড্রাইভার আপডেটার ব্যবহার করবেন না—শুধু অফিসিয়াল নির্মাতার সাইট থেকে ড্রাইভার ডাউনলোড করুন।',
    },
    verifyQuestion: {
      en: 'Does the Wi-Fi network connect and stay stable now?',
      bn: 'Windows-এ Wi-Fi সংযোগ কি এখন স্থিরভাবে কাজ করছে?',
    },
    aiPrompt: {
      en: 'My Windows laptop keeps dropping Wi-Fi every few minutes. What safe checks should I run?',
      bn: 'আমার Windows ল্যাপটপের Wi-Fi কয়েক মিনিট পরপর ডিসকানেক্ট হয়ে যাচ্ছে। নিরাপদ সমাধানের ধাপগুলো বলো।',
    },
  },
  {
    id: 'pc-internet',
    platform: 'computer',
    title: {
      en: 'Internet Connection Issues (DNS / Proxy)',
      bn: 'Internet Connection সমস্যা',
    },
    summary: {
      en: 'Network shows connected, but browsers fail to open sites or show DNS errors.',
      bn: 'নেটওয়ার্ক সংযুক্ত থাকলেও ব্রাউজারে ওয়েবসাইট খোলে না বা DNS ত্রুটি দেখায়।',
    },
    causes: [
      {
        en: 'DNS resolution failure or corrupted DNS cache.',
        bn: 'DNS সার্ভার কাজ না করা বা DNS ক্যাশ নষ্ট হওয়া।',
      },
      {
        en: 'Leftover system proxy settings from an uninstalled VPN.',
        bn: 'আনইনস্টল করা VPN-এর অবশিষ্ট প্রক্সি সেটিংস চালু থাকা।',
      },
      {
        en: 'ISP routing issue affecting specific websites.',
        bn: 'ISP-এর রাউটিং সমস্যার কারণে কিছু সাইট না খোলা।',
      },
    ],
    steps: [
      {
        en: 'Test ping to an IP (ping 8.8.8.8) vs a domain (ping example.com) to isolate DNS.',
        bn: 'DNS সমস্যা আলাদা করতে "ping 8.8.8.8" এবং "ping example.com" তুলনা করে দেখুন।',
      },
      {
        en: 'Flush DNS cache using "ipconfig /flushdns" in Command Prompt.',
        bn: 'CMD-তে "ipconfig /flushdns" চালিয়ে DNS ক্যাশ পরিষ্কার করুন।',
      },
      {
        en: 'Check Settings → Network & internet → Proxy and turn off unintended manual proxy.',
        bn: 'Settings → Network & internet → Proxy-তে অপ্রয়োজনীয় ম্যানুয়াল প্রক্সি বন্ধ করুন।',
      },
      {
        en: 'Try testing with a trusted public DNS (e.g., 1.1.1.1 or 8.8.8.8) or mobile hotspot.',
        bn: 'প্রয়োজনে বিশ্বস্ত পাবলিক DNS (1.1.1.1 বা 8.8.8.8) অথবা মোবাইল হটস্পট দিয়ে পরীক্ষা করুন।',
      },
    ],
    safetyWarning: {
      en: 'Avoid disabling Windows Defender Firewall permanently to fix internet issues.',
      bn: 'ইন্টারনেট সমস্যার জন্য Windows Defender Firewall স্থায়ীভাবে বন্ধ রাখবেন না।',
    },
    verifyQuestion: {
      en: 'Can browsers open HTTPS websites properly now?',
      bn: 'এখন কি ব্রাউজারে সব ওয়েবসাইট স্বাভাবিকভাবে খুলছে?',
    },
    aiPrompt: {
      en: 'Ping to 8.8.8.8 works on Windows, but websites do not load. Explain how to fix this DNS issue safely.',
      bn: 'Windows-এ 8.8.8.8 পিং কাজ করছে, কিন্তু ওয়েবসাইট খুলছে না। নিরাপদভাবে DNS সমস্যাটি কীভাবে ঠিক করব?',
    },
  },
  {
    id: 'pc-install',
    platform: 'computer',
    title: {
      en: 'Software Installation Failures',
      bn: 'সফটওয়্যার ইনস্টলেশন সমস্যা',
    },
    summary: {
      en: 'Installer fails with missing DLL, access denied, or SmartScreen block errors.',
      bn: 'DLL মিসিং, অ্যাক্সেস ডিনাইড বা ইনস্টলার মাঝপথে বন্ধ হয়ে যাওয়া।',
    },
    causes: [
      {
        en: 'Corrupted or incomplete installer download.',
        bn: 'ইনস্টলার ফাইলটি অসম্পূর্ণ বা নষ্টভাবে ডাউনলোড হওয়া।',
      },
      {
        en: 'Missing Microsoft Visual C++ Redistributable or .NET runtime.',
        bn: 'প্রয়োজনীয় Visual C++ Redistributable বা .NET রানটাইম না থাকা।',
      },
      {
        en: 'Insufficient disk space or standard user lacking admin permissions.',
        bn: 'পর্যাপ্ত ডিস্ক স্পেস বা অ্যাডমিন অনুমতির অভাব।',
      },
    ],
    steps: [
      {
        en: 'Re-download the installer directly from the software\'s official website.',
        bn: 'সফটওয়্যারটির অফিসিয়াল ওয়েবসাইট থেকে ইনস্টলারটি পুনরায় ডাউনলোড করুন।',
      },
      {
        en: 'Confirm the file matches your system architecture (64-bit x64 vs ARM64).',
        bn: 'ইনস্টলারটি আপনার Windows আর্কিটেকচারের (64-bit x64) সাথে মিলছে কি না দেখুন।',
      },
      {
        en: 'Check free space on C: drive and close any older copy running in Task Manager.',
        bn: 'C: ড্রাইভে খালি জায়গা দেখুন এবং পুরনো ভার্সন চালু থাকলে বন্ধ করুন।',
      },
      {
        en: 'If a DLL like VCRUNTIME140.dll is missing, install official Microsoft VC++ runtime.',
        bn: 'VCRUNTIME140.dll মিসিং দেখালে অফিসিয়াল Microsoft Visual C++ রানটাইম ইনস্টল করুন।',
      },
      {
        en: 'Run the verified installer with "Run as administrator" only if you trust the source.',
        bn: 'উৎসটি বিশ্বস্ত হলেই কেবল "Run as administrator" দিয়ে ইনস্টলার চালান।',
      },
    ],
    safetyWarning: {
      en: 'Never download single DLL files from third-party sites and never disable antivirus to install cracked software.',
      bn: 'অজানা সাইট থেকে DLL ফাইল নামাবেন না এবং ক্র্যাকড সফটওয়্যারের জন্য অ্যান্টিভাইরাস বন্ধ করবেন না।',
    },
    verifyQuestion: {
      en: 'Did the application install cleanly and launch without errors?',
      bn: 'সফটওয়্যারটি কি এখন কোনো ত্রুটি ছাড়াই ইনস্টল ও চালু হচ্ছে?',
    },
    aiPrompt: {
      en: 'My Windows installer fails with an error message. Help me understand what safe checks to do first.',
      bn: 'Windows-এ একটি সফটওয়্যার ইনস্টল করার সময় এরর আসছে। নিরাপদভাবে কী কী পরীক্ষা করা উচিত?',
    },
  },
  {
    id: 'pc-update',
    platform: 'computer',
    title: {
      en: 'Windows Update Stuck or Failing',
      bn: 'Windows Update সমস্যা',
    },
    summary: {
      en: 'Updates fail to download, get stuck at a percentage, or roll back on restart.',
      bn: 'আপডেট ডাউনলোড না হওয়া, নির্দিষ্ট শতাংশে আটকে থাকা বা রিস্টার্টে বাতিল হওয়া।',
    },
    causes: [
      {
        en: 'Insufficient free disk space for temporary update staging.',
        bn: 'আপডেট ফাইল রাখার জন্য C: ড্রাইভে পর্যাপ্ত জায়গা না থাকা।',
      },
      {
        en: 'Corrupted Windows Update cache or damaged system files.',
        bn: 'Windows Update ক্যাশ বা সিস্টেম ফাইল ক্ষতিগ্রস্ত হওয়া।',
      },
      {
        en: 'Unstable internet connection or pending reboot from an earlier update.',
        bn: 'দুর্বল ইন্টারনেট বা আগের আপডেটের রিস্টার্ট বাকি থাকা।',
      },
    ],
    steps: [
      {
        en: 'Restart the PC first and make sure at least 20 GB is free on C:.',
        bn: 'প্রথমে PC রিস্টার্ট করুন এবং C: ড্রাইভে অন্তত ২০ GB জায়গা খালি আছে কি না দেখুন।',
      },
      {
        en: 'Run Settings → System → Troubleshoot → Other troubleshooters → Windows Update.',
        bn: 'Settings → System → Troubleshoot → Windows Update চালিয়ে দেখুন।',
      },
      {
        en: 'Unplug unnecessary USB drives/hubs before installing major feature updates.',
        bn: 'বড় আপডেটের আগে অপ্রয়োজনীয় USB ডিভাইস খুলে রাখুন।',
      },
      {
        en: 'Check system integrity with read-only "sfc /verifyonly" or "sfc /scannow" (Admin).',
        bn: 'প্রয়োজনে Admin টার্মিনালে "sfc /verifyonly" বা "sfc /scannow" দিয়ে ফাইল যাচাই করুন।',
      },
    ],
    safetyWarning: {
      en: 'Never force power off while Windows says "Working on updates — don\'t turn off your computer".',
      bn: '"Working on updates" চলার সময় কখনোই জোর করে PC বন্ধ করবেন না।',
    },
    verifyQuestion: {
      en: 'Did Windows Update finish or show "You\'re up to date"?',
      bn: 'Windows Update কি সফলভাবে সম্পন্ন হয়েছে?',
    },
    aiPrompt: {
      en: 'Windows Update fails with an error code on my PC. How do I safely diagnose and fix it without losing files?',
      bn: 'আমার PC-তে Windows Update এরর দিয়ে ব্যর্থ হচ্ছে। ফাইল না হারিয়ে নিরাপদভাবে এটি কীভাবে ঠিক করব?',
    },
  },
  {
    id: 'pc-disk',
    platform: 'computer',
    title: {
      en: 'Disk & Storage Problems',
      bn: 'Disk ও Storage সমস্যা',
    },
    summary: {
      en: 'Low C: drive space, slow file copies, or unexpected disk errors.',
      bn: 'C: ড্রাইভ পূর্ণ হয়ে যাওয়া, ফাইল কপি ধীর হওয়া বা ডিস্ক এরর দেখানো।',
    },
    causes: [
      {
        en: 'Temporary files, Recycle Bin, and old Windows installation backups.',
        bn: 'টেম্পোরারি ফাইল, Recycle Bin ও পুরনো Windows ব্যাকআপ ফাইল।',
      },
      {
        en: 'File system errors after a sudden power cut.',
        bn: 'হঠাৎ বিদ্যুৎ চলে যাওয়ায় ফাইল সিস্টেমে ত্রুটি।',
      },
      {
        en: 'Drive health degradation (bad sectors or aging SSD/HDD).',
        bn: 'ড্রাইভের স্বাস্থ্য কমে যাওয়া বা ব্যাড সেক্টর তৈরি হওয়া।',
      },
    ],
    steps: [
      {
        en: 'Open Settings → System → Storage to review Temporary files and large folders.',
        bn: 'Settings → System → Storage খুলে Temporary ফাইল ও বড় ফোল্ডারগুলো দেখুন।',
      },
      {
        en: 'Run built-in Disk Cleanup on C: (check only Recycle Bin and Temporary files).',
        bn: 'C: ড্রাইভে Disk Cleanup চালিয়ে কেবল Recycle Bin ও Temporary files পরিষ্কার করুন।',
      },
      {
        en: 'Check physical drive health status with PowerShell "Get-PhysicalDisk".',
        bn: 'PowerShell-এ "Get-PhysicalDisk" চালিয়ে ড্রাইভের HealthStatus দেখুন।',
      },
      {
        en: 'If errors appeared after a crash, run read-only "chkdsk C:" first to inspect.',
        bn: 'ক্র্যাশের পর এরর এলে আগে শুধু পরীক্ষার জন্য "chkdsk C:" চালিয়ে দেখুন।',
      },
    ],
    safetyWarning: {
      en: 'Back up important files immediately if a drive reports "Warning", "Unhealthy", or makes clicking noises.',
      bn: 'ড্রাইভে "Warning/Unhealthy" দেখালে বা ক্লিক শব্দ হলে আগে জরুরি সব ফাইল ব্যাকআপ নিন।',
    },
    verifyQuestion: {
      en: 'Is your drive healthy with comfortable free space remaining?',
      bn: 'ড্রাইভের স্বাস্থ্য কি ভালো এবং পর্যাপ্ত খালি জায়গা আছে?',
    },
    aiPrompt: {
      en: 'How do I safely check SSD/HDD health on Windows and free up C: drive space without deleting important files?',
      bn: 'Windows-এ SSD/HDD-এর স্বাস্থ্য কীভাবে পরীক্ষা করব এবং জরুরি ফাইল না হারিয়ে C: ড্রাইভ খালি করব?',
    },
  },
  {
    id: 'pc-boot',
    platform: 'computer',
    title: {
      en: 'Common Windows Boot Issues',
      bn: 'সাধারণ Boot সমস্যা',
    },
    summary: {
      en: 'PC loops on boot logo, shows Automatic Repair, or fails to reach the desktop.',
      bn: 'কম্পিউটার লোগোতে আটকে থাকা, Automatic Repair আসা বা ডেস্কটপ না খোলা।',
    },
    causes: [
      {
        en: 'External USB drive or card confusing boot order.',
        bn: 'USB ড্রাইভ বা মেমোরি কার্ডের কারণে ভুল বুট অর্ডার।',
      },
      {
        en: 'Corrupted boot files or failed update/driver.',
        bn: 'বুট ফাইল ক্ষতিগ্রস্ত হওয়া বা নতুন ড্রাইভার/আপডেট ব্যর্থ হওয়া।',
      },
      {
        en: 'Loose RAM/storage cable or drained CMOS/battery power.',
        bn: 'RAM/স্টোরেজ কেবল ঢিলা হওয়া বা পাওয়ার সমস্যার কারণে বুট ব্যর্থতা।',
      },
    ],
    steps: [
      {
        en: 'Unplug all USB flash drives, SD cards, and non-essential peripherals, then reboot.',
        bn: 'সব USB ড্রাইভ, SD কার্ড ও অপ্রয়োজনীয় ডিভাইস খুলে রিস্টার্ট দিন।',
      },
      {
        en: 'In Windows Recovery (WinRE), open Troubleshoot → Advanced options → Startup Repair.',
        bn: 'Windows Recovery-তে Troubleshoot → Advanced options → Startup Repair চেষ্টা করুন।',
      },
      {
        en: 'Try booting into Safe Mode from Startup Settings to undo a bad driver.',
        bn: 'নতুন ড্রাইভারের সমস্যা হলে Startup Settings থেকে Safe Mode-এ প্রবেশ করুন।',
      },
      {
        en: 'If the last update broke boot, use "Uninstall Updates" inside Advanced options.',
        bn: 'সর্বশেষ আপডেটের পর সমস্যা হলে Advanced options থেকে "Uninstall Updates" ব্যবহার করুন।',
      },
      {
        en: 'If it says "No Bootable Device", inspect BIOS boot priority (without changing random settings).',
        bn: '"No Bootable Device" দেখালে BIOS-এ বুট ড্রাইভ শনাক্ত হচ্ছে কি না দেখুন।',
      },
    ],
    safetyWarning: {
      en: 'Never choose "Reset this PC → Remove everything" or wipe partitions unless you have a verified external backup.',
      bn: 'বাইরের ব্যাকআপ নিশ্চিত না করে কখনোই "Remove everything" বা পার্টিশন ডিলিট করবেন না।',
    },
    verifyQuestion: {
      en: 'Does the PC now boot cleanly into the Windows desktop?',
      bn: 'কম্পিউটার কি এখন স্বাভাবিকভাবে Windows ডেস্কটপে চালু হচ্ছে?',
    },
    aiPrompt: {
      en: 'My Windows PC is stuck on "Automatic Repair". Walk me through the safest recovery options step by step.',
      bn: 'আমার Windows PC "Automatic Repair" স্ক্রিনে আটকে আছে। ডেটা নিরাপদ রেখে সমাধানের ধাপগুলো বলো।',
    },
  },
];

// =============================================================================
// Safe Read-Only / Diagnostic Command Reference (Never auto-executed!)
// =============================================================================

export const SAFE_COMMANDS: ReadonlyArray<SafeCommandReference> = [
  // ADB (Android Debug Bridge)
  {
    id: 'adb-devices',
    platform: 'adb',
    command: 'adb devices',
    title: {
      en: 'List connected Android devices',
      bn: 'সংযুক্ত Android ডিভাইস তালিকা',
    },
    description: {
      en: 'Checks whether your phone is recognized with USB debugging enabled.',
      bn: 'USB Debugging চালু থাকা অবস্থায় ফোনটি PC-তে শনাক্ত হয়েছে কি না দেখায়।',
    },
    caution: {
      en: 'Read-only command. Turn off USB debugging after finishing troubleshooting.',
      bn: 'শুধু তথ্য দেখায়। কাজ শেষে ফোনের USB Debugging বন্ধ করে রাখুন।',
    },
  },
  {
    id: 'adb-battery',
    platform: 'adb',
    command: 'adb shell dumpsys battery',
    title: {
      en: 'Inspect battery health & temperature',
      bn: 'ব্যাটারি অবস্থা ও তাপমাত্রা দেখা',
    },
    description: {
      en: 'Prints charging state, voltage, percentage, and battery temperature.',
      bn: 'চার্জিং অবস্থা, ভোল্টেজ, শতাংশ এবং তাপমাত্রা দেখায়।',
    },
    caution: {
      en: 'Read-only inspection. Changes no device settings.',
      bn: 'নিরাপদ রিড-অনলি কমান্ড; কোনো সেটিংস পরিবর্তন করে না।',
    },
  },
  {
    id: 'adb-meminfo',
    platform: 'adb',
    command: 'adb shell dumpsys meminfo',
    title: {
      en: 'Inspect RAM usage summary',
      bn: 'RAM ব্যবহারের বিবরণ',
    },
    description: {
      en: 'Shows which Android apps and system services use the most memory.',
      bn: 'কোন Android অ্যাপ ও সার্ভিস বেশি মেমোরি ব্যবহার করছে তা দেখায়।',
    },
    caution: {
      en: 'Read-only diagnostic; output can be long.',
      bn: 'শুধু তথ্য দেখায়; ফলাফল কিছুটা দীর্ঘ হতে পারে।',
    },
  },
  {
    id: 'adb-packages',
    platform: 'adb',
    command: 'adb shell pm list packages -3',
    title: {
      en: 'List user-installed apps',
      bn: 'ব্যবহারকারীর ইনস্টল করা অ্যাপ তালিকা',
    },
    description: {
      en: 'Displays package names of third-party apps (useful for spotting unwanted apps).',
      bn: 'শুধুমাত্র আপনার ইনস্টল করা থার্ড-পার্টি অ্যাপগুলোর প্যাকেজ নাম দেখায়।',
    },
    caution: {
      en: 'Read-only. Never uninstall system packages without verifying first.',
      bn: 'নিরাপদ রিড-অনলি কমান্ড। যাচাই ছাড়া কোনো সিস্টেম প্যাকেজ আনইনস্টল করবেন না।',
    },
  },

  // Windows CMD
  {
    id: 'cmd-ipconfig',
    platform: 'cmd',
    command: 'ipconfig /all',
    title: {
      en: 'View IP, Gateway & DNS settings',
      bn: 'IP, Gateway ও DNS তথ্য দেখা',
    },
    description: {
      en: 'Shows full network configuration for Wi-Fi and Ethernet adapters.',
      bn: 'Wi-Fi ও Ethernet-এর সম্পূর্ণ নেটওয়ার্ক কনফিগারেশন দেখায়।',
    },
    caution: {
      en: 'Read-only. Avoid sharing public IP or MAC addresses publicly.',
      bn: 'রিড-অনলি কমান্ড। আপনার IP বা MAC ঠিকানা অপরিচিত কারও সাথে শেয়ার করবেন না।',
    },
  },
  {
    id: 'cmd-flushdns',
    platform: 'cmd',
    command: 'ipconfig /flushdns',
    title: {
      en: 'Clear Windows DNS resolver cache',
      bn: 'Windows DNS ক্যাশ পরিষ্কার',
    },
    description: {
      en: 'Fixes outdated website address lookups when domains fail to load.',
      bn: 'পুরনো বা ভুল DNS ক্যাশ মুছে ওয়েবসাইট লোড সমস্যা সমাধানে সাহায্য করে।',
    },
    caution: {
      en: 'Safe reversible command; Windows rebuilds DNS cache automatically.',
      bn: 'নিরাপদ কমান্ড; Windows প্রয়োজনে নিজেই আবার DNS ক্যাশ তৈরি করে নেয়।',
    },
  },
  {
    id: 'cmd-sfc-verify',
    platform: 'cmd',
    command: 'sfc /verifyonly',
    title: {
      en: 'Check Windows system file integrity',
      bn: 'সিস্টেম ফাইলের অখণ্ডতা যাচাই',
    },
    description: {
      en: 'Scans protected Windows files for corruption without modifying anything.',
      bn: 'কোনো কিছু পরিবর্তন না করেই Windows সিস্টেম ফাইলে ত্রুটি আছে কি না যাচাই করে।',
    },
    caution: {
      en: 'Requires Command Prompt as Administrator. Read-only check.',
      bn: 'Administrator হিসেবে চালাতে হবে। এটি কোনো ফাইল পরিবর্তন করে না।',
    },
  },
  {
    id: 'cmd-chkdsk-ro',
    platform: 'cmd',
    command: 'chkdsk C:',
    title: {
      en: 'Read-only disk health check',
      bn: 'রিড-অনলি ডিস্ক পরীক্ষা',
    },
    description: {
      en: 'Inspects C: drive for file system errors without making automatic repairs.',
      bn: 'স্বয়ংক্রিয় কোনো পরিবর্তন ছাড়াই C: ড্রাইভে ফাইল সিস্টেম এরর আছে কি না দেখে।',
    },
    caution: {
      en: 'Back up important files before running repair flags like /f or /r.',
      bn: '/f বা /r ফ্ল্যাগ ব্যবহারের আগে জরুরি ফাইল ব্যাকআপ নিন।',
    },
  },

  // Windows PowerShell
  {
    id: 'ps-disk-health',
    platform: 'powershell',
    command: 'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus',
    title: {
      en: 'Check SSD / HDD health status',
      bn: 'SSD / HDD-এর স্বাস্থ্য দেখা',
    },
    description: {
      en: 'Lists installed storage drives along with type (SSD/HDD) and HealthStatus.',
      bn: 'সংযুক্ত ড্রাইভের নাম, ধরন (SSD/HDD) ও HealthStatus দেখায়।',
    },
    caution: {
      en: 'Read-only PowerShell cmdlet. Changes nothing on your drive.',
      bn: 'সম্পূর্ণ নিরাপদ রিড-অনলি কমান্ড।',
    },
  },
  {
    id: 'ps-top-cpu',
    platform: 'powershell',
    command: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, CPU, WorkingSet',
    title: {
      en: 'Show top 10 CPU-using processes',
      bn: 'সর্বোচ্চ CPU ব্যবহারকারী ১০টি প্রসেস',
    },
    description: {
      en: 'Helps identify which running app is slowing down your Windows PC.',
      bn: 'কোন প্রোগ্রামটি আপনার PC ধীর করে দিচ্ছে তা সহজেই চিহ্নিত করতে সাহায্য করে।',
    },
    caution: {
      en: 'Read-only. Do not force-stop unknown Windows core processes.',
      bn: 'রিড-অনলি কমান্ড। অচেনা Windows প্রসেস বন্ধ করবেন না।',
    },
  },
  {
    id: 'ps-net-adapter',
    platform: 'powershell',
    command: 'Get-NetAdapter | Select-Object Name, Status, LinkSpeed',
    title: {
      en: 'Inspect network adapters & link speed',
      bn: 'নেটওয়ার্ক অ্যাডাপ্টার ও স্পিড দেখা',
    },
    description: {
      en: 'Shows whether Wi-Fi/Ethernet adapters are Up or Disconnected and their link speed.',
      bn: 'Wi-Fi ও Ethernet অ্যাডাপ্টার চালু আছে কি না এবং লিংক স্পিড কত তা দেখায়।',
    },
    caution: {
      en: 'Read-only inspection command.',
      bn: 'নিরাপদ রিড-অনলি কমান্ড।',
    },
  },
  {
    id: 'ps-battery-report',
    platform: 'powershell',
    command: 'powercfg /batteryreport /output "$env:USERPROFILE\\Desktop\\battery-report.html"',
    title: {
      en: 'Generate laptop battery report',
      bn: 'ল্যাপটপ ব্যাটারি রিপোর্ট তৈরি',
    },
    description: {
      en: 'Saves an HTML report comparing design capacity vs current full-charge capacity.',
      bn: 'ল্যাপটপের আসল ও বর্তমান ব্যাটারি ক্যাপাসিটির একটি HTML রিপোর্ট Desktop-এ তৈরি করে।',
    },
    caution: {
      en: 'Writes one local HTML report to your Desktop. Review before sharing.',
      bn: 'আপনার Desktop-এ একটি লোকাল HTML রিপোর্ট ফাইল তৈরি করবে।',
    },
  },
];
