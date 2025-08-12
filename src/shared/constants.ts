import { CharacterMetadata, ItemSeed } from './types';

export const ERR_CODE = {
  NOT_FOUND: 'NOT_FOUND'.toLowerCase(),
  USER_ALREADY_EXISTED: 'USER_ALREADY_EXISTED'.toLowerCase(),
  OLD_PASSWORD_INCORRECT: 'OLD_PASSWORD_INCORRECT'.toLowerCase(),
  EMAIL_ALREADY_EXISTED: 'EMAIL_ALREADY_EXISTED'.toLowerCase(),
  USERNAME_ALREADY_EXISTED: 'USERNAME_ALREADY_EXISTED'.toLowerCase(),
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR'.toLowerCase(),
  ALREADY_EXISTS: 'ALREADY_EXISTS'.toLowerCase(),
  BAD_REQUEST: 'BAD_REQUEST'.toLowerCase(),
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS'.toLowerCase(),
  INVALID_CAPTCHA_TOKEN: 'INVALID_CAPTCHA_TOKEN'.toLowerCase(),
  INVALID_PLAY_DATA: 'INVALID_PLAY_DATA'.toLowerCase(),
  UNAUTHORIZED: 'UNAUTHORIZED'.toLowerCase(),
  USER_NOT_VERIFIED: 'USER_NOT_VERIFIED'.toLowerCase(),
  ACCOUNT_DEACTIVATED: 'ACCOUNT_DEACTIVATED'.toLowerCase(),
  ACCOUNT_SUSPENDED: 'ACCOUNT_SUSPENDED'.toLowerCase(),
  USER_NOT_FOUND: 'USER_NOT_FOUND'.toLowerCase(),
  INVALID_USERNAME_FORMAT: 'INVALID_USERNAME_FORMAT'.toLowerCase(),
  INVALID_EMAIL_FORMAT: 'INVALID_EMAIL_FORMAT'.toLowerCase(),
  INVALID_TOKEN: 'INVALID_TOKEN'.toLowerCase(),
  FORBIDDEN: 'FORBIDDEN'.toLowerCase(),
  UNPROCESSABLE_ENTITY: 'UNPROCESSABLE_ENTITY'.toLowerCase(),
  INVALID_PASSWORD_FORMAT: 'INVALID_PASSWORD_FORMAT'.toLowerCase(),
  USER_ALREADY_VERIFIED: 'USER_ALREADY_VERIFIED'.toLowerCase(),
  BIRTHDATE_INVALID: 'BIRTHDATE_INVALID'.toLowerCase(),
  PASSWORD_OR_USERNAME_INCORRECT:
    'PASSWORD_OR_USERNAME_INCORRECT'.toLowerCase(),
  CHARACTER_NOT_FOUND: 'CHARACTER_NOT_FOUND'.toLowerCase(),
  GOOGLE_INVALID_CREDENTIAL: 'GOOGLE_INVALID_CREDENTIAL'.toLowerCase(),
};

export const MAX_CHARACTERS_CAN_CREATE = 6;
export const MAX_CHARACTERS_CAN_PRINT = 10;
export const USER_SPAM_LIMIT_BEFORE_BAN = 3;
export const CALL_QUEUE_EXPIRATION_SECS = 60 * 10; // 10 minutes
export const MAX_SEND_EMAIL_RECORDS_PER_MINUTE = 2;
export const CALL_QUEUE_SAFE_THRESHOLD = 60 * 5;
export const SPAM_BAN_EXPIRAION_SECS = 60 * 5;
export const DEFAULT_MAX_CONCURRENT_CALL = 1;

export enum METADATA_KEY {
  MAX_CONCURRENCY_CALL = 'max_concurrency_call',
  RATE_LIMITING = 'rate_limiting',
}

export enum HEADER_KEY {
  CAPTCHA_TOKEN = 'X-Captcha-Token',
  LOG_ID = 'X-Log-ID',
  SESSION_TOKEN = 'X-Session-Token',
  ACCESS_KEY_ID = 'X-Access-Key-ID',
  ACCESS_KEY_SECRET = 'X-Access-Key-Secret',
}

export const APP_ACTION = {
  HANDLE_EXCEPTION: 'HANDLE_EXCEPTION'.toLowerCase(),
  API_CALL: 'API_CALL'.toLowerCase(),
  REGISTER: 'REGISTER'.toLowerCase(),
  LOGIN: 'LOGIN'.toLowerCase(),
  UPDATE_USER: 'UPDATE_USER'.toLowerCase(),
  COMM_GATEWAYS_MAIL: 'COMM_GATEWAYS_MAIL'.toLowerCase(),
  COMM_GATEWAYS_SMS: 'COMM_GATEWAYS_SMS'.toLowerCase(),
  USER_FORGOT_PASSWORD: 'USER_FORGOT_PASSWORD'.toLowerCase(),
  CREATE_NEW_CHARACTER: 'CREATE_NEW_CHARACTER'.toLowerCase(),
  UPDATE_CHARACTER: 'UPDATE_CHARACTER'.toLowerCase(),
  DELETE_CHARACTER: 'DELETE_CHARACTER'.toLowerCase(),
  PRINT_CHARACTER: 'PRINT_CHARACTER'.toLowerCase(),
  GET_ALL_CHARACTERS: 'GET_ALL_CHARACTERS'.toLowerCase(),
  GOOGLE_LOGIN: 'GOOGLE_LOGIN'.toLowerCase(),
};

export enum SOCIAL_TYPE {
  GOOGLE = 'google',
}

export enum ENTITY_STATUS {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive',
}

export enum GATEWAYS_ACCOUNT {
  DEFAULT_ACCOUNT = 'defaultaccount',
}

export enum EMAIL_TEMPLATE {
  EXAMPLE_VERIFY = 'example-verify',
  EXAMPLE_FORGOT = 'example-forgot',
}

export enum URL_PREFIX {
  EMAIL = '/email/send',
  SMS = '/sms/send',
}

export const INJECTION_TOKEN = {
  AUDIT_SERVICE: Symbol.for('AUDIT_SERVICE'),
  HTTP_SERVICE: Symbol.for('HTTP_SERVICE'),
  REDIS_SERVICE: Symbol.for('REDIS_SERVICE'),
  SYNC_TASK_QUEUE: Symbol.for('SYNC_TASK_QUEUE'),
  MAILER_SERVICE: Symbol.for('MAILER_SERVICE'),
};

export enum ENV_KEY {
  NODE_ENV = 'NODE_ENV',

  AUDIT_WEBHOOK_URL = 'AUDIT_WEBHOOK_URL',

  MONGO_URI = 'MONGO_URI',

  REDIS_HOST = 'REDIS_HOST',
  REDIS_PORT = 'REDIS_PORT',
  REDIS_PASSWORD = 'REDIS_PASSWORD',
  SERVICE_NAME = 'SERVICE_NAME',

  SMTP_MAIL_FROM = 'SMTP_MAIL_FROM',
  SMTP_HOST = 'SMTP_HOST',
  SMTP_PORT = 'SMTP_PORT',
  SMTP_SECURE = 'SMTP_SECURE',
  SMTP_USERNAME = 'SMTP_USERNAME',
  SMTP_PASSWORD = 'SMTP_PASSWORD',

  JWT_SECRET = 'JWT_SECRET',
  JWT_EXPIRATION = 'JWT_EXPIRATION',

  APP_PUBLIC_URL = 'APP_PUBLIC_URL',

  COMM_GATEWAY_URL = 'COMM_GATEWAY_URL',
  COMM_GATEWAY_SECRET = 'COMM_GATEWAY_SECRET',
}

export enum ITEM_TYPES {
  ITEM = 'item',
  TAG = 'tag',
  CATEGORY = 'category',
}

export const ITEM_TAGS = {
  SHORT: {
    name: 'short',
    metadata: {
      i18n: {
        en: 'Short',
        vi: 'Ngắn',
      },
    },
  },
  MID_LENGTH: {
    name: 'mid_length',
    metadata: {
      i18n: {
        en: 'Mid Length',
        vi: 'Độ dài trung bình',
      },
    },
  },
  LONG: {
    name: 'long',
    metadata: {
      i18n: {
        en: 'Long',
        vi: 'Dài',
      },
    },
  },
  PONY_TAIL: {
    name: 'pony_tail',
    metadata: {
      i18n: {
        en: 'Pony Tail',
        vi: 'Tóc đuôi ngựa',
      },
    },
  },
  PLAITS_AND_BRAIDS: {
    name: 'plaits_and_braids',
    metadata: {
      i18n: {
        en: 'Plaits and Braids',
        vi: 'Tết tóc và bím tóc',
      },
    },
  },
  BUNS_AND_UP_DOCS: {
    name: 'buns_and_up_docs',
    metadata: {
      i18n: {
        en: 'Buns and Updos',
        vi: 'Tóc búi và tóc vấn',
      },
    },
  },
  CURLY_AND_WAVY: {
    name: 'curly_and_wavy',
    metadata: {
      i18n: {
        en: 'Curly and Wavy',
        vi: 'Xoăn và gợn sóng',
      },
    },
  },
  POINTY_EARS: {
    name: 'pointy_ears',
    metadata: {
      i18n: {
        en: 'Pointy Ears',
        vi: 'Tai nhọn',
      },
    },
  },
  GREY_AND_WHITE: {
    name: 'grey_and_white',
    metadata: {
      i18n: {
        en: 'Grey and White',
        vi: 'Xám và trắng',
      },
    },
  },
  BLONDE: {
    name: 'blonde',
    metadata: {
      i18n: {
        en: 'Blonde',
        vi: 'Vàng',
      },
    },
  },
  GINGER: {
    name: 'ginger',
    metadata: {
      i18n: {
        en: 'Ginger',
        vi: 'Đỏ cam',
      },
    },
  },
  RED: {
    name: 'red',
    metadata: {
      i18n: {
        en: 'Red',
        vi: 'Đỏ',
      },
    },
  },
  BROWN: {
    name: 'brown',
    metadata: {
      i18n: {
        en: 'Brown',
        vi: 'Nâu',
      },
    },
  },
  BLACK: {
    name: 'black',
    metadata: {
      i18n: {
        en: 'Black',
        vi: 'Đen',
      },
    },
  },
  BRIGHT: {
    name: 'bright',
    metadata: {
      i18n: {
        en: 'Bright',
        vi: 'Sáng',
      },
    },
  },
  HOODIES_AND_JUMPERS: {
    name: 'hoodies_and_jumpers',
    metadata: {
      i18n: {
        en: 'Hoodies and Jumpers',
        vi: 'Áo hoodie và áo len',
      },
    },
  },
  CASUAL_SHIRTS_AND_TOPS: {
    name: 'casual_shirts_and_tops',
    metadata: {
      i18n: {
        en: 'Casual Shirts and Tops',
        vi: 'Áo sơ mi và áo thun thường ngày',
      },
    },
  },
  CASUAL_JACKETS: {
    name: 'casual_jackets',
    metadata: {
      i18n: {
        en: 'Casual Jackets',
        vi: 'Áo khoác thường ngày',
      },
    },
  },
  DRESSY_TOPS: {
    name: 'dressy_tops',
    metadata: {
      i18n: {
        en: 'Dressy Tops',
        vi: 'Áo kiểu',
      },
    },
  },
  CHILDREN: {
    name: 'children',
    metadata: {
      i18n: {
        en: 'Children',
        vi: 'Trẻ em',
      },
    },
  },
  SUITS: {
    name: 'suits',
    metadata: {
      i18n: {
        en: 'Suits',
        vi: 'Bộ vest',
      },
    },
  },
  SHIRTS_AND_BLOUSES: {
    name: 'shirts_and_blouses',
    metadata: {
      i18n: {
        en: 'Shirts and Blouses',
        vi: 'Áo sơ mi và áo kiểu',
      },
    },
  },
  FOOTBALL_OR_SOCCER: {
    name: 'football_or_soccer',
    metadata: {
      i18n: {
        en: 'Football or Soccer',
        vi: 'Bóng đá',
      },
    },
  },
  RETRO_FOOTBALL_OR_SOCCER: {
    name: 'retro_football_or_soccer',
    metadata: {
      i18n: {
        en: 'Retro Football or Soccer',
        vi: 'Bóng đá cổ điển',
      },
    },
  },
  AMERICAN_SPORTS: {
    name: 'american_sports',
    metadata: {
      i18n: {
        en: 'American Sports',
        vi: 'Thể thao Mỹ',
      },
    },
  },
  OTHER_SPORTS_AND_HOBBIES: {
    name: 'other_sports_and_hobbies',
    metadata: {
      i18n: {
        en: 'Other Sports and Hobbies',
        vi: 'Thể thao và sở thích khác',
      },
    },
  },

  MESSAGE: {
    name: 'message',
    metadata: {
      i18n: {
        en: 'Message',
        vi: 'Tin nhắn',
      },
    },
  },
  GRAPHICS: {
    name: 'graphics',
    metadata: {
      i18n: {
        en: 'Graphics',
        vi: 'Đồ họa',
      },
    },
  },
  BIRTHDAY: {
    name: 'birthday',
    metadata: {
      i18n: {
        en: 'Birthday',
        vi: 'Sinh nhật',
      },
    },
  },
  FESTIVE: {
    name: 'festive',
    metadata: {
      i18n: {
        en: 'Festive',
        vi: 'Lễ hội',
      },
    },
  },
  OTHER_OCCASIONS: {
    name: 'other_occasions',
    metadata: {
      i18n: {
        en: 'Other Occasions',
        vi: 'Dịp khác',
      },
    },
  },
  JEANS_AND_CASUAL: {
    name: 'jeans_and_casual',
    metadata: {
      i18n: {
        en: 'Jeans and Casual',
        vi: 'Quần jeans và Casual',
      },
    },
  },
  FORMAL_LEGS: {
    name: 'formal_legs',
    metadata: {
      i18n: {
        en: 'Formal Legs',
        vi: 'Trang phục chân trang trọng',
      },
    },
  },
  SHORTS: {
    name: 'shorts',
    metadata: {
      i18n: {
        en: 'Shorts',
        vi: 'Quần short',
      },
    },
  },
  SKIRTS_AND_KILTS: {
    name: 'skirts_and_kilts',
    metadata: {
      i18n: {
        en: 'Skirts and Kilts',
        vi: 'Váy và Kilt',
      },
    },
  },
  PLAIN: {
    name: 'plain',
    metadata: {
      i18n: {
        en: 'Plain',
        vi: 'Trơn',
      },
    },
  },
  MINI_LEGS: {
    name: 'mini_legs',
    metadata: {
      i18n: {
        en: 'Mini Legs',
        vi: 'Chân ngắn',
      },
    },
  },
  OTHER_LEGS: {
    name: 'other_legs',
    metadata: {
      i18n: {
        en: 'Other Legs',
        vi: 'Chân khác',
      },
    },
  },
  BLUE: {
    name: 'blue',
    metadata: {
      i18n: {
        en: 'Blue',
        vi: 'Xanh dương',
      },
    },
  },
  GREY: {
    name: 'grey',
    metadata: {
      i18n: {
        en: 'Grey',
        vi: 'Xám',
      },
    },
  },
  WHITE: {
    name: 'white',
    metadata: {
      i18n: {
        en: 'White',
        vi: 'Trắng',
      },
    },
  },
  TAN: {
    name: 'tan',
    metadata: {
      i18n: {
        en: 'Tan',
        vi: 'Màu tan',
      },
    },
  },
  GREEN: {
    name: 'green',
    metadata: {
      i18n: {
        en: 'Green',
        vi: 'Xanh lá',
      },
    },
  },
  PINK: {
    name: 'pink',
    metadata: {
      i18n: {
        en: 'Pink',
        vi: 'Hồng',
      },
    },
  },
  PURPLE: {
    name: 'purple',
    metadata: {
      i18n: {
        en: 'Purple',
        vi: 'Tím',
      },
    },
  },
  ORANGE: {
    name: 'orange',
    metadata: {
      i18n: {
        en: 'Orange',
        vi: 'Cam',
      },
    },
  },
  FULL_LENGTH: {
    name: 'full_length',
    metadata: {
      i18n: {
        en: 'Full Length',
        vi: 'Dài',
      },
    },
  },
  MEDIUM: {
    name: 'medium',
    metadata: {
      i18n: {
        en: 'Medium',
        vi: 'Trung bình',
      },
    },
  },
  MINI: {
    name: 'mini',
    metadata: {
      i18n: {
        en: 'Mini',
        vi: 'Ngắn',
      },
    },
  },
  FOOD: {
    name: 'food',
    metadata: {
      i18n: {
        en: 'Food',
        vi: 'Thức ăn',
      },
    },
  },
  DRINK: {
    name: 'drink',
    metadata: {
      i18n: {
        en: 'Drink',
        vi: 'Đồ uống',
      },
    },
  },
  KITCHEN: {
    name: 'kitchen',
    metadata: {
      i18n: {
        en: 'Kitchen',
        vi: 'Nhà bếp',
      },
    },
  },
  MOTHER_AND_FATHER_DAY: {
    name: 'mother_and_father_day',
    metadata: {
      i18n: {
        en: 'Mother and Father Day',
        vi: 'Ngày của Mẹ và Cha',
      },
    },
  },
  WEDDING: {
    name: 'wedding',
    metadata: {
      i18n: {
        en: 'Wedding',
        vi: 'Đám cưới',
      },
    },
  },
  NEW_BABY: {
    name: 'new_baby',
    metadata: {
      i18n: {
        en: 'New Baby',
        vi: 'Em bé mới',
      },
    },
  },
  HALLOWEEN: {
    name: 'halloween',
    metadata: {
      i18n: {
        en: 'Halloween',
        vi: 'Halloween',
      },
    },
  },
  CATS: {
    name: 'cats',
    metadata: {
      i18n: {
        en: 'Cats',
        vi: 'Mèo',
      },
    },
  },
  DOGS: {
    name: 'dogs',
    metadata: {
      i18n: {
        en: 'Dogs',
        vi: 'Chó',
      },
    },
  },
  OTHER_ANIMALS: {
    name: 'other_animals',
    metadata: {
      i18n: {
        en: 'Other Animals',
        vi: 'Động vật khác',
      },
    },
  },
  ANIMAL_ACCESSORIES: {
    name: 'animal_accessories',
    metadata: {
      i18n: {
        en: 'Animal Accessories',
        vi: 'Phụ kiện động vật',
      },
    },
  },
  BAGS: {
    name: 'bags',
    metadata: {
      i18n: {
        en: 'Bags',
        vi: 'Túi',
      },
    },
  },
  TECH: {
    name: 'tech',
    metadata: {
      i18n: {
        en: 'Tech',
        vi: 'Công nghệ',
      },
    },
  },
  MONEY_AND_ID: {
    name: 'money_and_id',
    metadata: {
      i18n: {
        en: 'Money and ID',
        vi: 'Tiền và ID',
      },
    },
  },
  BEAUTY_FASHION_AND_TATTOOS: {
    name: 'beauty_fashion_and_tattoos',
    metadata: {
      i18n: {
        en: 'Beauty Fashion and Tattoos',
        vi: 'Thời trang làm đẹp và hình xăm',
      },
    },
  },
  HEALTH_AND_DISABILITY: {
    name: 'health_and_disability',
    metadata: {
      i18n: {
        en: 'Health and Disability',
        vi: 'Sức khỏe và khuyết tật',
      },
    },
  },
  LONG_BEARDS: {
    name: 'long_beards',
    metadata: {
      i18n: {
        en: 'Long Beards',
        vi: 'Râu dài',
      },
    },
  },
  GARDEN: {
    name: 'garden',
    metadata: {
      i18n: {
        en: 'Garden',
        vi: 'Vườn',
      },
    },
  },
  POSTERS: {
    name: 'posters',
    metadata: {
      i18n: {
        en: 'Posters',
        vi: 'Áp phích',
      },
    },
  },
  OTHER_HOME: {
    name: 'other_home',
    metadata: {
      i18n: {
        en: 'Other Home',
        vi: 'Nhà khác',
      },
    },
  },
  SCHOOL: {
    name: 'school',
    metadata: {
      i18n: {
        en: 'School',
        vi: 'Trường học',
      },
    },
  },
  TOOLS: {
    name: 'tools',
    metadata: {
      i18n: {
        en: 'Tools',
        vi: 'Công cụ',
      },
    },
  },
  MEDICAL: {
    name: 'medical',
    metadata: {
      i18n: {
        en: 'Medical',
        vi: 'Y tế',
      },
    },
  },
  OTHER_WORK: {
    name: 'other_work',
    metadata: {
      i18n: {
        en: 'Other Work',
        vi: 'Công việc khác',
      },
    },
  },
  GAMING_AND_TECH: {
    name: 'gaming_and_tech',
    metadata: {
      i18n: {
        en: 'Gaming and Tech',
        vi: 'Chơi game và công nghệ',
      },
    },
  },
  SPORTS: {
    name: 'sports',
    metadata: {
      i18n: {
        en: 'Sports',
        vi: 'Thể thao',
      },
    },
  },
  TOYS_GAMES_AND_BLOCKS: {
    name: 'toys_games_and_blocks',
    metadata: {
      i18n: {
        en: 'Toys Games and Blocks',
        vi: 'Đồ chơi trò chơi và khối',
      },
    },
  },
  MUSIC: {
    name: 'music',
    metadata: {
      i18n: {
        en: 'Music',
        vi: 'Âm nhạc',
      },
    },
  },
  OTHER_HOBBIES: {
    name: 'other_hobbies',
    metadata: {
      i18n: {
        en: 'Other Hobbies',
        vi: 'Sở thích khác',
      },
    },
  },
  SCIFI: {
    name: 'scifi',
    metadata: {
      i18n: {
        en: 'SciFi',
        vi: 'Khoa học viễn tưởng',
      },
    },
  },
  FANTASY: {
    name: 'fantasy',
    metadata: {
      i18n: {
        en: 'Fantasy',
        vi: 'Fantasy',
      },
    },
  },
  MAGIC: {
    name: 'magic',
    metadata: {
      i18n: {
        en: 'Magic',
        vi: 'Ma thuật',
      },
    },
  },
  RETRO_MUSIC_AND_TECH: {
    name: 'retro_music_and_tech',
    metadata: {
      i18n: {
        en: 'Retro Music and Tech',
        vi: 'Nhạc và công nghệ retro',
      },
    },
  },
  OTHER_RETRO: {
    name: 'other_retro',
    metadata: {
      i18n: {
        en: 'Other Retro',
        vi: 'Retro khác',
      },
    },
  },
  ANCIENT: {
    name: 'ancient',
    metadata: {
      i18n: {
        en: 'Ancient',
        vi: 'Cổ đại',
      },
    },
  },
  SWORDS_AND_KNIVES: {
    name: 'swords_and_knives',
    metadata: {
      i18n: {
        en: 'Swords and Knives',
        vi: 'Kiếm và dao',
      },
    },
  },
  GUNS: {
    name: 'guns',
    metadata: {
      i18n: {
        en: 'Guns',
        vi: 'Súng',
      },
    },
  },
  OTHER_WEAPONS: {
    name: 'other_weapons',
    metadata: {
      i18n: {
        en: 'Other Weapons',
        vi: 'Vũ khí khác',
      },
    },
  },
  SHIELDS_AND_HELMETS: {
    name: 'shields_and_helmets',
    metadata: {
      i18n: {
        en: 'Shields and Helmets',
        vi: 'Khiên và mũ bảo hiểm',
      },
    },
  },
  STYLE: {
    name: 'style',
    metadata: {
      i18n: {
        en: 'Style',
        vi: 'Phong cách',
      },
    },
  },
  HAIR_COLOUR: {
    name: 'hair_colour',
    metadata: {
      i18n: {
        en: 'Hair Colour',
        vi: 'Màu tóc',
      },
    },
  },
  HATS: {
    name: 'hats',
    metadata: {
      i18n: {
        en: 'Hats',
        vi: 'Mũ',
      },
    },
  },
  STANDARD: {
    name: 'standard',
    metadata: {
      i18n: {
        en: 'Standard',
        vi: 'Tiêu chuẩn',
      },
    },
  },
  GLASSES: {
    name: 'glasses',
    metadata: {
      i18n: {
        en: 'Glasses',
        vi: 'Kính',
      },
    },
  },
  FACIAL_HAIR: {
    name: 'facial_hair',
    metadata: {
      i18n: {
        en: 'Facial Hair',
        vi: 'Râu mặt',
      },
    },
  },
  FEMININE: {
    name: 'feminine',
    metadata: {
      i18n: {
        en: 'Feminine',
        vi: 'Nữ tính',
      },
    },
  },
  NOVELTY: {
    name: 'novelty',
    metadata: {
      i18n: {
        en: 'Novelty',
        vi: 'Mới lạ',
      },
    },
  },
  CASUAL: {
    name: 'casual',
    metadata: {
      i18n: {
        en: 'Casual',
        vi: 'Thường ngày',
      },
    },
  },
  FORMAL: {
    name: 'formal',
    metadata: {
      i18n: {
        en: 'Formal',
        vi: 'Trang trọng',
      },
    },
  },
  ROMANTIC: {
    name: 'romantic',
    metadata: {
      i18n: {
        en: 'Romantic',
        vi: 'Lãng mạn',
      },
    },
  },
  JOBS: {
    name: 'jobs',
    metadata: {
      i18n: {
        en: 'Jobs',
        vi: 'Công việc',
      },
    },
  },
  SPORTS_AND_HOBBIES: {
    name: 'sports_and_hobbies',
    metadata: {
      i18n: {
        en: 'Sports and Hobbies',
        vi: 'Thể thao và sở thích',
      },
    },
  },
  MESSAGE_AND_GRAPHICS: {
    name: 'message_and_graphics',
    metadata: {
      i18n: {
        en: 'Message and Graphics',
        vi: 'Tin nhắn và đồ họa',
      },
    },
  },
  RETRO_AND_ALT: {
    name: 'retro_and_alt',
    metadata: {
      i18n: {
        en: 'Retro and Alt',
        vi: 'Retro và Alt',
      },
    },
  },
  SCHOOL_AND_UNI: {
    name: 'school_and_uni',
    metadata: {
      i18n: {
        en: 'School and Uni',
        vi: 'Trường học và đại học',
      },
    },
  },
  OCCASIONS: {
    name: 'occasions',
    metadata: {
      i18n: {
        en: 'Occasions',
        vi: 'Dịp',
      },
    },
  },
  COLOUR: {
    name: 'colour',
    metadata: {
      i18n: {
        en: 'Colour',
        vi: 'Màu sắc',
      },
    },
  },
  SIZE: {
    name: 'size',
    metadata: {
      i18n: {
        en: 'Size',
        vi: 'Kích thước',
      },
    },
  },
  FOOD_AND_DRINK: {
    name: 'food_and_drink',
    metadata: {
      i18n: {
        en: 'Food and Drink',
        vi: 'Thức ăn và đồ uống',
      },
    },
  },
  BABIES: {
    name: 'babies',
    metadata: {
      i18n: {
        en: 'Babies',
        vi: 'Em bé',
      },
    },
  },
  ANIMALS: {
    name: 'animals',
    metadata: {
      i18n: {
        en: 'Animals',
        vi: 'Động vật',
      },
    },
  },
  DAILY_USE: {
    name: 'daily_use',
    metadata: {
      i18n: {
        en: 'Daily Use',
        vi: 'Sử dụng hàng ngày',
      },
    },
  },
  HOME_AND_GARDEN: {
    name: 'home_and_garden',
    metadata: {
      i18n: {
        en: 'Home and Garden',
        vi: 'Nhà và vườn',
      },
    },
  },
  WORK_AND_SCHOOL: {
    name: 'work_and_school',
    metadata: {
      i18n: {
        en: 'Work and School',
        vi: 'Công việc và trường học',
      },
    },
  },
  HOBBIES_AND_ACTIVITIES: {
    name: 'hobbies_and_activities',
    metadata: {
      i18n: {
        en: 'Hobbies and Activities',
        vi: 'Sở thích và hoạt động',
      },
    },
  },
  SCIFI_AND_FANTASY: {
    name: 'scifi_and_fantasy',
    metadata: {
      i18n: {
        en: 'SciFi and Fantasy',
        vi: 'Khoa học viễn tưởng và Fantasy',
      },
    },
  },
  RETRO_AND_ANCIENT: {
    name: 'retro_and_ancient',
    metadata: {
      i18n: {
        en: 'Retro and Ancient',
        vi: 'Retro và cổ đại',
      },
    },
  },
  WEAPONS: {
    name: 'weapons',
    metadata: {
      i18n: {
        en: 'Weapons',
        vi: 'Vũ khí',
      },
    },
  },
  FLAGS_AND_CAPES: {
    name: 'flags_and_capes',
    metadata: {
      i18n: {
        en: 'Flags and Capes',
        vi: 'Cờ và áo choàng',
      },
    },
  },
};

export const ITEM_CATEGORIES = {
  HATS_AND_HAIR: {
    name: 'hats_and_hair',
    metadata: {
      i18n: {
        en: 'Hats and Hair',
        vi: 'Mũ và Tóc',
      },
    },
  },
  HEADS: {
    name: 'heads',
    metadata: {
      i18n: {
        en: 'Heads',
        vi: 'Đầu',
      },
    },
  },
  BODIES: {
    name: 'bodies',
    metadata: {
      i18n: {
        en: 'Bodies',
        vi: 'Thân',
      },
    },
  },
  LEGS: {
    name: 'legs',
    metadata: {
      i18n: {
        en: 'Legs',
        vi: 'Chân',
      },
    },
  },
  EXTRA_ACCESSORIES: {
    name: 'extra_accessories',
    metadata: {
      i18n: {
        en: 'Extra Accessories',
        vi: 'Phụ kiện thêm',
      },
    },
  },
};

const imageURL = process.env.IMAGE_URL;

export const DEFAULT_ITEMS: ItemSeed[] = [
  {
    name: 'Dark Brown Tousled',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/362426_0_thumbnail.png',
      display: '/hats-and-hair/362426_0.png',
    },
    tag: [ITEM_TAGS.SHORT.name],
    metadata: {
      i18n: {
        en: 'Dark Brown Tousled',
        vi: 'Tóc nâu sẫm rối',
      },
    },
  },
  {
    name: 'Cheesy Smile',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/383321_0_thumbnail.png',
      display: '/hats-and-hair/383321_0.png',
    },
    tag: [],
    metadata: {
      i18n: {
        en: 'Cheesy Smile',
        vi: 'Nụ cười khoe răng',
      },
    },
  },
  {
    name: 'Hoodie',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/4275461_0_thumbnail.png',
      display: '/torsos/4275461_0.png',
    },
    tag: [ITEM_TAGS.HOODIES_AND_JUMPERS.name, ITEM_TAGS.CASUAL.name],
    metadata: {
      i18n: {
        en: 'Hoodie',
        vi: 'Áo hoodie',
      },
    },
  },
  {
    name: 'Navy Jeans',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/torsos/4275815_0_thumbnail.png',
      display: '/torsos/4275815_0.png',
    },
    tag: [ITEM_TAGS.JEANS_AND_CASUAL.name, ITEM_TAGS.STYLE.name],
    metadata: {
      i18n: {
        en: 'Navy Jeans',
        vi: 'Quần jeans xanh đậm',
      },
    },
  },
  {
    name: 'Lego Croissant',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/extras/383526_0_thumbnail.png',
      display: '/extras/383526_0.png',
    },
    tag: [ITEM_TAGS.FOOD.name],
    metadata: {
      i18n: {
        en: 'Lego Croissant',
        vi: 'Bánh sừng bò Lego',
      },
    },
  },
  {
    name: 'Tumbler Drinking Cup',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/heads/9336_0_thumbnail.png',
      display: '/heads/9336_0.png',
    },
    tag: [ITEM_TAGS.DRINK.name, ITEM_TAGS.FOOD_AND_DRINK.name],
    metadata: {
      i18n: {
        en: 'Tumbler Drinking Cup',
        vi: 'Cốc nước mang đi',
      },
    },
  },
  {
    name: 'Lego Machete',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/heads/4261301_0_thumbnail.png',
      display: '/heads/4261301_0.png',
    },
    tag: [ITEM_TAGS.SWORDS_AND_KNIVES.name, ITEM_TAGS.WEAPONS.name],
    metadata: {
      i18n: {
        en: 'Lego Machete',
        vi: 'Dao rựa Lego',
      },
    },
  },
  {
    name: 'Lego Sci Fi Gun',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/extras/400626_0_thumbnail.png',
      display: '/extras/400626_0.png',
    },
    tag: [ITEM_TAGS.GUNS.name, ITEM_TAGS.WEAPONS.name],
    metadata: {
      i18n: {
        en: 'Lego Sci Fi Gun',
        vi: 'Súng viễn tưởng Lego',
      },
    },
  },
  {
    name: 'Lego Laptop',
    type: ITEM_TYPES.ITEM,
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/extras/389921_0_thumbnail.png',
      display: '/extras/389921_0.png',
    },
    tag: [ITEM_TAGS.SCHOOL.name, ITEM_TAGS.WORK_AND_SCHOOL.name],
    metadata: {
      i18n: {
        en: 'Lego Laptop',
        vi: 'Laptop Lego',
      },
    },
  },
];

export const createDefaultMetadata = (): CharacterMetadata => ({
  skinId: null,
  headId: null,
  legsId: null,
  hatAndHairId: null,
  bodyId: null,
  extraAccessoryId: null,
});

export enum LANGUAGE_CODE {
  EN = 'en',
  VI = 'vi',
}
