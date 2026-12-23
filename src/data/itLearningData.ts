import type { LearningCourse } from '../types/it';

export const LEARNING_COURSES: ReadonlyArray<LearningCourse> = [
  {
    id: 'ai-basics',
    title: {
      en: 'What is Artificial Intelligence?',
      bn: 'Artificial Intelligence (AI) কী',
    },
    summary: {
      en: 'Understand how software mimics human tasks like reasoning, vision, and language.',
      bn: 'সফটওয়্যার কীভাবে মানুষের মতো চিন্তা, দেখা ও ভাষা বোঝার কাজ করে তা জানুন।',
    },
    chapters: [
      {
        id: 'ai-basics-1',
        level: 'beginner',
        title: { en: 'Core Concept of AI', bn: 'AI-এর মূল ধারণা' },
        explanation: {
          en: 'Artificial Intelligence (AI) is software built to perform tasks that normally require human intelligence — such as understanding speech, translating text, recognizing images, or recommending videos.',
          bn: 'Artificial Intelligence (AI) হলো এমন সফটওয়্যার যা মানুষের বুদ্ধিমত্তার কাজগুলো—যেমন কথা বোঝা, অনুবাদ করা, ছবি চেনা বা ভিডিও সাজেস্ট করা—স্বয়ংক্রিয়ভাবে করতে পারে।',
        },
        example: {
          en: 'Bengali voice typing, Google Maps traffic ETA, and spam email filters.',
          bn: 'বাংলা ভয়েস টাইপিং, Google Maps-এ ট্রাফিকের সময় হিসাব এবং ইমেইলের স্প্যাম ফিল্টার।',
        },
        practice: {
          en: 'List 3 apps on your phone that already use AI features today.',
          bn: 'আপনার ফোনে থাকা ৩টি অ্যাপের নাম লিখুন যেগুলো এখনই AI ব্যবহার করে।',
        },
      },
      {
        id: 'ai-basics-2',
        level: 'intermediate',
        title: { en: 'Rule-based vs Learning AI', bn: 'নিয়ম-ভিত্তিক বনাম শিক্ষণীয় AI' },
        explanation: {
          en: 'Traditional programs follow fixed if-else rules written by developers. Modern AI learns patterns directly from large examples, so it adapts to messy real-world inputs like accents and handwriting.',
          bn: 'সাধারণ প্রোগ্রাম প্রোগ্রামারের লেখা স্থির নিয়মে (if-else) চলে। আধুনিক AI বিপুল উদাহরণ থেকে প্যাটার্ন শিখে নেয়, তাই হাতের লেখা বা ভিন্ন উচ্চারণও বুঝতে পারে।',
        },
        example: {
          en: 'A calculator uses fixed rules; a photo search finding "sunset" learns visual patterns.',
          bn: 'ক্যালকুলেটর স্থির নিয়মে চলে; আর গ্যালারিতে "সূর্যাস্ত" লিখলে ছবি খুঁজে দেওয়া শেখে প্যাটার্ন থেকে।',
        },
        practice: {
          en: 'Compare one rule-based feature (alarm clock) with one AI feature (voice assistant).',
          bn: 'একটি নিয়ম-ভিত্তিক ফিচার (অ্যালার্ম) ও একটি AI ফিচারের (ভয়েস সহকারী) পার্থক্য ভাবুন।',
        },
      },
      {
        id: 'ai-basics-3',
        level: 'advanced',
        title: { en: 'Narrow AI vs AGI & Limitations', bn: 'Narrow AI, AGI ও সীমাবদ্ধতা' },
        explanation: {
          en: 'Almost all tools today are Narrow AI (great at specific tasks). AGI (general human-level intelligence) does not exist yet. AI can still be biased or confidently wrong, so human verification remains essential.',
          bn: 'আজকের প্রায় সব AI হলো Narrow AI (নির্দিষ্ট কাজে দক্ষ)। মানুষের মতো সব কাজে সমান দক্ষ AGI এখনো তৈরি হয়নি। AI ভুল করতে পারে, তাই গুরুত্বপূর্ণ তথ্য যাচাই করা জরুরি।',
        },
        example: {
          en: 'An AI that plays chess brilliantly cannot automatically repair a Wi-Fi router.',
          bn: 'দাবা খেলায় সেরা একটি AI নিজে থেকে Wi-Fi রাউটার ঠিক করতে পারে না।',
        },
        practice: {
          en: 'Always verify medical, legal, or financial answers from AI against trusted sources.',
          bn: 'স্বাস্থ্য, আইন বা আর্থিক বিষয়ে AI-এর উত্তর সবসময় বিশ্বস্ত সূত্রে যাচাই করুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'ai-basics-q1',
        question: {
          en: 'What type of AI are today\'s smartphones, translators, and chatbots?',
          bn: 'বর্তমান স্মার্টফোন, অনুবাদক ও চ্যাটবটগুলো কোন ধরনের AI?',
        },
        options: [
          { en: 'Narrow AI (specialized)', bn: 'Narrow AI (নির্দিষ্ট কাজে দক্ষ)' },
          { en: 'Full AGI (human-equivalent)', bn: 'পূর্ণাঙ্গ AGI (মানুষের সমান)' },
          { en: 'Mechanical robots only', bn: 'শুধুমাত্র যান্ত্রিক রোবট' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'All practical AI systems today are Narrow AI designed for specific tasks.',
          bn: 'আজকের ব্যবহৃত সব AI নির্দিষ্ট কাজের জন্য তৈরি Narrow AI।',
        },
      },
      {
        id: 'ai-basics-q2',
        question: {
          en: 'How does modern learning AI differ from traditional rule-based code?',
          bn: 'আধুনিক লার্নিং AI সাধারণ নিয়ম-ভিত্তিক কোড থেকে কীভাবে আলাদা?',
        },
        options: [
          { en: 'It never uses electricity', bn: 'এটি বিদ্যুৎ ছাড়াই চলে' },
          { en: 'It learns patterns from examples/data', bn: 'এটি ডেটা ও উদাহরণ থেকে প্যাটার্ন শেখে' },
          { en: 'It is always 100% correct', bn: 'এটি সবসময় ১০০% নির্ভুল' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Modern AI discovers patterns from data instead of relying only on hand-coded if-else rules.',
          bn: 'শুধু হাতে লেখা নিয়মের বদলে আধুনিক AI ডেটা থেকে প্যাটার্ন শিখে সিদ্ধান্ত নেয়।',
        },
      },
    ],
    aiPrompt: {
      en: 'Explain Narrow AI vs AGI in simple Bengali with 3 everyday examples from mobile apps.',
      bn: 'মোবাইল অ্যাপের ৩টি উদাহরণসহ সহজ বাংলায় Narrow AI ও AGI-এর পার্থক্য বুঝিয়ে বলো।',
    },
  },
  {
    id: 'machine-learning',
    title: {
      en: 'Machine Learning (ML)',
      bn: 'Machine Learning (ML)',
    },
    summary: {
      en: 'Learn how models train on labeled data to predict, classify, and cluster.',
      bn: 'ডেটা থেকে মডেল কীভাবে পূর্বাভাস ও শ্রেণিবিন্যাস শেখে তা সহজে বুঝুন।',
    },
    chapters: [
      {
        id: 'ml-1',
        level: 'beginner',
        title: { en: 'Data → Training → Prediction', bn: 'ডেটা → ট্রেনিং → পূর্বাভাস' },
        explanation: {
          en: 'Machine Learning (ML) teaches a mathematical model using past examples. After training on thousands of samples, the model can predict answers for brand-new unseen inputs.',
          bn: 'Machine Learning (ML)-এ পুরনো উদাহরণ দিয়ে একটি মডেলকে প্রশিক্ষণ দেওয়া হয়। এরপর নতুন কোনো তথ্য দিলে মডেলটি সেই অভিজ্ঞতা থেকে উত্তর অনুমান করে।',
        },
        example: {
          en: 'Predicting house prices from area, location, and number of rooms.',
          bn: 'জায়গার আয়তন, অবস্থান ও রুমের সংখ্যা দেখে বাড়ির দাম অনুমান করা।',
        },
        practice: {
          en: 'Identify what inputs (features) could help predict whether tomorrow will rain.',
          bn: 'আগামীকাল বৃষ্টি হবে কি না তা অনুমান করতে কোন ৩টি তথ্য (features) লাগতে পারে ভাবুন।',
        },
      },
      {
        id: 'ml-2',
        level: 'intermediate',
        title: { en: 'Supervised, Unsupervised & RL', bn: 'Supervised, Unsupervised ও RL' },
        explanation: {
          en: 'Supervised learning uses labeled answers (spam vs not spam). Unsupervised learning groups similar items without labels. Reinforcement learning improves through reward and penalty feedback.',
          bn: 'Supervised-এ সঠিক উত্তরসহ ডেটা থাকে (স্প্যাম/নন-স্প্যাম)। Unsupervised লেবেল ছাড়াই দল গঠন করে। আর Reinforcement Learning পুরস্কার ও জরিমানার মাধ্যমে শেখে।',
        },
        example: {
          en: 'Spam filter (Supervised), customer segments (Unsupervised), game bot (RL).',
          bn: 'স্প্যাম ফিল্টার (Supervised), গ্রাহক গ্রুপ করা (Unsupervised), গেম বট (RL)।',
        },
        practice: {
          en: 'Classify a movie recommendation engine under the learning type it best matches.',
          bn: 'সিনেমা সাজেস্ট করার সিস্টেমটি কোন ধরনের ML হতে পারে TAJ AI-কে জিজ্ঞাসা করুন।',
        },
      },
      {
        id: 'ml-3',
        level: 'advanced',
        title: { en: 'Overfitting & Evaluation', bn: 'Overfitting ও মডেল মূল্যায়ন' },
        explanation: {
          en: 'Overfitting happens when a model memorizes training data instead of learning general rules, performing poorly on new data. Engineers always keep a separate test set to measure real accuracy.',
          bn: 'মডেল যখন নিয়ম শেখার বদলে ট্রেনিং ডেটা মুখস্থ করে ফেলে, তখন তাকে Overfitting বলে। তাই প্রকৃত দক্ষতা মাপতে আলাদা Test Set ব্যবহার করা হয়।',
        },
        example: {
          en: 'A student memorizing past exam answers fails when new questions appear.',
          bn: 'পুরনো প্রশ্নের উত্তর মুখস্থ করা শিক্ষার্থী নতুন প্রশ্নে আটকে যায়—এটিই Overfitting।',
        },
        practice: {
          en: 'Think why checking a model on the exact data it trained on gives misleading scores.',
          bn: 'যে ডেটায় ট্রেনিং হয়েছে সেই ডেটাতেই পরীক্ষা নিলে কেন ভুল স্কোর পাওয়া যায় ভাবুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'ml-q1',
        question: {
          en: 'Which ML type trains with labeled input-output examples?',
          bn: 'কোন ধরনের ML লেবেলযুক্ত ইনপুট ও সঠিক উত্তরসহ ট্রেনিং হয়?',
        },
        options: [
          { en: 'Supervised Learning', bn: 'Supervised Learning' },
          { en: 'Unsupervised Learning', bn: 'Unsupervised Learning' },
          { en: 'Disk Defragmentation', bn: 'ডিস্ক ডিফ্র্যাগমেন্টেশন' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Supervised learning learns directly from labeled input-output pairs.',
          bn: 'Supervised Learning-এ প্রতিটি উদাহরণের সঠিক লেবেল দেওয়া থাকে।',
        },
      },
      {
        id: 'ml-q2',
        question: {
          en: 'What is overfitting in Machine Learning?',
          bn: 'Machine Learning-এ Overfitting কী?',
        },
        options: [
          { en: 'Memorizing training data and failing on new data', bn: 'ট্রেনিং ডেটা মুখস্থ করে নতুন ডেটায় খারাপ ফল করা' },
          { en: 'Running out of phone battery', bn: 'ফোনের ব্যাটারি শেষ হয়ে যাওয়া' },
          { en: 'Using too fast Wi-Fi', bn: 'বেশি দ্রুত Wi-Fi ব্যবহার করা' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Overfitting means poor generalization to unseen examples.',
          bn: 'Overfitting হলে মডেল নতুন অদেখা তথ্যে সঠিকভাবে কাজ করতে পারে না।',
        },
      },
    ],
    aiPrompt: {
      en: 'Give a simple real-world analogy explaining overfitting and train/test split in Machine Learning.',
      bn: 'Machine Learning-এ Overfitting ও train/test split সহজ বাস্তব উদাহরণ দিয়ে বোঝাও।',
    },
  },
  {
    id: 'deep-learning',
    title: {
      en: 'Deep Learning',
      bn: 'Deep Learning',
    },
    summary: {
      en: 'Explore neural networks with multiple layers powering speech, vision, and AI.',
      bn: 'বহু-স্তরের নিউরাল নেটওয়ার্ক কীভাবে ছবি, কণ্ঠ ও ভাষা বোঝে তা জানুন।',
    },
    chapters: [
      {
        id: 'dl-1',
        level: 'beginner',
        title: { en: 'What is a Neural Network?', bn: 'নিউরাল নেটওয়ার্ক কী?' },
        explanation: {
          en: 'Inspired loosely by brain neurons, a neural network passes numbers through layers of small math units ("weights"). Each layer combines simple signals into richer meaning.',
          bn: 'মস্তিষ্কের নিউরনের ধারণায় তৈরি নিউরাল নেটওয়ার্কে বহু স্তরের গাণিতিক একক (weights) থাকে, যেগুলো ছোট সংকেত মিলিয়ে বড় অর্থ তৈরি করে।',
        },
        example: {
          en: 'Face unlock detecting eyes, nose, and shape across layers.',
          bn: 'ফেস আনলক প্রথমে রেখা, তারপর চোখ/নাক এবং শেষে পুরো মুখ শনাক্ত করে।',
        },
        practice: {
          en: 'Notice how edge → shape → object builds up recognition step by step.',
          bn: 'একটি ছবিতে দাগ → আকার → বস্তু কীভাবে ধাপে ধাপে চেনা যায় তা পর্যবেক্ষণ করুন।',
        },
      },
      {
        id: 'dl-2',
        level: 'intermediate',
        title: { en: 'Why "Deep" Requires GPUs/NPUs', bn: 'কেন GPU/NPU প্রয়োজন হয়' },
        explanation: {
          en: 'Deep Learning stacks dozens or hundreds of layers with millions to billions of parameters. Parallel matrix math runs dramatically faster on GPUs, TPUs, and mobile NPUs.',
          bn: 'Deep Learning-এ দশ থেকে শত শত স্তর ও কোটি কোটি প্যারামিটার থাকে। এই বিশাল সমান্তরাল হিসাব CPU-এর চেয়ে GPU/NPU-তে অনেক দ্রুত হয়।',
        },
        example: {
          en: 'Running quantized small models locally on Android CPUs vs cloud GPUs.',
          bn: 'ফোনের CPU-তে হালকা কোয়ান্টাইজড মডেল চালানো বনাম ক্লাউড GPU-তে বড় মডেল চালানো।',
        },
        practice: {
          en: 'Check why quantization (q4/q8) shrinks a model to fit phone memory.',
          bn: 'কোয়ান্টাইজেশন (q4/q8) কীভাবে মডেলের আকার কমিয়ে ফোনের RAM-এ ফিট করে তা জানুন।',
        },
      },
      {
        id: 'dl-3',
        level: 'advanced',
        title: { en: 'Architectures: CNNs & Transformers', bn: 'CNN ও Transformer আর্কিটেকচার' },
        explanation: {
          en: 'CNNs excel at grid data like images. Transformers use "self-attention" to relate every word or patch to every other token simultaneously, powering modern LLMs and multimodal AI.',
          bn: 'CNN ছবি চেনার কাজে দক্ষ। আর Transformer "self-attention" ব্যবহার করে বাক্যের সব শব্দের সম্পর্ক একসাথে বুঝতে পারে—যা আধুনিক LLM-এর মূল ভিত্তি।',
        },
        example: {
          en: 'Gemma, Gemini, and modern speech recognizers all rely on Transformer blocks.',
          bn: 'Gemma, Gemini এবং আধুনিক স্পিচ মডেলগুলো Transformer আর্কিটেকচার ব্যবহার করে।',
        },
        practice: {
          en: 'Ask TAJ AI how self-attention resolves pronouns like "it" inside a sentence.',
          bn: 'একটি বাক্যে "সেটি/it" শব্দটি কাকে বোঝাচ্ছে তা self-attention কীভাবে ধরে তা জিজ্ঞাসা করুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'dl-q1',
        question: {
          en: 'Which architecture uses self-attention and powers modern LLMs?',
          bn: 'কোন আর্কিটেকচার self-attention ব্যবহার করে আধুনিক LLM চালায়?',
        },
        options: [
          { en: 'Transformer', bn: 'Transformer' },
          { en: 'FTP Server', bn: 'FTP সার্ভার' },
          { en: 'Bubble Sort', bn: 'বাবল সর্ট' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'The Transformer architecture introduced self-attention, enabling parallel language understanding.',
          bn: 'Transformer-এর self-attention পদ্ধতি ভাষার শব্দের সম্পর্ক খুব ভালোভাবে বোঝে।',
        },
      },
      {
        id: 'dl-q2',
        question: {
          en: 'Why do developers quantize models to q8 or q4 for phones?',
          bn: 'ফোনে চালানোর জন্য মডেলকে q8 বা q4 কোয়ান্টাইজ করা হয় কেন?',
        },
        options: [
          { en: 'To reduce memory and size so it runs locally', bn: 'মেমোরি ও ফাইল সাইজ কমিয়ে ডিভাইসে চালানোর জন্য' },
          { en: 'To make the download larger', bn: 'ডাউনলোড সাইজ বড় করার জন্য' },
          { en: 'To force paid billing', bn: 'পেইড বিলিং চালু করার জন্য' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Quantization compresses weights (e.g. from FP32 to 8-bit or 4-bit integers) to cut RAM usage.',
          bn: 'কোয়ান্টাইজেশন মডেলের সংখ্যাগুলো ছোট বিটে সংরক্ষণ করে RAM ও স্টোরেজ খরচ কমায়।',
        },
      },
    ],
    aiPrompt: {
      en: 'Explain how a neural network differs from a regular program using simple Bengali.',
      bn: 'নিউরাল নেটওয়ার্ক আর সাধারণ প্রোগ্রামের পার্থক্য সহজ বাংলায় বুঝিয়ে বলো।',
    },
  },
  {
    id: 'generative-ai',
    title: {
      en: 'Generative AI',
      bn: 'Generative AI',
    },
    summary: {
      en: 'See how AI creates brand-new text, images, code, audio, and video.',
      bn: 'AI কীভাবে নতুন লেখা, ছবি, কোড, অডিও ও ভিডিও তৈরি করে তা শিখুন।',
    },
    chapters: [
      {
        id: 'gen-1',
        level: 'beginner',
        title: { en: 'Creating Instead of Just Classifying', bn: 'শ্রেণিবিন্যাস নয়, নতুন কিছু তৈরি' },
        explanation: {
          en: 'Classic AI labels existing data ("cat" or "dog"). Generative AI learns probability distributions so it can generate original paragraphs, code snippets, illustrations, or summaries.',
          bn: 'পুরনো AI ডেটা শনাক্ত করত ("বিড়াল" না "কুকুর")। Generative AI একেবারে নতুন লেখা, কোড, ছবি বা সারাংশ তৈরি করতে পারে।',
        },
        example: {
          en: 'Drafting emails, creating blog outlines, or generating app icons.',
          bn: 'ইমেইলের খসড়া লেখা, ব্লগ আইডিয়া সাজানো বা ছবি তৈরি করা।',
        },
        practice: {
          en: 'Ask TAJ AI to draft a short 3-bullet study plan for a topic you enjoy.',
          bn: 'আপনার পছন্দের কোনো বিষয়ে TAJ AI-এর কাছ থেকে ৩ পয়েন্টের একটি পড়ার পরিকল্পনা নিন।',
        },
      },
      {
        id: 'gen-2',
        level: 'intermediate',
        title: { en: 'Hallucinations & Fact-Checking', bn: 'হ্যালুসিনেশন ও তথ্য যাচাই' },
        explanation: {
          en: 'Because Generative AI predicts plausible outputs rather than retrieving verified facts from a database, it can invent fake citations or dates ("hallucinations").',
          bn: 'Generative AI ডেটাবেস থেকে যাচাই করে নয়, বরং সম্ভাব্য শব্দ অনুমান করে লেখে—তাই কখনো ভুল তারিখ বা বানানো তথ্য দিতে পারে (হ্যালুসিনেশন)।',
        },
        example: {
          en: 'Always cross-check news, prices, and medical advice using real search/sources.',
          bn: 'খবর, দাম বা চিকিৎসার তথ্য সবসময় নির্ভরযোগ্য উৎস দিয়ে মিলিয়ে নিন।',
        },
        practice: {
          en: 'Ask for sources and verify at least one key claim whenever accuracy matters.',
          bn: 'গুরুত্বপূর্ণ তথ্যের ক্ষেত্রে অবশ্যই মূল উৎস যাচাই করার অভ্যাস করুন।',
        },
      },
      {
        id: 'gen-3',
        level: 'advanced',
        title: { en: 'Grounding & RAG', bn: 'Grounding ও RAG পদ্ধতি' },
        explanation: {
          en: 'Retrieval-Augmented Generation (RAG) and web grounding attach fresh, real documents to the prompt before answering, dramatically cutting hallucinations and keeping answers current.',
          bn: 'RAG বা ওয়েব গ্রাউন্ডিংয়ে উত্তর দেওয়ার আগে প্রম্পটের সাথে সাম্প্রতিক বাস্তব তথ্য জুড়ে দেওয়া হয়, ফলে ভুল তথ্য অনেক কমে যায়।',
        },
        example: {
          en: 'Searching documentation or news RSS feeds before summarizing with an LLM.',
          bn: 'ডকুমেন্টেশন বা নিউজ ফিড খুঁজে নিয়ে তারপর AI দিয়ে সারসংক্ষেপ তৈরি করা।',
        },
        practice: {
          en: 'Paste your own short notes and ask TAJ AI to summarize ONLY from those notes.',
          bn: 'নিজের একটি ছোট নোট পেস্ট করে শুধুমাত্র সেটি থেকেই সারসংক্ষেপ করতে বলুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'gen-q1',
        question: {
          en: 'What is an AI "hallucination"?',
          bn: 'AI "হ্যালুসিনেশন" বলতে কী বোঝায়?',
        },
        options: [
          { en: 'Generating confident-sounding but false information', bn: 'আত্মবিশ্বাসের সাথে ভুল বা বানানো তথ্য দেওয়া' },
          { en: 'Turning off dark mode', bn: 'ডার্ক মোড বন্ধ হওয়া' },
          { en: 'A hardware screen scratch', bn: 'স্ক্রিনের দাগ' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Hallucinations occur when a generative model predicts plausible text that is factually wrong.',
          bn: 'সম্ভাব্য শব্দ অনুমান করতে গিয়ে AI যখন ভুল তথ্য দেয় তাকে হ্যালুসিনেশন বলে।',
        },
      },
      {
        id: 'gen-q2',
        question: {
          en: 'How does RAG help reduce mistakes in Generative AI?',
          bn: 'RAG পদ্ধতি Generative AI-এর ভুল কমাতে কীভাবে সাহায্য করে?',
        },
        options: [
          { en: 'By supplying verified external context before generation', bn: 'উত্তরের আগে যাচাইযোগ্য প্রাসঙ্গিক তথ্য যুক্ত করে' },
          { en: 'By turning off the device screen', bn: 'ডিভাইসের স্ক্রিন বন্ধ করে' },
          { en: 'By removing all text', bn: 'সব লেখা মুছে ফেলে' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'RAG grounds the model on real documents so answers stay accurate and up to date.',
          bn: 'RAG বাস্তব ডকুমেন্টের ওপর ভিত্তি করে উত্তর তৈরি করতে সাহায্য করে।',
        },
      },
    ],
    aiPrompt: {
      en: 'Explain RAG (Retrieval-Augmented Generation) in simple Bengali with an office/library example.',
      bn: 'একটি লাইব্রেরির উদাহরণ দিয়ে সহজ বাংলায় RAG পদ্ধতি বুঝিয়ে দাও।',
    },
  },
  {
    id: 'llm',
    title: {
      en: 'Large Language Models (LLM)',
      bn: 'Large Language Models (LLM)',
    },
    summary: {
      en: 'Discover tokens, context windows, temperature, and local vs cloud LLMs.',
      bn: 'টোকেন, কনটেক্সট উইন্ডো এবং লোকাল বনাম ক্লাউড LLM সম্পর্কে জানুন।',
    },
    chapters: [
      {
        id: 'llm-1',
        level: 'beginner',
        title: { en: 'Tokens & Next-Token Prediction', bn: 'টোকেন ও পরবর্তী শব্দ অনুমান' },
        explanation: {
          en: 'LLMs break text into chunks called "tokens" (words or sub-words). Bengali text often uses more tokens per sentence than English. The model reads your tokens and predicts the next best token one step at a time.',
          bn: 'LLM লেখাকে "টোকেন" নামের ছোট অংশে ভাগ করে। বাংলার ক্ষেত্রে সাধারণত ইংরেজির চেয়ে বেশি টোকেন লাগে। মডেল আগের টোকেন দেখে পরবর্তী সেরা টোকেনটি তৈরি করে।',
        },
        example: {
          en: 'Completing "The capital of Bangladesh is…" with "Dhaka".',
          bn: '"বাংলাদেশের রাজধানী হলো…" এর পরে "ঢাকা" শব্দটি অনুমান করা।',
        },
        practice: {
          en: 'Notice how concise prompts save both tokens and response time.',
          bn: 'সংক্ষিপ্ত ও স্পষ্ট প্রশ্ন করলে কীভাবে টোকেন ও সময় বাঁচে তা খেয়াল করুন।',
        },
      },
      {
        id: 'llm-2',
        level: 'intermediate',
        title: { en: 'Context Window & Memory', bn: 'কনটেক্সট উইন্ডো ও মেমোরি' },
        explanation: {
          en: 'The context window is the maximum number of tokens an LLM can see at once (chat history + your prompt + its reply). Very long chats eventually compact or drop older messages.',
          bn: 'কনটেক্সট উইন্ডো হলো একটি LLM একবারে সর্বোচ্চ যত টোকেন দেখতে পারে। খুব লম্বা চ্যাটে পুরনো মেসেজ সংক্ষিপ্ত বা বাদ পড়তে পারে।',
        },
        example: {
          en: 'TAJ AI Phase 2 CostGuard trims old context safely to protect free quotas.',
          bn: 'TAJ AI-এর CostGuard ফ্রি কোটা বাঁচাতে প্রয়োজনে পুরনো কনটেক্সট সংক্ষিপ্ত করে।',
        },
        practice: {
          en: 'Start a fresh chat when switching to a completely unrelated topic.',
          bn: 'সম্পূর্ণ নতুন বিষয়ে প্রশ্ন করতে নতুন চ্যাট খোলার অভ্যাস করুন।',
        },
      },
      {
        id: 'llm-3',
        level: 'advanced',
        title: { en: 'Small On-Device vs Cloud LLMs', bn: 'অন-ডিভাইস ছোট মডেল বনাম ক্লাউড' },
        explanation: {
          en: 'Cloud models have huge reasoning strength and live search, while small on-device models (like Gemma 3 270M q8) give total privacy, zero cost, and true offline operation on Android.',
          bn: 'ক্লাউড মডেলগুলো বড় ও শক্তিশালী (ওয়েব সার্চসহ), আর ছোট অন-ডিভাইস মডেল (যেমন Gemma 3 270M q8) দেয় সম্পূর্ণ গোপনীয়তা, শূন্য খরচ ও ইন্টারনেট ছাড়াই অফলাইন ব্যবহার।',
        },
        example: {
          en: 'Use TAJ AI Local AI (CPU) offline; use cloud mode for images or live web search.',
          bn: 'অফলাইনে TAJ AI-এর Local AI (CPU) ব্যবহার করুন; ছবি বা ওয়েব সার্চের জন্য ক্লাউড মোড।',
        },
        practice: {
          en: 'Compare one short Bengali answer from Local AI and cloud AI to see the trade-off.',
          bn: 'একটি ছোট বাংলা প্রশ্নের উত্তর লোকাল AI ও ক্লাউড AI থেকে তুলনা করে দেখুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'llm-q1',
        question: {
          en: 'What is a "context window" in an LLM?',
          bn: 'LLM-এ "কনটেক্সট উইন্ডো" কী?',
        },
        options: [
          { en: 'The max tokens the model can process in one request', bn: 'একবার রিকোয়েস্টে মডেল সর্বোচ্চ যত টোকেন দেখতে পারে' },
          { en: 'The browser screen brightness', bn: 'ব্রাউজারের স্ক্রিন ব্রাইটনেস' },
          { en: 'Your phone Wi-Fi password', bn: 'ফোনের Wi-Fi পাসওয়ার্ড' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Everything the model reads and generates for a turn must fit within its context window.',
          bn: 'চ্যাটের ইতিহাস, আপনার প্রশ্ন এবং উত্তর—সব মিলিয়ে কনটেক্সট উইন্ডোর ভেতরে থাকতে হয়।',
        },
      },
      {
        id: 'llm-q2',
        question: {
          en: 'What is a main advantage of an on-device small LLM like Gemma 3 270M?',
          bn: 'Gemma 3 270M-এর মতো অন-ডিভাইস ছোট LLM-এর প্রধান সুবিধা কী?',
        },
        options: [
          { en: 'Works offline with privacy and zero API cost', bn: 'অফলাইনে চলে, গোপনীয়তা থাকে এবং কোনো API খরচ নেই' },
          { en: 'Automatically charges a credit card', bn: 'স্বয়ংক্রিয়ভাবে পেমেন্ট কাটে' },
          { en: 'Always searches live news offline', bn: 'অফলাইনেও লাইভ নিউজ সার্চ করে' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'On-device inference runs locally on your CPU/GPU with zero network or billing.',
          bn: 'অন-ডিভাইস ইনফারেন্স ইন্টারনেট ও বিলিং ছাড়াই আপনার ফোনে চলে।',
        },
      },
    ],
    aiPrompt: {
      en: 'Explain tokens and why Bengali sentences often use more tokens than English.',
      bn: 'টোকেন কী এবং বাংলা বাক্যে কেন ইংরেজির চেয়ে বেশি টোকেন লাগে তা সহজ করে বলো।',
    },
  },
  {
    id: 'prompt-engineering',
    title: {
      en: 'Prompt Engineering',
      bn: 'Prompt Engineering',
    },
    summary: {
      en: 'Master clear instructions, roles, examples, and output formats for better replies.',
      bn: 'সঠিক ও স্পষ্ট নির্দেশনা লিখে AI থেকে আরও ভালো উত্তর পাওয়ার কৌশল শিখুন।',
    },
    chapters: [
      {
        id: 'pe-1',
        level: 'beginner',
        title: { en: 'Goal + Context + Format', bn: 'লক্ষ্য + প্রেক্ষাপট + ফরম্যাট' },
        explanation: {
          en: 'Vague prompts produce vague answers. Specify what you want (goal), who it is for (context), and how you want it formatted (bullet list, table, short Bengali summary).',
          bn: 'অস্পষ্ট প্রশ্নে সাধারণ উত্তর আসে। তাই স্পষ্টভাবে লক্ষ্য, প্রেক্ষাপট এবং কোন ফরম্যাটে উত্তর চান (পয়েন্ট, টেবিল বা সংক্ষিপ্ত বাংলা) তা উল্লেখ করুন।',
        },
        example: {
          en: 'Instead of "Python help", ask "Explain Python lists in 5 simple Bengali bullets with 1 code example."',
          bn: '"Python সাহায্য" না লিখে লিখুন "১টি কোড উদাহরণসহ ৫টি সহজ বাংলা পয়েন্টে Python list বোঝাও।"',
        },
        practice: {
          en: 'Rewrite a vague question of yours by adding audience and format.',
          bn: 'আপনার যেকোনো একটি সাধারণ প্রশ্নকে প্রেক্ষাপট ও ফরম্যাটসহ পুনরায় লিখুন।',
        },
      },
      {
        id: 'pe-2',
        level: 'intermediate',
        title: { en: 'Few-Shot Examples', bn: 'Few-Shot উদাহরণ দেওয়া' },
        explanation: {
          en: 'Showing 1–2 small input→output examples inside your prompt teaches the AI your exact tone, style, or JSON structure far more reliably than long rules.',
          bn: 'প্রম্পটের ভেতরে ১–২টি ছোট উদাহরণ (ইনপুট → আউটপুট) দিলে AI খুব সহজেই আপনার কাঙ্ক্ষিত ভাষা ও ফরম্যাট ধরে নিতে পারে।',
        },
        example: {
          en: 'Show one sample polite email before asking AI to write yours.',
          bn: 'একটি নমুনা ভদ্র ইমেইল দেখিয়ে তারপর নিজের ইমেইলটি লিখতে বলুন।',
        },
        practice: {
          en: 'Give 2 Bengali→English glossary examples and ask AI to translate a 3rd sentence.',
          bn: '২টি উদাহরণ দিয়ে AI-কে একই স্টাইলে ৩য় একটি বাক্য অনুবাদ করতে বলুন।',
        },
      },
      {
        id: 'pe-3',
        level: 'advanced',
        title: { en: 'Iteration & Constraints', bn: 'ধাপে ধাপে উন্নতি ও সীমা নির্ধারণ' },
        explanation: {
          en: 'Add clear constraints ("under 120 words", "if unsure, say you do not know", "no jargon") and refine answers in follow-up turns instead of expecting perfection in one shot.',
          bn: 'স্পষ্ট সীমা দিন ("১২০ শব্দের মধ্যে", "নিশ্চিত না হলে জানি না বলো") এবং প্রয়োজনে ফলো-আপ প্রশ্নের মাধ্যমে উত্তরটি আরও নিখুঁত করুন।',
        },
        example: {
          en: '"Review this draft for grammar only; keep my original meaning unchanged."',
          bn: '"শুধু ব্যাকরণ ঠিক করে দাও; আমার মূল বক্তব্য পরিবর্তন করবে না।"',
        },
        practice: {
          en: 'Ask TAJ AI to critique its own first draft and suggest 2 improvements.',
          bn: 'একটি উত্তর নেওয়ার পর TAJ AI-কে সেটি আরও সহজ ও সংক্ষিপ্ত করতে বলুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'pe-q1',
        question: {
          en: 'Which prompt is more likely to give a useful, structured reply?',
          bn: 'কোন প্রম্পটটি থেকে সবচেয়ে কার্যকর ও সাজানো উত্তর পাওয়া যাবে?',
        },
        options: [
          { en: '"Explain DNS in 4 simple Bengali bullets with a phone analogy."', bn: '"একটি ফোনের উদাহরণসহ ৪টি সহজ বাংলা পয়েন্টে DNS বুঝিয়ে দাও।"' },
          { en: '"DNS"', bn: '"DNS"' },
          { en: '"Tell me everything about tech."', bn: '"প্রযুক্তির সবকিছু বলো।"' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Specifying topic, length, language, and example guides the AI clearly.',
          bn: 'বিষয়, দৈর্ঘ্য, ভাষা ও উদাহরণ বলে দিলে AI অনেক ভালো উত্তর দেয়।',
        },
      },
      {
        id: 'pe-q2',
        question: {
          en: 'What is "few-shot prompting"?',
          bn: '"Few-shot prompting" কী?',
        },
        options: [
          { en: 'Including 1–3 example input/output pairs in the prompt', bn: 'প্রম্পটে ১–৩টি উদাহরণ ইনপুট ও আউটপুট দেওয়া' },
          { en: 'Deleting your chat history', bn: 'চ্যাট হিস্ট্রি মুছে ফেলা' },
          { en: 'Turning off Wi-Fi', bn: 'Wi-Fi বন্ধ করা' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Examples anchor the model to your desired tone and output structure.',
          bn: 'উদাহরণ দিলে AI কাঙ্ক্ষিত ধরন ও ফরম্যাট দ্রুত অনুসরণ করে।',
        },
      },
    ],
    aiPrompt: {
      en: 'Teach me 3 prompt templates in Bengali I can reuse daily for study, email writing, and coding.',
      bn: 'পড়াশোনা, ইমেইল লেখা ও কোডিংয়ের জন্য প্রতিদিন ব্যবহার করা যাবে এমন ৩টি বাংলা প্রম্পট টেমপ্লেট দাও।',
    },
  },
  {
    id: 'ai-automation',
    title: {
      en: 'AI Automation',
      bn: 'AI Automation',
    },
    summary: {
      en: 'Combine triggers, scripts, and AI steps to save time on repetitive tasks.',
      bn: 'ট্রিগার, স্ক্রিপ্ট ও AI মিলিয়ে বারবার করার কাজ স্বয়ংক্রিয় করা শিখুন।',
    },
    chapters: [
      {
        id: 'auto-1',
        level: 'beginner',
        title: { en: 'Triggers → Actions → AI Step', bn: 'ট্রিগার → অ্যাকশন → AI ধাপ' },
        explanation: {
          en: 'Automation connects an event (trigger) to an action. Adding an AI step in the middle lets workflows handle messy text like summarizing emails or sorting notes automatically.',
          bn: 'অটোমেশনে একটি ঘটনা (trigger) ঘটলে নির্দিষ্ট কাজ (action) স্বয়ংক্রিয়ভাবে হয়। মাঝখানে AI যুক্ত করলে ইমেইল সারাংশ বা নোট সাজানোর মতো কাজও সহজ হয়।',
        },
        example: {
          en: 'New meeting note saved → AI summarizes action items → reminder created.',
          bn: 'নতুন মিটিং নোট সেভ হলো → AI কাজের তালিকা তৈরি করল → রিমাইন্ডার সেট হলো।',
        },
        practice: {
          en: 'Write down one repetitive weekly task you would love to streamline.',
          bn: 'সপ্তাহে বারবার করতে হয় এমন একটি কাজ বেছে নিন যা অটোমেট করা যেতে পারে।',
        },
      },
      {
        id: 'auto-2',
        level: 'intermediate',
        title: { en: 'Human-in-the-Loop Safety', bn: 'মানুষের তত্ত্বাবধান (Human-in-the-Loop)' },
        explanation: {
          en: 'Never let AI send sensitive emails, delete files, or spend money without human approval. Keep drafts and notifications automatic, and require manual confirmation for risky actions.',
          bn: 'গুরুত্বপূর্ণ ইমেইল পাঠানো, ফাইল মোছা বা টাকা খরচের মতো কাজ AI-কে একা করতে দেবেন না। খসড়া তৈরি অটোমেট করুন, কিন্তু চূড়ান্ত অনুমোদন নিজের হাতে রাখুন।',
        },
        example: {
          en: 'Drafting a reply automatically, then reviewing before hitting Send.',
          bn: 'উত্তরের খসড়া তৈরি হয়ে থাকবে, আপনি যাচাই করে তবেই Send করবেন।',
        },
        practice: {
          en: 'Design one draft-only workflow that saves time with zero risk.',
          bn: 'কম ঝুঁকিতে সময় বাঁচায় এমন একটি খসড়া-ভিত্তিক ওয়ার্কফ্লো ভাবুন।',
        },
      },
      {
        id: 'auto-3',
        level: 'advanced',
        title: { en: 'APIs, Webhooks & Cost Guardrails', bn: 'API, Webhook ও খরচ সুরক্ষা' },
        explanation: {
          en: 'Production automations use webhooks, retries with backoff, rate limits, and strict quotas so a bug never triggers infinite loops or surprise cloud bills.',
          bn: 'পেশাদার অটোমেশনে webhook, rate limit এবং কঠোর কোটা রাখা হয় যাতে কোনো বাগ থেকে অসীম লুপ বা অপ্রত্যাশিত বিল তৈরি না হয়।',
        },
        example: {
          en: 'TAJ AI CostGuard blocks duplicate bursts and retry loops automatically.',
          bn: 'TAJ AI-এর CostGuard ডুপ্লিকেট রিকোয়েস্ট ও রিট্রাই লুপ স্বয়ংক্রিয়ভাবে বন্ধ করে।',
        },
        practice: {
          en: 'List 2 safeguards you should put on any automated script.',
          bn: 'যেকোনো অটোমেটেড স্ক্রিপ্টে রাখা উচিত এমন ২টি সুরক্ষা নিয়ম লিখুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'auto-q1',
        question: {
          en: 'What does "human-in-the-loop" mean in AI automation?',
          bn: 'AI অটোমেশনে "human-in-the-loop" মানে কী?',
        },
        options: [
          { en: 'A person reviews/approves important actions before execution', bn: 'গুরুত্বপূর্ণ কাজের আগে একজন মানুষ যাচাই ও অনুমোদন করে' },
          { en: 'Deleting all backups automatically', bn: 'সব ব্যাকআপ নিজে থেকে মুছে ফেলা' },
          { en: 'Disabling rate limits', bn: 'রেট লিমিট বন্ধ করে দেওয়া' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Human approval prevents costly mistakes from automated AI errors.',
          bn: 'মানুষের অনুমোদন থাকলে স্বয়ংক্রিয় AI-এর বড় ভুল এড়ানো যায়।',
        },
      },
      {
        id: 'auto-q2',
        question: {
          en: 'Why are rate limits and retry caps crucial in automation?',
          bn: 'অটোমেশনে rate limit ও retry সীমা কেন জরুরি?',
        },
        options: [
          { en: 'To prevent infinite loops and quota/billing spikes', bn: 'অসীম লুপ ও হঠাৎ কোটা/বিল বেড়ে যাওয়া ঠেকাতে' },
          { en: 'To slow down your screen', bn: 'স্ক্রিন স্লো করতে' },
          { en: 'To increase errors', bn: 'ভুল বাড়াতে' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Caps keep automated scripts predictable, reliable, and within zero-cost limits.',
          bn: 'সীমা থাকলে স্ক্রিপ্ট নিরাপদ থাকে এবং ফ্রি কোটার বাইরে যায় না।',
        },
      },
    ],
    aiPrompt: {
      en: 'Suggest 3 free, beginner-friendly AI automation ideas for a student or freelancer in Bangladesh.',
      bn: 'একজন শিক্ষার্থী বা ফ্রিল্যান্সারের জন্য ৩টি সম্পূর্ণ ফ্রি ও সহজ AI অটোমেশন আইডিয়া দাও।',
    },
  },
  {
    id: 'robotics',
    title: {
      en: 'Robotics',
      bn: 'Robotics',
    },
    summary: {
      en: 'Learn the Sense → Think → Act loop connecting sensors, AI, and actuators.',
      bn: 'সেন্সর, AI ও মোটর কীভাবে মিলে রোবট পরিচালনা করে তা জানুন।',
    },
    chapters: [
      {
        id: 'rob-1',
        level: 'beginner',
        title: { en: 'Sense → Think → Act', bn: 'অনুভব → চিন্তা → কাজ' },
        explanation: {
          en: 'Every robot repeats three steps: Sense the environment (cameras, ultrasonic, LiDAR), Think (microcontroller or AI software), and Act (motors, grippers, wheels).',
          bn: 'প্রতিটি রোবট তিনটি ধাপে কাজ করে: পরিবেশ অনুভব করা (সেন্সর/ক্যামেরা), সিদ্ধান্ত নেওয়া (কন্ট্রোলার/AI), এবং কাজ করা (মোটর/হাত/চাকা)।',
        },
        example: {
          en: 'A robot vacuum detects a wall, turns left, and keeps sweeping.',
          bn: 'রোবট ভ্যাকুয়াম দেয়াল শনাক্ত করে ঘুরে অন্যদিকে পরিষ্কার করে।',
        },
        practice: {
          en: 'Match a line-following robot\'s parts to Sense, Think, and Act.',
          bn: 'একটি লাইন-ফলোয়ার রোবটের কোন অংশ কোন ধাপে পড়ে তা ভাবুন।',
        },
      },
      {
        id: 'rob-2',
        level: 'intermediate',
        title: { en: 'Microcontrollers vs Edge AI Boards', bn: 'মাইক্রোকন্ট্রোলার বনাম Edge AI বোর্ড' },
        explanation: {
          en: 'Arduino/ESP32 handle real-time sensors and motors cheaply on tiny power. Single-board computers like Raspberry Pi or Jetson run heavier computer vision and AI models.',
          bn: 'Arduino/ESP32 কম খরচে সেন্সর ও মোটর নিয়ন্ত্রণ করে। আর Raspberry Pi বা Jetson-এর মতো বোর্ড ক্যামেরা ভিশন ও ভারী AI মডেল চালাতে পারে।',
        },
        example: {
          en: 'ESP32 controlling home temperature fan; Raspberry Pi recognizing objects.',
          bn: 'তাপমাত্রা বুঝে ফ্যান চালানো (ESP32); ক্যামেরায় বস্তু চেনা (Raspberry Pi)।',
        },
        practice: {
          en: 'Pick which board fits a simple solar-powered soil moisture monitor.',
          bn: 'সোলার চালিত মাটির আর্দ্রতা মাপার যন্ত্রের জন্য কোন বোর্ড ভালো হবে ভাবুন।',
        },
      },
      {
        id: 'rob-3',
        level: 'advanced',
        title: { en: 'Embodied AI & Safety', bn: 'Embodied AI ও নিরাপত্তা' },
        explanation: {
          en: 'Modern robots pair vision-language models with physics simulation before entering the real world. Physical safety limits (emergency stop, force caps) remain mandatory.',
          bn: 'আধুনিক রোবট বাস্তবে আসার আগে সিমুলেশনে প্রশিক্ষণ নেয়। তবে বাস্তব জগতে জরুরি স্টপ বাটন ও শক্তির সীমা থাকা বাধ্যতামূলক।',
        },
        example: {
          en: 'Warehouse robots stopping instantly when a human steps into their lane.',
          bn: 'কোনো মানুষ সামনে এলে ওয়্যারহাউস রোবটের সাথে সাথে থেমে যাওয়া।',
        },
        practice: {
          en: 'Explain why hardware safety switches matter even with smart AI.',
          bn: 'উন্নত AI থাকলেও হার্ডওয়্যার সেফটি সুইচ কেন দরকার তা চিন্তা করুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'rob-q1',
        question: {
          en: 'What is the fundamental operating loop of a robot?',
          bn: 'একটি রোবটের কাজের মূল চক্র কোনটি?',
        },
        options: [
          { en: 'Sense → Think → Act', bn: 'Sense → Think → Act (অনুভব → চিন্তা → কাজ)' },
          { en: 'Print → Scan → Fax', bn: 'প্রিন্ট → স্ক্যান → ফ্যাক্স' },
          { en: 'Sleep → Drain → Shut down', bn: 'ঘুম → চার্জ শেষ → বন্ধ' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Robots sense data, process decisions, and drive physical actuators.',
          bn: 'রোবট সেন্সর দিয়ে তথ্য নেয়, সিদ্ধান্ত নেয় এবং মোটরের মাধ্যমে কাজ করে।',
        },
      },
      {
        id: 'rob-q2',
        question: {
          en: 'Which hardware is ideal for low-cost sensor/motor automation?',
          bn: 'কম খরচে সেন্সর ও মোটর নিয়ন্ত্রণের জন্য কোন বোর্ড উপযুক্ত?',
        },
        options: [
          { en: 'Arduino / ESP32', bn: 'Arduino / ESP32' },
          { en: 'Desktop graphics card alone', bn: 'শুধু ডেস্কটপ গ্রাফিক্স কার্ড' },
          { en: 'External DVD drive', bn: 'DVD ড্রাইভ' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Microcontrollers like Arduino and ESP32 excel at real-time low-power hardware control.',
          bn: 'Arduino ও ESP32 কম বিদ্যুৎ ও খরচে সেন্সর ও মোটর নিয়ন্ত্রণে দারুণ কার্যকর।',
        },
      },
    ],
    aiPrompt: {
      en: 'Outline a beginner ESP32 or Arduino mini project list under a low student budget.',
      bn: 'ছোট বাজেটে শিক্ষার্থীদের জন্য সহজ Arduino/ESP32 প্রজেক্টের একটি তালিকা দাও।',
    },
  },
  {
    id: 'cybersecurity-basics',
    title: {
      en: 'Cybersecurity Basics',
      bn: 'Cybersecurity Basics',
    },
    summary: {
      en: 'Protect accounts, devices, and networks with MFA, strong passwords, and safe habits.',
      bn: 'MFA, শক্তিশালী পাসওয়ার্ড ও নিরাপদ অভ্যাসের মাধ্যমে নিজেকে সুরক্ষিত রাখুন।',
    },
    chapters: [
      {
        id: 'sec-1',
        level: 'beginner',
        title: { en: 'CIA Triad & Password Hygiene', bn: 'CIA Triad ও পাসওয়ার্ড সুরক্ষা' },
        explanation: {
          en: 'Cybersecurity rests on Confidentiality (privacy), Integrity (unaltered data), and Availability (reliable access). Use unique 12+ character passphrases plus a password manager and MFA.',
          bn: 'সাইবার নিরাপত্তার মূল স্তম্ভ ৩টি: গোপনীয়তা, ডেটার অখণ্ডতা ও প্রাপ্যতা। প্রতিটি অ্যাকাউন্টে আলাদা ১২+ অক্ষরের পাসওয়ার্ড ও ২-ফ্যাক্টর (MFA) চালু রাখুন।',
        },
        example: {
          en: 'Never reuse your email password on shopping or forum websites.',
          bn: 'ইমেইলের পাসওয়ার্ড কখনোই অন্য শপিং বা সাধারণ ওয়েবসাইটে ব্যবহার করবেন না।',
        },
        practice: {
          en: 'Test a made-up passphrase in the TAJ AI Cybersecurity tab locally.',
          bn: 'TAJ AI-এর সাইবার সিকিউরিটি ট্যাবে একটি কাল্পনিক পাসওয়ার্ডের শক্তি পরীক্ষা করুন।',
        },
      },
      {
        id: 'sec-2',
        level: 'intermediate',
        title: { en: 'Spotting Phishing & Malware', bn: 'ফিশিং ও ম্যালওয়্যার চেনার উপায়' },
        explanation: {
          en: 'Most breaches start with human tricks: urgent SMS/email links, fake login pages, or cracked apps. Check the real domain name, avoid OTP sharing, and keep OS updates on.',
          bn: 'বেশিরভাগ হ্যাকিং শুরু হয় মানুষের ভুল থেকে—জরুরি ভুয়া লিংক, নকল লগইন পেজ বা ক্র্যাকড অ্যাপ। আসল ডোমেইন দেখুন, OTP কাউকে দেবেন না এবং আপডেট চালু রাখুন।',
        },
        example: {
          en: 'http://bkash.verify.evil.xyz is NOT the real bKash website.',
          bn: 'http://bkash.verify.evil.xyz কখনোই আসল bKash ওয়েবসাইট নয়।',
        },
        practice: {
          en: 'Paste a suspicious example URL into TAJ AI\'s offline URL Analyzer.',
          bn: 'একটি সন্দেহজনক নমুনা লিংক TAJ AI-এর অফলাইন URL বিশ্লেষকে পরীক্ষা করে দেখুন।',
        },
      },
      {
        id: 'sec-3',
        level: 'advanced',
        title: { en: 'Backups & Zero-Trust Habits', bn: 'ব্যাকআপ ও Zero-Trust অভ্যাস' },
        explanation: {
          en: 'Follow the 3-2-1 backup rule for vital files (3 copies, 2 media types, 1 offsite). Apply least privilege: grant apps only the permissions they truly need (e.g., no contacts access for a flashlight).',
          bn: 'জরুরি ফাইলে 3-2-1 ব্যাকআপ নিয়ম মানুন। আর অ্যাপগুলোকে কেবল প্রয়োজনীয় অনুমতিই দিন—যেমন টর্চলাইট অ্যাপকে কন্টাক্টের অনুমতি দেবেন না।',
        },
        example: {
          en: 'Review Android Settings → Privacy → Permission manager monthly.',
          bn: 'মাসে একবার Android-এর Permission Manager দেখে অপ্রয়োজনীয় অনুমতি বন্ধ করুন।',
        },
        practice: {
          en: 'Revoke one unnecessary permission on your phone today.',
          bn: 'আজই আপনার ফোনের একটি অপ্রয়োজনীয় অ্যাপের পারমিশন পরীক্ষা করে বন্ধ করুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'sec-q1',
        question: {
          en: 'What is the strongest defense against stolen passwords?',
          bn: 'পাসওয়ার্ড চুরি হলেও অ্যাকাউন্ট রক্ষার সবচেয়ে কার্যকর উপায় কী?',
        },
        options: [
          { en: 'Multi-Factor Authentication (MFA / 2FA)', bn: 'Multi-Factor Authentication (MFA / 2FA)' },
          { en: 'Using "123456" on all sites', bn: 'সব সাইটে "123456" ব্যবহার করা' },
          { en: 'Sharing your OTP in chat', bn: 'চ্যাটে OTP শেয়ার করা' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'MFA requires a second factor (app/key/code) even if a password leaks.',
          bn: 'পাসওয়ার্ড ফাঁস হলেও MFA দ্বিতীয় যাচাই ছাড়া লগইন আটকে দেয়।',
        },
      },
      {
        id: 'sec-q2',
        question: {
          en: 'What do the letters CIA stand for in cybersecurity?',
          bn: 'সাইবার নিরাপত্তায় CIA বলতে কী বোঝায়?',
        },
        options: [
          { en: 'Confidentiality, Integrity, Availability', bn: 'Confidentiality, Integrity, Availability' },
          { en: 'Copy, Install, Activate', bn: 'কপি, ইনস্টল, অ্যাক্টিভেট' },
          { en: 'Cache, Internet, App', bn: 'ক্যাশ, ইন্টারনেট, অ্যাপ' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Security aims to protect secrecy, prevent tampering, and maintain uptime.',
          bn: 'তথ্যের গোপনীয়তা, সঠিকতা ও সহজলভ্যতা রক্ষা করাই নিরাপত্তার মূল লক্ষ্য।',
        },
      },
    ],
    aiPrompt: {
      en: 'Give me a simple monthly Android & Windows security checklist in Bengali.',
      bn: 'Android ও Windows নিরাপদ রাখার জন্য মাসে একবার করার একটি সহজ বাংলা চেকলিস্ট দাও।',
    },
  },
  {
    id: 'future-technology',
    title: {
      en: 'Future Technology',
      bn: 'Future Technology',
    },
    summary: {
      en: 'Explore edge AI, quantum computing, energy tech, and next-gen human interfaces.',
      bn: 'এজ AI, কোয়ান্টাম কম্পিউটিং ও ভবিষ্যতের প্রযুক্তির ধারণা জানুন।',
    },
    chapters: [
      {
        id: 'fut-1',
        level: 'beginner',
        title: { en: 'Edge AI & Private Computing', bn: 'Edge AI ও ব্যক্তিগত কম্পিউটিং' },
        explanation: {
          en: 'Instead of sending every voice note and photo to giant servers, future phones, glasses, and appliances will run compact AI locally — faster, cheaper, and far more private.',
          bn: 'সব ছবি ও ভয়েস বড় সার্ভারে না পাঠিয়ে ভবিষ্যতের ফোন ও ডিভাইসগুলো নিজেদের চিপেই ছোট AI চালাবে—যা দ্রুত, কম খরচের ও বেশি নিরাপদ।',
        },
        example: {
          en: 'Offline translation, on-device summarization, and TAJ AI Local AI (CPU).',
          bn: 'অফলাইন অনুবাদ, ডিভাইসে সারাংশ এবং TAJ AI-এর Local AI (CPU)।',
        },
        practice: {
          en: 'Imagine one daily offline AI helper that would help even during internet outages.',
          bn: 'ইন্টারনেট না থাকলেও কাজে লাগে এমন একটি অফলাইন AI সুবিধার কথা ভাবুন।',
        },
      },
      {
        id: 'fut-2',
        level: 'intermediate',
        title: { en: 'Quantum Computing Basics', bn: 'কোয়ান্টাম কম্পিউটিংয়ের প্রাথমিক ধারণা' },
        explanation: {
          en: 'Regular bits are 0 or 1. Quantum bits (qubits) leverage superposition and entanglement to speed up specialized problems like chemistry simulation, materials discovery, and cryptography research.',
          bn: 'সাধারণ বিট হয় ০ বা ১। কোয়ান্টাম বিট (qubit) একসাথে বিশেষ গাণিতিক অবস্থায় থেকে রসায়ন, নতুন পদার্থ ও ক্রিপ্টোগ্রাফির জটিল গবেষণায় সাহায্য করে।',
        },
        example: {
          en: 'Quantum-safe encryption standards are already being adopted for the web.',
          bn: 'ভবিষ্যতের নিরাপত্তার জন্য ওয়েব ব্রাউজারগুলোতে কোয়ান্টাম-সেফ এনক্রিপশন যুক্ত হচ্ছে।',
        },
        practice: {
          en: 'Note that quantum computers will complement, not replace, normal phones/laptops.',
          bn: 'মনে রাখবেন, কোয়ান্টাম কম্পিউটার সাধারণ ফোন/ল্যাপটপের বিকল্প নয়—বিশেষ কাজের সহায়ক।',
        },
      },
      {
        id: 'fut-3',
        level: 'advanced',
        title: { en: 'Green Tech, AR & Responsible AI', bn: 'সবুজ প্রযুক্তি, AR ও দায়িত্বশীল AI' },
        explanation: {
          en: 'Efficient batteries, solar micro-grids, lightweight AR glasses, and energy-efficient AI chips aim to scale technology sustainably while keeping ethics, bias audits, and transparency central.',
          bn: 'উন্নত ব্যাটারি, সোলার শক্তি, হালকা AR চশমা ও কম-বিদ্যুৎ খরচের AI চিপ ভবিষ্যতের প্রযুক্তি গড়ে তুলছে—যার সাথে নৈতিকতা ও স্বচ্ছতা অপরিহার্য।',
        },
        example: {
          en: 'Smaller specialized models delivering strong results with far less power.',
          bn: 'কম বিদ্যুৎ ব্যবহার করেও ছোট ও বিশেষায়িত AI মডেল থেকে ভালো ফল পাওয়া।',
        },
        practice: {
          en: 'Pick one emerging technology and ask TAJ AI what skills matter most to learn now.',
          bn: 'যেকোনো একটি নতুন প্রযুক্তি বেছে নিয়ে এখন কোন দক্ষতা শেখা উচিত TAJ AI-কে জিজ্ঞাসা করুন।',
        },
      },
    ],
    quiz: [
      {
        id: 'fut-q1',
        question: {
          en: 'What is the main goal of Edge AI?',
          bn: 'Edge AI-এর প্রধান লক্ষ্য কী?',
        },
        options: [
          { en: 'Running AI directly on local devices for privacy and speed', bn: 'গোপনীয়তা ও দ্রুততার জন্য সরাসরি ডিভাইসেই AI চালানো' },
          { en: 'Requiring fiber internet for every button tap', bn: 'প্রতিটি ক্লিকের জন্য ফাইবার ইন্টারনেট বাধ্যতামূলক করা' },
          { en: 'Removing mobile batteries', bn: 'মোবাইলের ব্যাটারি বাদ দেওয়া' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Edge AI keeps inference close to the user with lower latency, cost, and data exposure.',
          bn: 'Edge AI ডেটা বাইরে না পাঠিয়ে দ্রুত ও কম খরচে ডিভাইসেই কাজ করে।',
        },
      },
      {
        id: 'fut-q2',
        question: {
          en: 'What is the basic unit of information in a quantum computer?',
          bn: 'কোয়ান্টাম কম্পিউটারে তথ্যের মূল একক কী?',
        },
        options: [
          { en: 'Qubit', bn: 'Qubit (কিউবিট)' },
          { en: 'Pixel', bn: 'পিক্সেল' },
          { en: 'SSID', bn: 'SSID' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Quantum computers operate on qubits rather than strictly classical 0/1 bits.',
          bn: 'কোয়ান্টাম কম্পিউটার সাধারণ বিটের বদলে কিউবিট (qubit) ব্যবহার করে।',
        },
      },
    ],
    aiPrompt: {
      en: 'Which 3 tech skills will stay most valuable in the next 5 years alongside AI? Reply simply in Bengali.',
      bn: 'AI-এর যুগে আগামী ৫ বছরে কোন ৩টি টেক দক্ষতা সবচেয়ে বেশি কাজে লাগবে তা সহজ বাংলায় বলো।',
    },
  },
];
