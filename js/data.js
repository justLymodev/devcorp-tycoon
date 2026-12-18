// База данных игры DevCorp Tycoon (расширенная хардкор-версия с эпохами, биржей, магазином офиса и стилями)
window.DEVCORP_DATA = {
  COMPANY_LOGOS: [
    { id: 'chip', icon: '⚡', label: 'Молния' },
    { id: 'cube', icon: '💠', label: 'Кристалл' },
    { id: 'orbit', icon: '🪐', label: 'Орбита' },
    { id: 'rocket', icon: '🚀', label: 'Ракета' },
    { id: 'cpu', icon: '🧠', label: 'Нейро' },
    { id: 'hex', icon: '⬡', label: 'Гекса' },
    { id: 'crown', icon: '👑', label: 'Корона' },
    { id: 'flame', icon: '🔥', label: 'Искра' }
  ],

  BRAND_COLORS: [
    '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981',
    '#f59e0b', '#ef4444', '#ec4899', '#64748b'
  ],

  CURATED_PALETTE: [
    { name: 'Титановый серый', hex: '#71717a' },
    { name: 'Космический чёрный', hex: '#1e293b' },
    { name: 'Жемчужный белый', hex: '#e2e8f0' },
    { name: 'Глубокий синий', hex: '#2563eb' },
    { name: 'Изумрудный', hex: '#059669' },
    { name: 'Пурпурный неон', hex: '#7c3aed' },
    { name: 'Розовое золото', hex: '#e11d48' },
    { name: 'Янтарный титан', hex: '#d97706' }
  ],

  DIFFICULTIES: {
    garage: {
      id: 'garage',
      name: 'Инди-гараж (Стандарт)',
      desc: '$42,000 капитала, активные конкуренты, сбалансированный рынок.',
      startMoney: 42000,
      startRP: 10,
      marketMultiplier: 0.92
    },
    angel: {
      id: 'angel',
      name: 'Венчурный старт',
      desc: '$85,000 на старте, но высокие ожидания критиков и быстрые соперники.',
      startMoney: 85000,
      startRP: 16,
      marketMultiplier: 1.0
    },
    hardcore: {
      id: 'hardcore',
      name: 'Корпоративный хардкор',
      desc: 'Всего $24,000, злые критики, дорогие исследования и агрессивные конкуренты.',
      startMoney: 24000,
      startRP: 6,
      marketMultiplier: 0.78
    }
  },

  OFFICE_LEVELS: [
    {
      level: 0,
      name: 'Просторный гараж',
      maxStaff: 6,
      rentPerMonth: 1100,
      upgradeCost: 0,
      desc: 'Просторный гараж на 6 рабочих мест с верстаком и доской идей. Отсюда начинаются легенды.',
      width: 900,
      height: 580,
      floorColor: '#1b2230',
      wallColor: '#252f42',
      accentColor: '#3b82f6'
    },
    {
      level: 1,
      name: 'IT-Коворкинг',
      maxStaff: 10,
      rentPerMonth: 3800,
      upgradeCost: 42000,
      desc: 'Светлый открытый офис на 10 мест с кофе-зоной, переговорной и прототипами.',
      width: 1040,
      height: 640,
      floorColor: '#192334',
      wallColor: '#24344d',
      accentColor: '#06b6d4'
    },
    {
      level: 2,
      name: 'Этаж в Технопарке',
      maxStaff: 16,
      rentPerMonth: 9800,
      upgradeCost: 165000,
      desc: 'Собственный этаж на 16 сотрудников, R&D-зона, переговорная и серверная.',
      width: 1180,
      height: 720,
      floorColor: '#172030',
      wallColor: '#25334a',
      accentColor: '#8b5cf6'
    },
    {
      level: 3,
      name: 'Кампус DevCorp HQ',
      maxStaff: 24,
      rentPerMonth: 26000,
      upgradeCost: 540000,
      desc: 'Футуристичная штаб-квартира на 24 специалиста мирового уровня.',
      width: 1320,
      height: 800,
      floorColor: '#141d2b',
      wallColor: '#1f2e45',
      accentColor: '#10b981'
    },
    {
      level: 4,
      name: 'Мега-кампус Технополис',
      maxStaff: 32,
      rentPerMonth: 58000,
      upgradeCost: 1450000,
      desc: 'Гигантский двухкрылый техно-кампус на 32 рабочих места, лаборатории и серверный центр.',
      width: 1460,
      height: 880,
      floorColor: '#121b2b',
      wallColor: '#1e304b',
      accentColor: '#38bdf8'
    }
  ],

  // Магазин обустройства офиса (визуально появляются на Canvas и дают реальные баффы!)
  OFFICE_SHOP: [
    {
      id: 'espresso_pro',
      name: 'Эспрессо-станция Barista',
      icon: '☕',
      cost: 6500,
      minOfficeLevel: 0,
      desc: 'Сотрудники в 2 раза быстрее восстанавливают энергию на перерывах.',
      buff: { coffeeRecovery: 2.0 }
    },
    {
      id: 'pingpong',
      name: 'Стол для пинг-понга',
      icon: '🏓',
      cost: 12000,
      minOfficeLevel: 0,
      desc: '+18% к настроению команды и замедление усталости.',
      buff: { moodBonus: 0.18 }
    },
    {
      id: 'printer_3d',
      name: 'Промышленный 3D-принтер',
      icon: '🖨️',
      cost: 24000,
      minOfficeLevel: 1,
      desc: 'Быстрое прототипирование корпусов: +25% очков Железа при разработке.',
      buff: { hardwareMult: 1.25 }
    },
    {
      id: 'server_rack',
      name: 'Кластер DevCloud GPU',
      icon: '🖥️',
      cost: 38000,
      minOfficeLevel: 1,
      desc: '+25% очков Кода и ускоренный отлов багов командой.',
      buff: { codeMult: 1.25, bugFixBoost: 0.25 }
    },
    {
      id: 'aquarium',
      name: 'Дизайнерский панорамный аквариум',
      icon: '🐠',
      cost: 48000,
      minOfficeLevel: 2,
      desc: '+20% очков Дизайна и постоянный приток +2% репутации в квартал.',
      buff: { designMult: 1.2 }
    },
    {
      id: 'robodog',
      name: 'Робо-собака талисман DevBot',
      icon: '🐕',
      cost: 75000,
      minOfficeLevel: 2,
      desc: 'Офисный талисман: +0.35 RP каждый день и +25% престижа бренда!',
      buff: { bonusRP: 0.35 }
    },
    {
      id: 'vr_lounge',
      name: 'VR-зона релакса и тестов',
      icon: '🥽',
      cost: 115000,
      minOfficeLevel: 3,
      desc: '+25% к настроению и +15% к очкам Дизайна продуктов.',
      buff: { moodBonus: 0.25, designMult: 1.15 }
    },
    {
      id: 'quantum_lab',
      name: 'Квантовый стенд R&D',
      icon: '⚛️',
      cost: 195000,
      minOfficeLevel: 4,
      desc: 'Уникальный научный комплекс: +0.85 RP/день и +20% к Коду и Железу!',
      buff: { bonusRP: 0.85, codeMult: 1.2, hardwareMult: 1.2 }
    }
  ],

  ROLES: {
    programmer: {
      id: 'programmer',
      name: 'Программист',
      icon: '💻',
      color: '#3b82f6',
      weights: { code: 1.5, hardware: 0.4, design: 0.5, marketing: 0.2, research: 0.6 }
    },
    engineer: {
      id: 'engineer',
      name: 'Инженер железа',
      icon: '🔧',
      color: '#f59e0b',
      weights: { code: 0.5, hardware: 1.5, design: 0.5, marketing: 0.2, research: 0.7 }
    },
    designer: {
      id: 'designer',
      name: 'Дизайнер',
      icon: '🎨',
      color: '#ec4899',
      weights: { code: 0.3, hardware: 0.4, design: 1.6, marketing: 0.6, research: 0.4 }
    },
    marketer: {
      id: 'marketer',
      name: 'Маркетолог',
      icon: '📣',
      color: '#10b981',
      weights: { code: 0.2, hardware: 0.2, design: 0.5, marketing: 1.7, research: 0.4 }
    },
    researcher: {
      id: 'researcher',
      name: 'R&D Учёный',
      icon: '🔬',
      color: '#8b5cf6',
      weights: { code: 0.8, hardware: 0.9, design: 0.4, marketing: 0.2, research: 1.9 }
    }
  },

  FIRST_NAMES: [
    'Алексей', 'Дмитрий', 'Максим', 'Артём', 'Иван', 'Кирилл', 'Егор', 'Никита',
    'Анна', 'Мария', 'Елена', 'Дарья', 'София', 'Виктория', 'Алина', 'Полина',
    'Даниил', 'Роман', 'Тимур', 'Михаил', 'Ярослав', 'Ксения', 'Вероника', 'Олег'
  ],
  LAST_NAMES: [
    'Соколов', 'Волков', 'Морозов', 'Новиков', 'Ковалёв', 'Орлов', 'Кузнецов', 'Смирнов',
    'Попов', 'Лебедев', 'Козлов', 'Зайцев', 'Павлов', 'Семёнов', 'Голубев', 'Виноградов',
    'Богданов', 'Воробьёв', 'Фёдоров', 'Беляев', 'Тарасов', 'Громов', 'Титов', 'Макаров'
  ],

  TRAITS: [
    { id: 'workaholic', name: 'Трудоголик', desc: '+20% к скорости работы, быстрее устаёт', speedMod: 1.2, energyDrain: 1.25 },
    { id: 'perfectionist', name: 'Перфекционист', desc: '+15% к качеству продукта', qualityMod: 1.15 },
    { id: 'coffee_lover', name: 'Кофеман', desc: 'Мгновенно заряжается у кофемашины', coffeeBoost: 1.5 },
    { id: 'genius', name: 'Гений R&D', desc: '+35% к генерации очков исследований', rpMod: 1.35 },
    { id: 'team_player', name: 'Душа команды', desc: 'Поддерживает настроение офиса', moodBoost: 0.08 },
    { id: 'frugal', name: 'Скромный', desc: 'Зарплата ниже на 15%', salaryMod: 0.85 }
  ],

  // Ветка исследований (7 колонок x 4 ряда — усложнённая, с исследованием запчастей и стилей эпох!)
  TECH_TREE: [
    // Колонка 0: 2014 (База)
    {
      id: 'simple_apps',
      name: 'Простые приложения',
      col: 0, row: 0,
      minYear: 2014,
      category: 'software',
      icon: '📱',
      rpCost: 0, moneyCost: 0, days: 1,
      requires: [],
      unlocksProduct: 'app_simple',
      desc: 'Базовые утилиты, мессенджеры и мини-программы. Старт 2014 года.'
    },
    {
      id: 'basic_phone',
      name: 'Кнопочный телефон',
      col: 0, row: 1,
      minYear: 2014,
      category: 'mobile',
      icon: '☎️',
      rpCost: 0, moneyCost: 0, days: 1,
      requires: [],
      unlocksProduct: 'phone_basic',
      desc: 'Надёжные звонилки эпохи 2014. Простой пластик и базовая начинка.'
    },
    {
      id: 'mobile_sensors',
      name: 'Сенсоры, IPS и 8-ядер SoC',
      col: 0, row: 2,
      minYear: 2014,
      category: 'hardware',
      icon: '📡',
      rpCost: 34, moneyCost: 6500, days: 14,
      requires: [],
      desc: 'Открывает емкостные сенсорные экраны IPS, 4G-модемы и 8-ядерные чипы.'
    },
    {
      id: 'assembly_basics',
      name: 'Логистика и сборка',
      col: 0, row: 3,
      minYear: 2014,
      category: 'manufacturing',
      icon: '📦',
      rpCost: 38, moneyCost: 7500, days: 14,
      requires: [],
      desc: 'Подготовка цепей поставок и чертежей собственного сборочного цеха.'
    },

    // Колонка 1: 2014–2015
    {
      id: 'mobile_os',
      name: 'Своя ОС и Экосистема v1',
      col: 1, row: 0,
      minYear: 2014,
      category: 'software',
      icon: '💿',
      rpCost: 52, moneyCost: 11000, days: 18,
      requires: ['simple_apps'],
      bonus: { softwareQuality: 12 },
      desc: 'Фирменная ОС! Запускает вашу экосистему и открывает программный стек ОС.'
    },
    {
      id: 'smartphone_v1',
      name: 'Смартфоны и Алюминий',
      col: 1, row: 1,
      minYear: 2014,
      category: 'mobile',
      icon: '📲',
      rpCost: 70, moneyCost: 16000, days: 20,
      requires: ['basic_phone', 'mobile_sensors'],
      unlocksProduct: 'smartphone',
      desc: 'Открывает смартфоны, алюминиевый корпус, быструю зарядку и 2 камеры.'
    },
    {
      id: 'industrial_design_1',
      name: 'Эстетика 2015: Металл и Глянец',
      col: 1, row: 2,
      minYear: 2015,
      category: 'hardware',
      icon: '🎨',
      rpCost: 60, moneyCost: 13000, days: 16,
      requires: ['mobile_sensors'],
      desc: 'Стили эпохи 2015+: глянцевое стекло, двойные камеры и сканеры отпечатка.'
    },
    {
      id: 'own_workshop',
      name: 'Своя мастерская',
      col: 1, row: 3,
      minYear: 2014,
      category: 'manufacturing',
      icon: '🏭',
      rpCost: 85, moneyCost: 26000, days: 22,
      requires: ['assembly_basics'],
      unlocksFactory: 1,
      desc: 'Собственная сборочная линия: -25% себестоимости и выполнение B2B-заказов.'
    },

    // Колонка 2: 2015–2016
    {
      id: 'pro_apps',
      name: 'Игры, Облако и Неон UI',
      col: 2, row: 0,
      minYear: 2015,
      category: 'software',
      icon: '🎮',
      rpCost: 80, moneyCost: 15000, days: 18,
      requires: ['mobile_os'],
      unlocksProduct: 'app_pro',
      desc: 'Продвинутые игры/сервисы, облачный софт и неоновая тема интерфейса.'
    },
    {
      id: 'tablet_tech',
      name: 'Планшеты',
      col: 2, row: 1,
      minYear: 2015,
      category: 'computing',
      icon: '📟',
      rpCost: 110, moneyCost: 24000, days: 22,
      requires: ['smartphone_v1', 'mobile_os'],
      unlocksProduct: 'tablet',
      desc: 'Большие планшеты для работы и творчества. Укрепляют экосистему.'
    },
    {
      id: 'smartwatch',
      name: 'Умные часы',
      col: 2, row: 2,
      minYear: 2015,
      category: 'mobile',
      icon: '⌚',
      rpCost: 105, moneyCost: 22000, days: 20,
      requires: ['smartphone_v1'],
      unlocksProduct: 'smartwatch',
      desc: 'Миниатюризация плат и носимая электроника на запястье.'
    },
    {
      id: 'auto_factory',
      name: 'Автоматический цех',
      col: 2, row: 3,
      minYear: 2015,
      category: 'manufacturing',
      icon: '⚙️',
      rpCost: 150, moneyCost: 52000, days: 25,
      requires: ['own_workshop'],
      unlocksFactory: 2,
      desc: 'Конвейеры ЧПУ. До 30,000 ед./мес и скидка 40% на производство.'
    },

    // Колонка 3: 2017–2018 (Безрамочная эра!)
    {
      id: 'bezelless_era',
      name: 'Безрамочность 2017: Вырезы и Градиент',
      col: 3, row: 0,
      minYear: 2017,
      category: 'hardware',
      icon: '✨',
      rpCost: 145, moneyCost: 32000, days: 22,
      requires: ['industrial_design_1', 'tablet_tech'],
      desc: 'Эра 2017+: обтекаемый корпус, градиентные спинки, вырез-чёлка и OLED 120Hz!'
    },
    {
      id: 'laptop_v1',
      name: 'Ноутбуки и Ультрабуки',
      col: 3, row: 1,
      minYear: 2016,
      category: 'computing',
      icon: '💻',
      rpCost: 170, moneyCost: 38000, days: 26,
      requires: ['tablet_tech'],
      unlocksProduct: 'laptop',
      desc: 'Портативные ПК высокого класса. Мощный рост престижа и оценки компании.'
    },
    {
      id: 'oled_5g',
      name: '5G, Про-камеры и Кремний-батареи',
      col: 3, row: 2,
      minYear: 2017,
      category: 'hardware',
      icon: '📸',
      rpCost: 165, moneyCost: 36000, days: 24,
      requires: ['industrial_design_1', 'smartphone_v1'],
      desc: 'Открывает UltraSilicon Pro, титан-керамику, 3 Pro-камеры и батареи 120W.'
    },
    {
      id: 'mega_factory',
      name: 'Робо-Мегафабрика',
      col: 3, row: 3,
      minYear: 2017,
      category: 'manufacturing',
      icon: '🦾',
      rpCost: 260, moneyCost: 105000, days: 30,
      requires: ['auto_factory'],
      unlocksFactory: 3,
      desc: 'Роботизированные линии: до 150,000 ед./мес и -55% себестоимости.'
    },

    // Колонка 4: 2018–2019
    {
      id: 'smart_tv',
      name: 'Смарт-ТВ 4K/8K',
      col: 4, row: 0,
      minYear: 2018,
      category: 'home',
      icon: '📺',
      rpCost: 195, moneyCost: 48000, days: 26,
      requires: ['bezelless_era', 'oled_5g'],
      unlocksProduct: 'smart_tv',
      desc: 'Огромные 4K/8K-телевизоры и MicroLED-матрицы для гостиной.'
    },
    {
      id: 'gaming_console',
      name: 'Игровая консоль',
      col: 4, row: 1,
      minYear: 2018,
      category: 'home',
      icon: '🕹️',
      rpCost: 215, moneyCost: 54000, days: 28,
      requires: ['pro_apps', 'laptop_v1'],
      unlocksProduct: 'console',
      desc: 'Консоль нового поколения с эксклюзивами и тысячами новых фанатов.'
    },
    {
      id: 'custom_silicon',
      name: 'Свои чипы DevChip',
      col: 4, row: 2,
      minYear: 2019,
      category: 'hardware',
      icon: '🧠',
      rpCost: 280, moneyCost: 85000, days: 32,
      requires: ['laptop_v1', 'oled_5g'],
      bonus: { customChip: true },
      desc: 'Собственные процессоры DevChip! Максимальная мощность, скидка и +бонус экосистемы.'
    },
    {
      id: 'gigafactory',
      name: 'Гигафабрика чипов',
      col: 4, row: 3,
      minYear: 2020,
      category: 'manufacturing',
      icon: '🏗️',
      rpCost: 420, moneyCost: 185000, days: 36,
      requires: ['mega_factory', 'custom_silicon'],
      unlocksFactory: 4,
      desc: 'Своя литография и мегасборка. До 600,000 ед./мес и скидка -68%!'
    },

    // Колонка 5: 2020+ (Эра будущего и ИИ)
    {
      id: 'future_design_2020',
      name: 'Стиль 2020+: Динамический остров и Неон',
      col: 5, row: 0,
      minYear: 2020,
      category: 'hardware',
      icon: '🛸',
      rpCost: 240, moneyCost: 62000, days: 26,
      requires: ['bezelless_era', 'custom_silicon'],
      desc: 'Футуристичный дизайн: Динамический остров, полоса камер, светящийся логотип и Нейро-ОС!'
    },
    {
      id: 'vr_headset',
      name: 'AR / VR Гарнитура',
      col: 5, row: 1,
      minYear: 2020,
      category: 'computing',
      icon: '🥽',
      rpCost: 290, moneyCost: 75000, days: 30,
      requires: ['gaming_console', 'oled_5g'],
      unlocksProduct: 'vr_headset',
      desc: 'Пространственные компьютеры и шлемы смешанной реальности.'
    },
    {
      id: 'smart_home_hub',
      name: 'Экосистема Умный дом',
      col: 5, row: 2,
      minYear: 2019,
      category: 'home',
      icon: '🏠',
      rpCost: 260, moneyCost: 65000, days: 28,
      requires: ['smart_tv', 'smartwatch'],
      unlocksProduct: 'smart_home',
      desc: 'Умные колонки и хабы, связывающие всю технику в единую сеть.'
    },

    // Колонка 6: 2021+ (Вершина)
    {
      id: 'ai_workstation',
      name: 'ИИ Супер-ПК',
      col: 6, row: 1,
      minYear: 2021,
      category: 'computing',
      icon: '🖥️',
      rpCost: 390, moneyCost: 135000, days: 34,
      requires: ['vr_headset', 'custom_silicon', 'future_design_2020'],
      unlocksProduct: 'workstation',
      desc: 'Моноблоки и нейро-рабочие станции для студий и ИИ-лабораторий.'
    },
    {
      id: 'home_robot',
      name: 'Робот-ассистент',
      col: 6, row: 2,
      minYear: 2022,
      category: 'home',
      icon: '🤖',
      rpCost: 520, moneyCost: 210000, days: 40,
      requires: ['smart_home_hub', 'custom_silicon'],
      unlocksProduct: 'robot',
      desc: 'Вершина индустрии: автономный домашний робот с вашим ИИ!'
    }
  ],

  // Классы поколений (для сиквелов и версий Lite/Pro/Ultra)
  PRODUCT_TIERS: {
    lite: { id: 'lite', name: 'Lite', priceMult: 0.72, costMult: 0.78, demandMult: 1.28, scoreMod: -0.2, desc: 'Доступная версия для массового охвата.' },
    standard: { id: 'standard', name: 'Standard', priceMult: 1.0, costMult: 1.0, demandMult: 1.0, scoreMod: 0.0, desc: 'Сбалансированная основная модель.' },
    pro: { id: 'pro', name: 'Pro', priceMult: 1.32, costMult: 1.2, demandMult: 0.85, scoreMod: 0.35, desc: 'Улучшенная версия для требовательной аудитории.' },
    ultra: { id: 'ultra', name: 'Ultra', priceMult: 1.68, costMult: 1.45, demandMult: 0.65, scoreMod: 0.65, desc: 'Бескомпромиссный флагман бренда!' }
  },

  PRODUCT_TYPES: {
    app_simple: {
      id: 'app_simple', name: 'Простое приложение', icon: '📱', isSoftware: true,
      baseDevWork: 130, basePrice: 4, maxPrice: 25, baseDemand: 16000, lifeWeeks: 14,
      weights: { code: 0.55, design: 0.35, hardware: 0.0, marketing: 0.1 },
      segments: ['Утилита', 'Мессенджер', 'Заметки', 'Фитнес-трекер'],
      desc: 'Цифровой продукт без затрат на физическое производство.'
    },
    app_pro: {
      id: 'app_pro', name: 'Игровой / Облачный софт', icon: '🎮', isSoftware: true,
      baseDevWork: 280, basePrice: 15, maxPrice: 75, baseDemand: 30000, lifeWeeks: 20,
      weights: { code: 0.5, design: 0.35, hardware: 0.0, marketing: 0.15 },
      segments: ['Мобильная игра', 'Видеоредактор', 'ИИ-ассистент', 'Облачный офис'],
      desc: 'Крупный цифровой сервис с высокой ценой и широкой аудиторией.'
    },
    phone_basic: {
      id: 'phone_basic', name: 'Кнопочный телефон', icon: '☎️', isSoftware: false,
      baseDevWork: 150, baseCost: 20, basePrice: 45, maxPrice: 110, baseDemand: 13000, lifeWeeks: 16,
      weights: { code: 0.15, design: 0.25, hardware: 0.5, marketing: 0.1 },
      segments: ['Бюджетник', 'Долгожитель', 'Защищённый'],
      desc: 'Простой телефон для звонков. Низкая цена входа в рынок железа.'
    },
    smartphone: {
      id: 'smartphone', name: 'Смартфон', icon: '📲', isSoftware: false,
      baseDevWork: 300, baseCost: 115, basePrice: 390, maxPrice: 1599, baseDemand: 28000, lifeWeeks: 22,
      weights: { code: 0.25, design: 0.3, hardware: 0.35, marketing: 0.1 },
      segments: ['Народный', 'Камерофон', 'Игровой', 'Флагман'],
      desc: 'Главный хит техно-рынка. Важен баланс камеры, экрана и процессора.'
    },
    smartwatch: {
      id: 'smartwatch', name: 'Умные часы', icon: '⌚', isSoftware: false,
      baseDevWork: 230, baseCost: 58, basePrice: 199, maxPrice: 749, baseDemand: 19000, lifeWeeks: 20,
      weights: { code: 0.25, design: 0.4, hardware: 0.25, marketing: 0.1 },
      segments: ['Спорт', 'Классика', 'Ultra'],
      desc: 'Стильный носимый гаджет, где особенно ценится дизайн и софт.'
    },
    tablet: {
      id: 'tablet', name: 'Планшет', icon: '📟', isSoftware: false,
      baseDevWork: 320, baseCost: 150, basePrice: 449, maxPrice: 1499, baseDemand: 22000, lifeWeeks: 24,
      weights: { code: 0.25, design: 0.3, hardware: 0.35, marketing: 0.1 },
      segments: ['Учебный', 'Мультимедиа', 'Для художников Pro'],
      desc: 'Большой экран и автономность для творчества и развлечений.'
    },
    laptop: {
      id: 'laptop', name: 'Ноутбук', icon: '💻', isSoftware: false,
      baseDevWork: 440, baseCost: 350, basePrice: 899, maxPrice: 3199, baseDemand: 20000, lifeWeeks: 28,
      weights: { code: 0.25, design: 0.25, hardware: 0.4, marketing: 0.1 },
      segments: ['Ультрабук', 'Офисный', 'Игровой монстр', 'Студийный Pro'],
      desc: 'Высокомаржинальная техника. Критики строго оценивают охлаждение и CPU.'
    },
    smart_tv: {
      id: 'smart_tv', name: 'Смарт-ТВ', icon: '📺', isSoftware: false,
      baseDevWork: 400, baseCost: 270, basePrice: 699, maxPrice: 2999, baseDemand: 24000, lifeWeeks: 30,
      weights: { code: 0.2, design: 0.3, hardware: 0.4, marketing: 0.1 },
      segments: ['4K Семейный', 'QLED Кинозал', '8K Безрамочный'],
      desc: 'Массовый домашний экран. Сильно зависит от собственного производства.'
    },
    console: {
      id: 'console', name: 'Игровая консоль', icon: '🕹️', isSoftware: false,
      baseDevWork: 480, baseCost: 230, basePrice: 449, maxPrice: 899, baseDemand: 34000, lifeWeeks: 34,
      weights: { code: 0.35, design: 0.2, hardware: 0.35, marketing: 0.1 },
      segments: ['Портативная', 'Домашняя 4K', 'Pro Издание'],
      desc: 'Огромный спрос и рост армии фанатов бренда!'
    },
    vr_headset: {
      id: 'vr_headset', name: 'AR/VR Гарнитура', icon: '🥽', isSoftware: false,
      baseDevWork: 540, baseCost: 390, basePrice: 999, maxPrice: 3499, baseDemand: 18000, lifeWeeks: 26,
      weights: { code: 0.35, design: 0.25, hardware: 0.3, marketing: 0.1 },
      segments: ['Игровой VR', 'Пространственный компьютер'],
      desc: 'Передовая смешанная реальность. Дорого, но невероятно престижно.'
    },
    smart_home: {
      id: 'smart_home', name: 'Умный дом / Колонка', icon: '🏠', isSoftware: false,
      baseDevWork: 330, baseCost: 68, basePrice: 179, maxPrice: 599, baseDemand: 38000, lifeWeeks: 28,
      weights: { code: 0.4, design: 0.3, hardware: 0.2, marketing: 0.1 },
      segments: ['Умная колонка', 'Климат-хаб', 'Комплект безопасности'],
      desc: 'Массовая бытовая электроника с умным голосовым помощником.'
    },
    workstation: {
      id: 'workstation', name: 'ИИ Рабочая станция', icon: '🖥️', isSoftware: false,
      baseDevWork: 620, baseCost: 780, basePrice: 1999, maxPrice: 5999, baseDemand: 16000, lifeWeeks: 34,
      weights: { code: 0.3, design: 0.2, hardware: 0.4, marketing: 0.1 },
      segments: ['Моноблок Studio', 'Нейросервер', 'Pro Max'],
      desc: 'Элитная компьютерная техника с максимальной прибылью с единицы.'
    },
    robot: {
      id: 'robot', name: 'Робот-ассистент', icon: '🤖', isSoftware: false,
      baseDevWork: 780, baseCost: 920, basePrice: 2499, maxPrice: 7500, baseDemand: 28000, lifeWeeks: 40,
      weights: { code: 0.35, design: 0.2, hardware: 0.35, marketing: 0.1 },
      segments: ['Домашний помощник', 'Бизнес-андроид'],
      desc: 'Ультимативный продукт DevCorp! Меняет мир технологий.'
    }
  },

  // Компоненты (запчасти) — все апгрейды строго через исследования + привязка к эпохам!
  COMPONENTS: {
    cpu: [
      { id: 'cpu_budget', name: 'Базовый чип 2014 (4 ядра)', cost: 14, power: 24, reqTech: null, minYear: 2014 },
      { id: 'cpu_mid', name: 'SnapCore 8-ядер LTE', cost: 40, power: 54, reqTech: 'mobile_sensors', minYear: 2014 },
      { id: 'cpu_pro', name: 'UltraSilicon 5G Pro', cost: 88, power: 82, reqTech: 'oled_5g', minYear: 2017 },
      { id: 'cpu_custom', name: 'DevChip X-Series (Свой чип!)', cost: 54, power: 99, reqTech: 'custom_silicon', minYear: 2019, isCustom: true }
    ],
    display: [
      { id: 'disp_lcd', name: 'Толстый TFT LCD (2014)', cost: 9, power: 20, reqTech: null, minYear: 2014 },
      { id: 'disp_ips', name: 'IPS Retina 60Hz', cost: 28, power: 50, reqTech: 'mobile_sensors', minYear: 2014 },
      { id: 'disp_oled', name: 'Безрамочный AMOLED 120Hz', cost: 66, power: 86, reqTech: 'bezelless_era', minYear: 2017 },
      { id: 'disp_microled', name: 'MicroLED Pro 240Hz HDR', cost: 115, power: 99, reqTech: 'smart_tv', minYear: 2018 }
    ],
    battery: [
      { id: 'bat_std', name: 'Обычная Li-Ion (5W)', cost: 7, power: 26, reqTech: null, minYear: 2014 },
      { id: 'bat_fast', name: 'Быстрая зарядка 45W', cost: 20, power: 62, reqTech: 'smartphone_v1', minYear: 2014 },
      { id: 'bat_silicon', name: 'Кремний-углерод 120W', cost: 42, power: 94, reqTech: 'oled_5g', minYear: 2017 }
    ],
    body: [
      { id: 'body_plastic', name: 'Матовый пластик (2014)', cost: 6, power: 24, reqTech: null, minYear: 2014 },
      { id: 'body_alu', name: 'Авиационный алюминий', cost: 24, power: 64, reqTech: 'smartphone_v1', minYear: 2014 },
      { id: 'body_glass', name: 'Закалённое стекло 3D', cost: 34, power: 78, reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'body_titanium', name: 'Титан + Керамика', cost: 58, power: 96, reqTech: 'oled_5g', minYear: 2017 }
    ],
    software_stack: [
      { id: 'sw_basic', name: 'Простая прошивка', cost: 0, power: 26, reqTech: null, minYear: 2014 },
      { id: 'sw_os', name: 'Фирменная ОС + Экосистема', cost: 0, power: 70, reqTech: 'mobile_os', minYear: 2014, isOwnOS: true },
      { id: 'sw_ai', name: 'Нейро-ОС с ИИ-ядром', cost: 0, power: 98, reqTech: 'future_design_2020', minYear: 2020, isOwnOS: true }
    ],
    camera_optics: [
      { id: 'cam_basic', name: 'Базовый сенсор 8 МП', cost: 8, power: 25, reqTech: null, minYear: 2014 },
      { id: 'cam_dual_ois', name: '16 МП + OIS Стабилизация', cost: 24, power: 58, reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'cam_pro_tele', name: '50 МП Перископ Telephoto', cost: 52, power: 84, reqTech: 'oled_5g', minYear: 2017 },
      { id: 'cam_ultra_1inch', name: '200 МП 1" Дюйм + LiDAR', cost: 86, power: 99, reqTech: 'future_design_2020', minYear: 2020 }
    ],
    app_features: [
      { id: 'feat_offline', name: 'Локальное ядро и кэш', cost: 0, power: 34, reqTech: null, minYear: 2014 },
      { id: 'feat_cloud', name: 'Облачная синхронизация', cost: 0, power: 68, reqTech: 'mobile_os', minYear: 2014 },
      { id: 'feat_realtime', name: 'Реалтайм-движок + 3D', cost: 0, power: 86, reqTech: 'pro_apps', minYear: 2015 },
      { id: 'feat_ai_copilot', name: 'Встроенный ИИ-модуль', cost: 0, power: 99, reqTech: 'future_design_2020', minYear: 2020 }
    ]
  },

  // Стили дизайна, привязанные к исследованиям и годам!
  DESIGN_STYLES: {
    shapes: [
      { id: 'sharp', name: 'Плоские грани', reqTech: null, minYear: 2014 },
      { id: 'rounded', name: 'Плавный', reqTech: 'smartphone_v1', minYear: 2014 },
      { id: 'pill', name: 'Обтекаемый', reqTech: 'bezelless_era', minYear: 2017 },
      { id: 'edge3d', name: '3D-скругление', reqTech: 'bezelless_era', minYear: 2017 }
    ],
    finishes: [
      { id: 'matte', name: 'Матовый', reqTech: null, minYear: 2014 },
      { id: 'metal', name: 'Шлиф. металл', reqTech: 'smartphone_v1', minYear: 2014 },
      { id: 'glossy', name: 'Глянец / Стекло', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'carbon', name: 'Карбон', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'gradient', name: 'Градиент Хамелеон', reqTech: 'bezelless_era', minYear: 2017 },
      { id: 'ceramic', name: 'Керамика', reqTech: 'oled_5g', minYear: 2017 },
      { id: 'transparent', name: 'Прозрачный корпус', reqTech: 'future_design_2020', minYear: 2020 }
    ],
    themes: [
      { id: 'light', name: 'Светлая классика', reqTech: null, minYear: 2014 },
      { id: 'dark', name: 'Тёмная тема', reqTech: 'mobile_os', minYear: 2014 },
      { id: 'amoled', name: 'AMOLED Чёрная', reqTech: 'mobile_os', minYear: 2014 },
      { id: 'pastel', name: 'Пастель', reqTech: null, minYear: 2014 },
      { id: 'neon', name: 'Неон / Кибер', reqTech: 'pro_apps', minYear: 2015 },
      { id: 'glass', name: 'Стекло UI', reqTech: 'bezelless_era', minYear: 2017 }
    ],
    camera: [
      { id: 'single', label: '1 камера', reqTech: null, minYear: 2014 },
      { id: 'dual', label: '2 вертикально', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'dual_diag', label: '2 по диагонали', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'triple', label: '3 Pro-квадрат', reqTech: 'oled_5g', minYear: 2017 },
      { id: 'visor', label: 'Полоса-визор', reqTech: 'future_design_2020', minYear: 2020 },
      { id: 'circle', label: 'Шайба Ultra', reqTech: 'oled_5g', minYear: 2017 },
      { id: 'quad', label: '4 Quad-матрица', reqTech: 'future_design_2020', minYear: 2020 }
    ],
    speaker: [
      { id: 'dot', label: 'Динамик (2014)', reqTech: null, minYear: 2014 },
      { id: 'notch', label: 'Вырез-чёлка', reqTech: 'bezelless_era', minYear: 2017 },
      { id: 'island', label: 'Динамический остров', reqTech: 'future_design_2020', minYear: 2020 }
    ],
    logo: [
      { id: 'minimal', label: 'Штамп', reqTech: null, minYear: 2014 },
      { id: 'badge', label: 'Шильдик', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'glow', label: 'LED-подсветка', reqTech: 'future_design_2020', minYear: 2020 },
      { id: 'engrave', label: 'Гравировка', reqTech: null, minYear: 2014 }
    ],
    frontCutout: [
      { id: 'bezel', name: 'Классик рамка', reqTech: null, minYear: 2014 },
      { id: 'drop', name: 'Капля', reqTech: 'industrial_design_1', minYear: 2015 },
      { id: 'notch', name: 'Чёлка', reqTech: 'bezelless_era', minYear: 2017 },
      { id: 'punch', name: 'Точка в экране', reqTech: 'oled_5g', minYear: 2017 },
      { id: 'island', name: 'Динамик-остров', reqTech: 'future_design_2020', minYear: 2020 },
      { id: 'under_display', name: 'Подэкранная камера', reqTech: 'future_design_2020', minYear: 2020 }
    ],
    wallpapers: [
      { id: 'aurora', name: 'Аврора', reqTech: null, minYear: 2014 },
      { id: 'minimal', name: 'Минимал', reqTech: null, minYear: 2014 },
      { id: 'geo', name: 'Геометрия', reqTech: null, minYear: 2014 },
      { id: 'space', name: 'Космос', reqTech: null, minYear: 2014 },
      { id: 'neon_grid', name: 'Неон-сетка', reqTech: null, minYear: 2014 }
    ],
    frameMaterial: [
      { id: 'match', name: 'В цвет', reqTech: null, minYear: 2014 },
      { id: 'chrome', name: 'Хром', reqTech: null, minYear: 2014 },
      { id: 'dark', name: 'Графит', reqTech: null, minYear: 2014 },
      { id: 'titanium', name: 'Титан', reqTech: 'oled_5g', minYear: 2017 },
      { id: 'gold', name: 'Золото', reqTech: 'industrial_design_1', minYear: 2015 }
    ]
  },

  // Рекомендуемые приоритеты (фокус команды, сумма = 100%) по сегментам в стиле Smartphone Tycoon
  DEV_FOCUS_PRESETS: {
    'Камерофон': { a: 20, b: 30, c: 25, d: 25 },
    'Игровой': { a: 40, b: 25, c: 20, d: 15 },
    'Игровой монстр': { a: 40, b: 25, c: 20, d: 15 },
    'Флагман': { a: 25, b: 25, c: 25, d: 25 },
    'Ultra': { a: 25, b: 25, c: 25, d: 25 },
    'Pro Max': { a: 30, b: 25, c: 25, d: 20 },
    'Народный': { a: 25, b: 20, c: 35, d: 20 },
    'Бюджетник': { a: 20, b: 15, c: 45, d: 20 },
    'Долгожитель': { a: 15, b: 20, c: 50, d: 15 },
    'Для художников Pro': { a: 25, b: 35, c: 15, d: 25 },
    'Мобильная игра': { a: 35, b: 25, c: 20, d: 20 },
    'ИИ-ассистент': { a: 40, b: 20, c: 25, d: 15 },
    default: { a: 25, b: 25, c: 25, d: 25 }
  },

  MARKETING_CAMPAIGNS: [
    { id: 'none', name: 'Сарафанное радио', cost: 0, hype: 1.0, desc: 'Бесплатно. Покупают только текущие фанаты.' },
    { id: 'social', name: 'Таргет в соцсетях', cost: 4500, hype: 1.25, desc: '+25% к начальному спросу.' },
    { id: 'bloggers', name: 'Обзоры техноблогеров', cost: 16000, hype: 1.55, desc: '+55% к охвату и рост фан-базы.' },
    { id: 'keynote', name: 'Живая презентация DevConf!', cost: 48000, hype: 2.0, hasKeynote: true, desc: 'Интерактивный Keynote перед релизом + двойной хайп!' },
    { id: 'global', name: 'Мировая кампания + DevConf', cost: 140000, hype: 2.75, hasKeynote: true, desc: 'Глобальный запуск с живой презентацией!' }
  ],

  KEYNOTE_ACCENTS: [
    { id: 'power', label: '⚡ Мощность и CPU', matchKey: 'cpu' },
    { id: 'display', label: '🌈 Яркий экран / UI', matchKey: 'display' },
    { id: 'battery', label: '🔋 Рекордная автономность', matchKey: 'battery' },
    { id: 'design', label: '🎨 Премиум-дизайн и эргономика', matchKey: 'design' },
    { id: 'price', label: '💎 Честная цена для людей', matchKey: 'price' },
    { id: 'ecosystem', label: '🌐 Сила единой экосистемы', matchKey: 'ecosystem' }
  ],

  FACTORY_LEVELS: [
    {
      level: 0, name: 'Контрактный подрядчик (Нет завода)',
      capacityPerMonth: 0, costMultiplier: 1.45, upkeepPerMonth: 0, buildCost: 0, reqTech: null,
      desc: 'Сторонние заводы берут наценку +45%. Нельзя брать крупные B2B-госзаказы.'
    },
    {
      level: 1, name: 'Малая сборочная мастерская',
      capacityPerMonth: 6000, costMultiplier: 0.75, upkeepPerMonth: 4200, buildCost: 45000, reqTech: 'own_workshop',
      desc: 'Собственное производство! До 6,000 ед./мес, -25% себестоимости и доступ к B2B.'
    },
    {
      level: 2, name: 'Автоматизированный цех',
      capacityPerMonth: 30000, costMultiplier: 0.60, upkeepPerMonth: 14000, buildCost: 145000, reqTech: 'auto_factory',
      desc: 'Конвейерные линии ЧПУ. До 30,000 ед./мес и экономия 40%.'
    },
    {
      level: 3, name: 'Роботизированная мегафабрика',
      capacityPerMonth: 150000, costMultiplier: 0.45, upkeepPerMonth: 40000, buildCost: 420000, reqTech: 'mega_factory',
      desc: 'Роботы собирают гаджеты 24/7. До 150,000 ед./мес и -55% к стоимости!'
    },
    {
      level: 4, name: 'Гигафабрика полного цикла',
      capacityPerMonth: 600000, costMultiplier: 0.32, upkeepPerMonth: 95000, buildCost: 1050000, reqTech: 'gigafactory',
      desc: 'Собственная литография и мегаконвейер. До 600,000 ед./мес, экономия 68%!'
    }
  ],

  COMPETITORS: [
    { id: 'pear', name: 'Pear Inc.', icon: '🍐', color: '#a3e635', valuation: 820000, growth: 1.022, ownedPct: 0, acquired: false, specialty: 'smartphone', techLevel: 2 },
    { id: 'sung', name: 'SunStar Tech', icon: '☀️', color: '#38bdf8', valuation: 690000, growth: 1.020, ownedPct: 0, acquired: false, specialty: 'smart_tv', techLevel: 2 },
    { id: 'macro', name: 'MacroSoft', icon: '🪟', color: '#c084fc', valuation: 580000, growth: 1.018, ownedPct: 0, acquired: false, specialty: 'laptop', techLevel: 2 },
    { id: 'nokla', name: 'Nokla Mobile', icon: '🧱', color: '#60a5fa', valuation: 360000, growth: 1.012, ownedPct: 0, acquired: false, specialty: 'phone_basic', techLevel: 1 },
    { id: 'xiaome', name: 'RedRice', icon: '🌶️', color: '#f87171', valuation: 260000, growth: 1.021, ownedPct: 0, acquired: false, specialty: 'smartphone', techLevel: 1 }
  ],

  B2B_TEMPLATES: [
    { title: 'Госзаказ: телефоны для экстренных служб', typeId: 'phone_basic', qty: 2500, bonusMult: 1.35, weeks: 10 },
    { title: 'Сеть школ заказывает планшеты', typeId: 'tablet', qty: 3000, bonusMult: 1.4, weeks: 12 },
    { title: 'Корпорация закупает ноутбуки для офисов', typeId: 'laptop', qty: 2000, bonusMult: 1.38, weeks: 12 },
    { title: 'Отели заказывают партию Смарт-ТВ', typeId: 'smart_tv', qty: 1800, bonusMult: 1.42, weeks: 12 },
    { title: 'Крупный ритейлер ждёт партию смартфонов', typeId: 'smartphone', qty: 4500, bonusMult: 1.35, weeks: 10 }
  ],

  EVENTS: [
    {
      id: 'chip_shortage',
      title: 'Дефицит полупроводников!',
      desc: 'Цены у контрактных производителей выросли на 28% на 2 месяца. Владельцы своих заводов не пострадали!',
      type: 'warning', durationWeeks: 8, effect: 'contractorPenalty'
    },
    {
      id: 'tech_boom',
      title: 'Бум спроса на гаджеты!',
      desc: 'Покупатели сметают электронику с полок: спрос на все продукты вырос на 30% на 6 недель.',
      type: 'positive', durationWeeks: 6, effect: 'demandBoost'
    },
    {
      id: 'viral_post',
      title: 'Вирусный мем про ваш бренд',
      desc: 'Ваш логотип разлетелся по соцсетям! Приток новых фанатов и очков исследований.',
      type: 'positive', durationWeeks: 0, effect: 'viralFans'
    },
    {
      id: 'grant',
      title: 'Государственный грант на R&D',
      desc: 'Министерство технологий выделило вашей компании субсидию на научные разработки!',
      type: 'positive', durationWeeks: 0, effect: 'grant'
    },
    {
      id: 'coffee_broken',
      title: 'Сломалась кофемашина!',
      desc: 'Сотрудники грустят без эспрессо. Ремонт обошёлся в $1,500.',
      type: 'negative', durationWeeks: 0, effect: 'coffeeBroken'
    },
    {
      id: 'patent_lawsuit',
      title: 'Патентный спор от конкурента',
      desc: 'Конкурент предъявил иск за похожую форму корпуса: судебные издержки -$4,500.',
      type: 'negative', durationWeeks: 0, effect: 'lawsuit'
    }
  ]
};
