import { CharacterMetadata, ItemCategory, ItemSeed, ItemTag } from './types';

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
  CHARACTER_NOT_FOUND: 'CHARACTER_NOT_FOUND'.toLowerCase(),
  MAX_CHARACTERS_REACHED: 'MAX_CHARACTERS_REACHED'.toLowerCase(),
  PASSWORD_OR_USERNAME_INCORRECT:
    'PASSWORD_OR_USERNAME_INCORRECT'.toLowerCase(),
  INVALID_ID: 'INVALID_USERID'.toLowerCase(),
  TAG_ALREADY_EXISTED: 'TAG_ALREADY_EXISTED'.toLowerCase(),
  INVALID_USERID: 'INVALID_USERID'.toLowerCase(),
  NO_PASSWORD_SET: 'NO_PASSWORD_SET'.toLowerCase(),
  PASSWORD_ALREADY_SET: 'PASSWORD_ALREADY_SET'.toLowerCase(),
  OLD_PASSWORD_REQUIRED: 'OLD_PASSWORD_REQUIRED'.toLowerCase(),
  NEW_PASSWORD_REQUIRED: 'NEW_PASSWORD_REQUIRED'.toLowerCase(),
  NEW_PASSWORD_AND_OLD_PASSWORD_REQUIRED:
    'NEW_PASSWORD_AND_OLD_PASSWORD_REQUIRED'.toLowerCase(),
  PASSWORD_SAME_AS_OLD: 'PASSWORD_SAME_AS_OLD'.toLowerCase(),
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND'.toLowerCase(),
};

export const MAX_CHARACTERS_CAN_CREATE = 6;
export const MAX_CHARACTERS_CAN_PRINT = 10;
export const USER_SPAM_LIMIT_BEFORE_BAN = 3;
export const CALL_QUEUE_EXPIRATION_SECS = 60 * 10; // 10 minutes
export const MAX_SEND_EMAIL_RECORDS_PER_MINUTE = 2;
export const CALL_QUEUE_SAFE_THRESHOLD = 60 * 5;
export const RATE_LIMIT_SAFE_THRESHOLD = 60 * 5;
export const SPAM_BAN_EXPIRAION_SECS = 60 * 5;
export const DEFAULT_MAX_CONCURRENT_CALL = 1;

export const CACHE_TTL_1_MINUTE = 60;
export const CACHE_TTL_10_MINUTES = 10 * CACHE_TTL_1_MINUTE;
export const CACHE_TTL_5_MINUTES = 5 * CACHE_TTL_1_MINUTE;
export const CACHE_TTL_1_HOUR = 6 * CACHE_TTL_10_MINUTES;
export const CACHE_TTL_1_DAY = 24 * CACHE_TTL_1_HOUR;

export enum METADATA_KEY {
  MAX_CONCURRENCY_CALL = 'max_concurrency_call',
  RATE_LIMITING = 'rate_limiting',
  USER_ID_EXTRACTOR = 'user_id_extractor',
}

export enum HEADER_KEY {
  CAPTCHA_TOKEN = 'X-Captcha-Token',
  LOG_ID = 'X-Log-ID',
  SESSION_TOKEN = 'X-Session-Token',
  ACCESS_KEY_ID = 'X-Access-Key-ID',
  ACCESS_KEY_SECRET = 'X-Access-Key-Secret',

  SHOPIFY_ACCESS_TOKEN = 'X-Shopify-Access-Token',
  SHOPIFY_HMAC_SHA256 = 'x-shopify-hmac-sha256',
  SHOPIFY_TOPIC = 'x-shopify-topic',

  AUTHORIZATION = 'Authorization',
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
  SOCIAL_LOGIN: 'SOCIAL_LOGIN'.toLowerCase(),
  SEND_HTTP_REQUEST: 'SEND_HTTP_REQUEST'.toLowerCase(),
  SYNC_ORDER_FROM_SHOPIFY: 'SYNC_ORDER_FROM_SHOPIFY'.toLowerCase(),
  UPSERT_ORDER_FROM_SHOPIFY: 'UPSERT_ORDER_FROM_SHOPIFY'.toLowerCase(),
  DELETE_ORDER_FROM_SHOPIFY: 'DELETE_ORDER_FROM_SHOPIFY'.toLowerCase(),
  FINALIZE_ORDER_PENDING: 'FINALIZE_ORDER_PENDING'.toLowerCase(),
  FETCH_AND_RECONCILE_ORDER: 'FETCH_AND_RECONCILE_ORDER'.toLowerCase(),
  RECONCILE_PENDING_ORDERS: 'RECONCILE_PENDING_ORDERS'.toLowerCase(),
  ADMIN_LOGIN: 'ADMIN_LOGIN'.toLowerCase(),
  EXPORT_EXCEL: 'EXPORT_EXCEL'.toLowerCase(),
};

export enum ENTITY_STATUS {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive',
}

export enum GATEWAYS_ACCOUNT {
  DEFAULT_ACCOUNT = 'defaultaccount',
}

export enum EMAIL_TEMPLATE {
  PODBRICK_VERIFY = 'podbrick-verify',
  PODBRICK_FORGOT = 'podbrick-forgot',
}

export enum URL_PREFIX {
  EMAIL = '/email/send',
  SMS = '/sms/send',
}

export enum EXCEL_TEMPLATE {
  EXAMPLE_ORDER = 'example-order',
}

export enum FILE_EXPORT_TYPE {
  EXCEL = 'excel',
}

export enum EXCEL_WORKSHEET {
  ORDERS = 'orders',
}

export const INJECTION_TOKEN = {
  AUDIT_SERVICE: Symbol.for('AUDIT_SERVICE'),
  HTTP_SERVICE: Symbol.for('HTTP_SERVICE'),
  REDIS_SERVICE: Symbol.for('REDIS_SERVICE'),
  SYNC_TASK_QUEUE: Symbol.for('SYNC_TASK_QUEUE'),
  MAILER_SERVICE: Symbol.for('MAILER_SERVICE'),
  EXCEL_SERVICE: Symbol.for('EXCEL_SERVICE'),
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

  GOOGLE_CLIENT_ID = 'GOOGLE_CLIENT_ID',
  GOOGLE_CLIENT_SECRET = 'GOOGLE_CLIENT_SECRET',
  GOOGLE_CALLBACK_URL = 'GOOGLE_CALLBACK_URL',

  ADMIN_EMAIL_ADDRESS = 'ADMIN_EMAIL_ADDRESS',

  SHOPIFY_URL = 'SHOPIFY_URL',
  SHOPIFY_ADMIN_URL = 'SHOPIFY_ADMIN_URL',
  SHOPIFY_ACCESS_TOKEN = 'SHOPIFY_ACCESS_TOKEN',
  SHOPIFY_API_SECRET_KEY = 'SHOPIFY_API_SECRET_KEY',

  PRINTIFY_URL = 'PRINTIFY_URL',
  PRINTIFY_ACCESS_TOKEN = 'PRINTIFY_ACCESS_TOKEN',

  PRINTIFY_BLUEPRINT_ID = 'PRINTIFY_BLUEPRINT_ID',
  PRINTIFY_PROVIDER_ID = 'PRINTIFY_PROVIDER_ID',
  PRINTIFY_PRODUCT_ID = 'PRINTIFY_PRODUCT_ID',

  PRINTIFY_SHOP_ID = 'PRINTIFY_SHOP_ID',

  OSS_ACCESS_KEY = 'OSS_ACCESS_KEY',
  OSS_SECRET = 'OSS_SECRET',
  OSS_BUCKET_NAME = 'OSS_BUCKET_NAME',
  OSS_REGION = 'OSS_REGION',
  OSS_API_VERSION = 'OSS_API_VERSION',
  OSS_ROLE_ARN = 'OSS_ROLE_ARN',
}

export enum CREATE_ORDER_FAIL_REASON {
  CREATE_SHOPIFY_ORDER_FAILED = 'create_shopify_order_failed',
  CREATE_PRINTIFY_PRODUCT_FAILED = 'create_printify_product_failed',
  PUBLISH_PRODUCT_TO_SHOPIFY_FAILED = 'publish_product_to_shopify_failed',
}

export enum APP_EVENT {
  ORDER_CREATED = 'orders.created',
  ORDER_UPDATED = 'orders.updated',
  ITEM_MODIFIED = 'items.modified',
}

export enum PRODUCT_STATUS {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PUBLISHED = 'published',
  FAILED = 'failed',
}

export const ITEM_CATEGORIES: Record<string, ItemCategory> = {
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

export const ITEM_TAGS: Record<string, ItemTag> = {
  SHORT: {
    name: 'short',
    metadata: {
      i18n: {
        en: 'Short',
        vi: 'Ngắn',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  MID_LENGTH: {
    name: 'mid_length',
    metadata: {
      i18n: {
        en: 'Mid Length',
        vi: 'Độ dài trung bình',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  LONG: {
    name: 'long',
    metadata: {
      i18n: {
        en: 'Long',
        vi: 'Dài',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  PONY_TAIL: {
    name: 'pony_tail',
    metadata: {
      i18n: {
        en: 'Pony Tail',
        vi: 'Tóc đuôi ngựa',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  PLAITS_AND_BRAIDS: {
    name: 'plaits_and_braids',
    metadata: {
      i18n: {
        en: 'Plaits and Braids',
        vi: 'Tết tóc và bím tóc',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  BUNS_AND_UP_DOCS: {
    name: 'buns_and_up_docs',
    metadata: {
      i18n: {
        en: 'Buns and Updos',
        vi: 'Tóc búi và tóc vấn',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  CURLY_AND_WAVY: {
    name: 'curly_and_wavy',
    metadata: {
      i18n: {
        en: 'Curly and Wavy',
        vi: 'Xoăn và gợn sóng',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  POINTY_EARS: {
    name: 'pointy_ears',
    metadata: {
      i18n: {
        en: 'Pointy Ears',
        vi: 'Tai nhọn',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  GREY_AND_WHITE: {
    name: 'grey_and_white',
    metadata: {
      i18n: {
        en: 'Grey and White',
        vi: 'Xám và trắng',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  BLONDE: {
    name: 'blonde',
    metadata: {
      i18n: {
        en: 'Blonde',
        vi: 'Vàng',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  GINGER: {
    name: 'ginger',
    metadata: {
      i18n: {
        en: 'Ginger',
        vi: 'Đỏ cam',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  RED: {
    name: 'red',
    metadata: {
      i18n: {
        en: 'Red',
        vi: 'Đỏ',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  BROWN: {
    name: 'brown',
    metadata: {
      i18n: {
        en: 'Brown',
        vi: 'Nâu',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  BLACK: {
    name: 'black',
    metadata: {
      i18n: {
        en: 'Black',
        vi: 'Đen',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.HATS_AND_HAIR.name,
      ITEM_CATEGORIES.LEGS.name,
    ],
  },
  BRIGHT: {
    name: 'bright',
    metadata: {
      i18n: {
        en: 'Bright',
        vi: 'Sáng',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  HOODIES_AND_JUMPERS: {
    name: 'hoodies_and_jumpers',
    metadata: {
      i18n: {
        en: 'Hoodies and Jumpers',
        vi: 'Áo hoodie và áo len',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  CASUAL_SHIRTS_AND_TOPS: {
    name: 'casual_shirts_and_tops',
    metadata: {
      i18n: {
        en: 'Casual Shirts and Tops',
        vi: 'Áo sơ mi và áo thun thường ngày',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  CASUAL_JACKETS: {
    name: 'casual_jackets',
    metadata: {
      i18n: {
        en: 'Casual Jackets',
        vi: 'Áo khoác thường ngày',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  DRESSY_TOPS: {
    name: 'dressy_tops',
    metadata: {
      i18n: {
        en: 'Dressy Tops',
        vi: 'Áo kiểu',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  CHILDREN: {
    name: 'children',
    metadata: {
      i18n: {
        en: 'Children',
        vi: 'Trẻ em',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name, ITEM_CATEGORIES.BODIES.name],
  },
  SUITS: {
    name: 'suits',
    metadata: {
      i18n: {
        en: 'Suits',
        vi: 'Bộ vest',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  SHIRTS_AND_BLOUSES: {
    name: 'shirts_and_blouses',
    metadata: {
      i18n: {
        en: 'Shirts and Blouses',
        vi: 'Áo sơ mi và áo kiểu',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  FOOTBALL_OR_SOCCER: {
    name: 'football_or_soccer',
    metadata: {
      i18n: {
        en: 'Football or Soccer',
        vi: 'Bóng đá',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  RETRO_FOOTBALL_OR_SOCCER: {
    name: 'retro_football_or_soccer',
    metadata: {
      i18n: {
        en: 'Retro Football or Soccer',
        vi: 'Bóng đá cổ điển',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  AMERICAN_SPORTS: {
    name: 'american_sports',
    metadata: {
      i18n: {
        en: 'American Sports',
        vi: 'Thể thao Mỹ',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  OTHER_SPORTS_AND_HOBBIES: {
    name: 'other_sports_and_hobbies',
    metadata: {
      i18n: {
        en: 'Other Sports and Hobbies',
        vi: 'Thể thao và sở thích khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  MESSAGE: {
    name: 'message',
    metadata: {
      i18n: {
        en: 'Message',
        vi: 'Tin nhắn',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  GRAPHICS: {
    name: 'graphics',
    metadata: {
      i18n: {
        en: 'Graphics',
        vi: 'Đồ họa',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  BIRTHDAY: {
    name: 'birthday',
    metadata: {
      i18n: {
        en: 'Birthday',
        vi: 'Sinh nhật',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  FESTIVE: {
    name: 'festive',
    metadata: {
      i18n: {
        en: 'Festive',
        vi: 'Lễ hội',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  OTHER_OCCASIONS: {
    name: 'other_occasions',
    metadata: {
      i18n: {
        en: 'Other Occasions',
        vi: 'Dịp khác',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  JEANS_AND_CASUAL: {
    name: 'jeans_and_casual',
    metadata: {
      i18n: {
        en: 'Jeans and Casual',
        vi: 'Quần jeans và Casual',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  FORMAL_LEGS: {
    name: 'formal_legs',
    metadata: {
      i18n: {
        en: 'Formal Legs',
        vi: 'Trang phục chân trang trọng',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  SHORTS: {
    name: 'shorts',
    metadata: {
      i18n: {
        en: 'Shorts',
        vi: 'Quần short',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  SKIRTS_AND_KILTS: {
    name: 'skirts_and_kilts',
    metadata: {
      i18n: {
        en: 'Skirts and Kilts',
        vi: 'Váy và Kilt',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  PLAIN: {
    name: 'plain',
    metadata: {
      i18n: {
        en: 'Plain',
        vi: 'Trơn',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  MINI_LEGS: {
    name: 'mini_legs',
    metadata: {
      i18n: {
        en: 'Mini Legs',
        vi: 'Chân ngắn',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  OTHER_LEGS: {
    name: 'other_legs',
    metadata: {
      i18n: {
        en: 'Other Legs',
        vi: 'Chân khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  BLUE: {
    name: 'blue',
    metadata: {
      i18n: {
        en: 'Blue',
        vi: 'Xanh dương',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  GREY: {
    name: 'grey',
    metadata: {
      i18n: {
        en: 'Grey',
        vi: 'Xám',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  WHITE: {
    name: 'white',
    metadata: {
      i18n: {
        en: 'White',
        vi: 'Trắng',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  TAN: {
    name: 'tan',
    metadata: {
      i18n: {
        en: 'Tan',
        vi: 'Màu tan',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  GREEN: {
    name: 'green',
    metadata: {
      i18n: {
        en: 'Green',
        vi: 'Xanh lá',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  PINK: {
    name: 'pink',
    metadata: {
      i18n: {
        en: 'Pink',
        vi: 'Hồng',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  PURPLE: {
    name: 'purple',
    metadata: {
      i18n: {
        en: 'Purple',
        vi: 'Tím',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  ORANGE: {
    name: 'orange',
    metadata: {
      i18n: {
        en: 'Orange',
        vi: 'Cam',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  FULL_LENGTH: {
    name: 'full_length',
    metadata: {
      i18n: {
        en: 'Full Length',
        vi: 'Dài',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  MEDIUM: {
    name: 'medium',
    metadata: {
      i18n: {
        en: 'Medium',
        vi: 'Trung bình',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  MINI: {
    name: 'mini',
    metadata: {
      i18n: {
        en: 'Mini',
        vi: 'Ngắn',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  FOOD: {
    name: 'food',
    metadata: {
      i18n: {
        en: 'Food',
        vi: 'Thức ăn',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  DRINK: {
    name: 'drink',
    metadata: {
      i18n: {
        en: 'Drink',
        vi: 'Đồ uống',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  KITCHEN: {
    name: 'kitchen',
    metadata: {
      i18n: {
        en: 'Kitchen',
        vi: 'Nhà bếp',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  MOTHER_AND_FATHER_DAY: {
    name: 'mother_and_father_day',
    metadata: {
      i18n: {
        en: 'Mother and Father Day',
        vi: 'Ngày của Mẹ và Cha',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  WEDDING: {
    name: 'wedding',
    metadata: {
      i18n: {
        en: 'Wedding',
        vi: 'Đám cưới',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  NEW_BABY: {
    name: 'new_baby',
    metadata: {
      i18n: {
        en: 'New Baby',
        vi: 'Em bé mới',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  HALLOWEEN: {
    name: 'halloween',
    metadata: {
      i18n: {
        en: 'Halloween',
        vi: 'Halloween',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  CATS: {
    name: 'cats',
    metadata: {
      i18n: {
        en: 'Cats',
        vi: 'Mèo',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  DOGS: {
    name: 'dogs',
    metadata: {
      i18n: {
        en: 'Dogs',
        vi: 'Chó',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_ANIMALS: {
    name: 'other_animals',
    metadata: {
      i18n: {
        en: 'Other Animals',
        vi: 'Động vật khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  ANIMAL_ACCESSORIES: {
    name: 'animal_accessories',
    metadata: {
      i18n: {
        en: 'Animal Accessories',
        vi: 'Phụ kiện động vật',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  BAGS: {
    name: 'bags',
    metadata: {
      i18n: {
        en: 'Bags',
        vi: 'Túi',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  TECH: {
    name: 'tech',
    metadata: {
      i18n: {
        en: 'Tech',
        vi: 'Công nghệ',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  MONEY_AND_ID: {
    name: 'money_and_id',
    metadata: {
      i18n: {
        en: 'Money and ID',
        vi: 'Tiền và ID',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  BEAUTY_FASHION_AND_TATTOOS: {
    name: 'beauty_fashion_and_tattoos',
    metadata: {
      i18n: {
        en: 'Beauty Fashion and Tattoos',
        vi: 'Thời trang làm đẹp và hình xăm',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  HEALTH_AND_DISABILITY: {
    name: 'health_and_disability',
    metadata: {
      i18n: {
        en: 'Health and Disability',
        vi: 'Sức khỏe và khuyết tật',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  LONG_BEARDS: {
    name: 'long_beards',
    metadata: {
      i18n: {
        en: 'Long Beards',
        vi: 'Râu dài',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  GARDEN: {
    name: 'garden',
    metadata: {
      i18n: {
        en: 'Garden',
        vi: 'Vườn',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  POSTERS: {
    name: 'posters',
    metadata: {
      i18n: {
        en: 'Posters',
        vi: 'Áp phích',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_HOME: {
    name: 'other_home',
    metadata: {
      i18n: {
        en: 'Other Home',
        vi: 'Nhà khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SCHOOL: {
    name: 'school',
    metadata: {
      i18n: {
        en: 'School',
        vi: 'Trường học',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  TOOLS: {
    name: 'tools',
    metadata: {
      i18n: {
        en: 'Tools',
        vi: 'Công cụ',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  MEDICAL: {
    name: 'medical',
    metadata: {
      i18n: {
        en: 'Medical',
        vi: 'Y tế',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_WORK: {
    name: 'other_work',
    metadata: {
      i18n: {
        en: 'Other Work',
        vi: 'Công việc khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  GAMING_AND_TECH: {
    name: 'gaming_and_tech',
    metadata: {
      i18n: {
        en: 'Gaming and Tech',
        vi: 'Chơi game và công nghệ',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SPORTS: {
    name: 'sports',
    metadata: {
      i18n: {
        en: 'Sports',
        vi: 'Thể thao',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  TOYS_GAMES_AND_BLOCKS: {
    name: 'toys_games_and_blocks',
    metadata: {
      i18n: {
        en: 'Toys Games and Blocks',
        vi: 'Đồ chơi trò chơi và khối',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  MUSIC: {
    name: 'music',
    metadata: {
      i18n: {
        en: 'Music',
        vi: 'Âm nhạc',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_HOBBIES: {
    name: 'other_hobbies',
    metadata: {
      i18n: {
        en: 'Other Hobbies',
        vi: 'Sở thích khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SCIFI: {
    name: 'scifi',
    metadata: {
      i18n: {
        en: 'SciFi',
        vi: 'Khoa học viễn tưởng',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  FANTASY: {
    name: 'fantasy',
    metadata: {
      i18n: {
        en: 'Fantasy',
        vi: 'Fantasy',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  MAGIC: {
    name: 'magic',
    metadata: {
      i18n: {
        en: 'Magic',
        vi: 'Ma thuật',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  RETRO_MUSIC_AND_TECH: {
    name: 'retro_music_and_tech',
    metadata: {
      i18n: {
        en: 'Retro Music and Tech',
        vi: 'Nhạc và công nghệ retro',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_RETRO: {
    name: 'other_retro',
    metadata: {
      i18n: {
        en: 'Other Retro',
        vi: 'Retro khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  ANCIENT: {
    name: 'ancient',
    metadata: {
      i18n: {
        en: 'Ancient',
        vi: 'Cổ đại',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SWORDS_AND_KNIVES: {
    name: 'swords_and_knives',
    metadata: {
      i18n: {
        en: 'Swords and Knives',
        vi: 'Kiếm và dao',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  GUNS: {
    name: 'guns',
    metadata: {
      i18n: {
        en: 'Guns',
        vi: 'Súng',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  OTHER_WEAPONS: {
    name: 'other_weapons',
    metadata: {
      i18n: {
        en: 'Other Weapons',
        vi: 'Vũ khí khác',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SHIELDS_AND_HELMETS: {
    name: 'shields_and_helmets',
    metadata: {
      i18n: {
        en: 'Shields and Helmets',
        vi: 'Khiên và mũ bảo hiểm',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  STYLE: {
    name: 'style',
    metadata: {
      i18n: {
        en: 'Style',
        vi: 'Phong cách',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.HATS_AND_HAIR.name,
      ITEM_CATEGORIES.LEGS.name,
    ],
  },
  HAIR_COLOUR: {
    name: 'hair_colour',
    metadata: {
      i18n: {
        en: 'Hair Colour',
        vi: 'Màu tóc',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  HATS: {
    name: 'hats',
    metadata: {
      i18n: {
        en: 'Hats',
        vi: 'Mũ',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  STANDARD: {
    name: 'standard',
    metadata: {
      i18n: {
        en: 'Standard',
        vi: 'Tiêu chuẩn',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name],
  },
  GLASSES: {
    name: 'glasses',
    metadata: {
      i18n: {
        en: 'Glasses',
        vi: 'Kính',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name],
  },
  FACIAL_HAIR: {
    name: 'facial_hair',
    metadata: {
      i18n: {
        en: 'Facial Hair',
        vi: 'Râu mặt',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name],
  },
  FEMININE: {
    name: 'feminine',
    metadata: {
      i18n: {
        en: 'Feminine',
        vi: 'Nữ tính',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name],
  },
  NOVELTY: {
    name: 'novelty',
    metadata: {
      i18n: {
        en: 'Novelty',
        vi: 'Mới lạ',
      },
    },
    categoryName: [ITEM_CATEGORIES.HEADS.name],
  },
  CASUAL: {
    name: 'casual',
    metadata: {
      i18n: {
        en: 'Casual',
        vi: 'Thường ngày',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  FORMAL: {
    name: 'formal',
    metadata: {
      i18n: {
        en: 'Formal',
        vi: 'Trang trọng',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  ROMANTIC: {
    name: 'romantic',
    metadata: {
      i18n: {
        en: 'Romantic',
        vi: 'Lãng mạn',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  JOBS: {
    name: 'jobs',
    metadata: {
      i18n: {
        en: 'Jobs',
        vi: 'Công việc',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  SPORTS_AND_HOBBIES: {
    name: 'sports_and_hobbies',
    metadata: {
      i18n: {
        en: 'Sports and Hobbies',
        vi: 'Thể thao và sở thích',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  MESSAGE_AND_GRAPHICS: {
    name: 'message_and_graphics',
    metadata: {
      i18n: {
        en: 'Message and Graphics',
        vi: 'Tin nhắn và đồ họa',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  RETRO_AND_ALT: {
    name: 'retro_and_alt',
    metadata: {
      i18n: {
        en: 'Retro and Alt',
        vi: 'Retro và Alt',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  SCHOOL_AND_UNI: {
    name: 'school_and_uni',
    metadata: {
      i18n: {
        en: 'School and Uni',
        vi: 'Trường học và đại học',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  OCCASIONS: {
    name: 'occasions',
    metadata: {
      i18n: {
        en: 'Occasions',
        vi: 'Dịp',
      },
    },
    categoryName: [
      ITEM_CATEGORIES.BODIES.name,
      ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    ],
  },
  COLOUR: {
    name: 'colour',
    metadata: {
      i18n: {
        en: 'Colour',
        vi: 'Màu sắc',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  SIZE: {
    name: 'size',
    metadata: {
      i18n: {
        en: 'Size',
        vi: 'Kích thước',
      },
    },
    categoryName: [ITEM_CATEGORIES.LEGS.name],
  },
  FOOD_AND_DRINK: {
    name: 'food_and_drink',
    metadata: {
      i18n: {
        en: 'Food and Drink',
        vi: 'Thức ăn và đồ uống',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  BABIES: {
    name: 'babies',
    metadata: {
      i18n: {
        en: 'Babies',
        vi: 'Em bé',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  ANIMALS: {
    name: 'animals',
    metadata: {
      i18n: {
        en: 'Animals',
        vi: 'Động vật',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  DAILY_USE: {
    name: 'daily_use',
    metadata: {
      i18n: {
        en: 'Daily Use',
        vi: 'Sử dụng hàng ngày',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  HOME_AND_GARDEN: {
    name: 'home_and_garden',
    metadata: {
      i18n: {
        en: 'Home and Garden',
        vi: 'Nhà và vườn',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  WORK_AND_SCHOOL: {
    name: 'work_and_school',
    metadata: {
      i18n: {
        en: 'Work and School',
        vi: 'Công việc và trường học',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  HOBBIES_AND_ACTIVITIES: {
    name: 'hobbies_and_activities',
    metadata: {
      i18n: {
        en: 'Hobbies and Activities',
        vi: 'Sở thích và hoạt động',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  SCIFI_AND_FANTASY: {
    name: 'scifi_and_fantasy',
    metadata: {
      i18n: {
        en: 'SciFi and Fantasy',
        vi: 'Khoa học viễn tưởng và Fantasy',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  RETRO_AND_ANCIENT: {
    name: 'retro_and_ancient',
    metadata: {
      i18n: {
        en: 'Retro and Ancient',
        vi: 'Retro và cổ đại',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  WEAPONS: {
    name: 'weapons',
    metadata: {
      i18n: {
        en: 'Weapons',
        vi: 'Vũ khí',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
  FLAGS_AND_CAPES: {
    name: 'flags_and_capes',
    metadata: {
      i18n: {
        en: 'Flags and Capes',
        vi: 'Cờ và áo choàng',
      },
    },
    categoryName: [ITEM_CATEGORIES.EXTRA_ACCESSORIES.name],
  },
};

export const DEFAULT_ITEMS: ItemSeed[] = [
  {
    name: 'Black Hat',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/362426_0_thumbnail.png',
      display: '/hats-and-hair/362426_0.png',
    },
    tagName: [ITEM_TAGS.HATS.name],
    metadata: {
      i18n: {
        en: 'Black Hat',
        vi: 'Nón đen',
      },
    },
  },
  {
    name: 'Red Hat',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/383321_0_thumbnail.png',
      display: '/hats-and-hair/383321_0.png',
    },
    tagName: [ITEM_TAGS.HATS.name],
    metadata: {
      i18n: {
        en: 'Red Hat',
        vi: 'Nón đỏ',
      },
    },
  },
  {
    name: 'Grey Shirt',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/4275461_0_thumbnail.png',
      display: '/torsos/4275461_0.png',
    },
    tagName: [ITEM_TAGS.CHILDREN.name, ITEM_TAGS.CASUAL.name],
    metadata: {
      i18n: {
        en: 'Grey Shirt',
        vi: 'Áo xám',
      },
    },
  },
  {
    name: 'Navy Jeans',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/9339_0_thumbnail.png',
      display: '/legs/9339_0.png',
    },
    tagName: [ITEM_TAGS.JEANS_AND_CASUAL.name, ITEM_TAGS.STYLE.name],
    metadata: {
      i18n: {
        en: 'Navy Jeans',
        vi: 'Quần jeans xanh đậm',
      },
    },
  },
  {
    name: 'Lego Axe',
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/extras/383526_0_thumbnail.png',
      display: '/extras/383526_0.png',
    },
    tagName: [ITEM_TAGS.WEAPONS.name],
    metadata: {
      i18n: {
        en: 'Lego Axe',
        vi: 'Rìu Lego',
      },
    },
  },
  {
    name: 'Smile Face',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/9336_0_thumbnail.png',
      display: '/heads/9336_0.png',
    },
    tagName: [ITEM_TAGS.STANDARD.name, ITEM_TAGS.CHILDREN.name],
    metadata: {
      i18n: {
        en: 'Smile Face',
        vi: 'Mặt cười',
      },
    },
  },
  {
    name: 'Beard Face',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/4261301_0_thumbnail.png',
      display: '/heads/4261301_0.png',
    },
    tagName: [ITEM_TAGS.STANDARD.name, ITEM_TAGS.CHILDREN.name],
    metadata: {
      i18n: {
        en: 'Beard Face',
        vi: 'Mặt râu',
      },
    },
  },
  {
    name: 'Lego Wrench',
    categoryName: ITEM_CATEGORIES.EXTRA_ACCESSORIES.name,
    image: {
      thumbnail: '/extras/400626_0_thumbnail.png',
      display: '/extras/400626_0.png',
    },
    tagName: [ITEM_TAGS.WORK_AND_SCHOOL.name, ITEM_TAGS.WEAPONS.name],
    metadata: {
      i18n: {
        en: 'Lego Wrench',
        vi: 'Cờ lê Lego',
      },
    },
  },
  {
    name: 'Blue Pants',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/9341_0_thumbnail.png',
      display: '/legs/9341_0.png',
    },
    tagName: [ITEM_TAGS.JEANS_AND_CASUAL.name, ITEM_TAGS.STYLE.name],
    metadata: {
      i18n: {
        en: 'Blue Pants',
        vi: 'Quần xanh',
      },
    },
  },
  {
    name: 'Blue shirt',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/4275815_0_thumbnail.png',
      display: '/torsos/4275815_0.png',
    },
    tagName: [ITEM_TAGS.CASUAL.name, ITEM_TAGS.SPORTS_AND_HOBBIES.name],
    metadata: {
      i18n: {
        en: 'Blue Shirt',
        vi: 'Áo xanh',
      },
    },
  },
];

export const createDefaultMetadata = (): CharacterMetadata => ({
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

export enum SOCIAL_PROVIDER {
  GOOGLE = 'google',
}

export const SOCIAL_CONFIG = {
  [SOCIAL_PROVIDER.GOOGLE]: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
    clientId: ENV_KEY.GOOGLE_CLIENT_ID,
    clientSecret: ENV_KEY.GOOGLE_CLIENT_SECRET,
    redirectUri: ENV_KEY.GOOGLE_CALLBACK_URL,
    scope: ['email', 'profile'],
    responseType: 'code',
    extraParams: { access_type: 'offline' },
  },
};

export enum ORDER_STATUS {
  SUBMITTED = 'submitted',
  SHOPIFY_PROCESSING = 'shopify_processing',
  ORDER_CREATED = 'order_created',
  FAILED = 'failed',
  PROCESSING_LOCKED = 'processing_locked',
}

export enum SHOPIFY_FULFILLMENT_STATUS {
  FULFILLED = 'fulfilled',
  PARTIALLY_FULFILLED = 'partially_fulfilled',
  PENDING_FULFILLMENT = 'pending_fulfillment',
  REQUEST_DECLINED = 'request_declined',
  RESTOCKED = 'restocked',
  SCHEDULED = 'scheduled',
  ON_HOLD = 'on_hold',
  UNFULFILLED = 'unfulfilled',
  OPEN = 'open',
}

export enum SHOPIFY_FINANCIAL_STATUS {
  AUTHORIZED = 'authorized',
  EXPIRED = 'expired',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
  PARTIALLY_REFUNDED = 'partially_refunded',
  PENDING = 'pending',
  REFUNDED = 'refunded',
  VOIDED = 'voided',
}

export enum SHOPIFY_WEBHOOK_TOPIC {
  ORDERS_CREATE = 'orders/create',
  ORDERS_EDITED = 'orders/edited',
  ORDERS_CANCELLED = 'orders/cancelled',
  ORDERS_DELETE = 'orders/delete',
  ORDERS_FULFILLED = 'orders/fulfilled',
  ORDERS_PAID = 'orders/paid',
  ORDERS_RISK_ASSESSMENT_CHANGED = 'orders/risk_assessment_changed',
  ORDERS_UPDATED = 'orders/updated',
}

export enum SHOPIFY_DELIVERY_STATUS {
  ATTEMPTED_DELIVERY = 'attempted_delivery',
  CANCELED = 'canceled',
  CONFIRMED = 'confirmed',
  DELAYED = 'delayed',
  DELIVERED = 'delivered',
  FAILURE = 'failure',
  FULFILLED = 'fulfilled',
  IN_TRANSIT = 'in_transit',
  LABEL_PRINTED = 'label_printed',
  LABEL_PURCHASED = 'label_purchased',
  LABEL_VOIDED = 'label_voided',
  MARKED_AS_FULFILLED = 'marked_as_fulfilled',
  NOT_DELIVERED = 'not_delivered',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  PICKED_UP = 'picked_up',
  READY_FOR_PICKUP = 'ready_for_pickup',
  SUBMITTED = 'submitted',
}

export enum PRINTIFY_IMAGE_SCALE {
  HALF = 0.5,
  NORMAL = 1,
  ONE_AND_HALF = 1.5,
}
