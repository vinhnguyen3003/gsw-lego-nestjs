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
  PASSWORD_OR_USERNAME_INCORRECT:
    'PASSWORD_OR_USERNAME_INCORRECT'.toLowerCase(),
  CHARACTER_NOT_FOUND: 'CHARACTER_NOT_FOUND'.toLowerCase(),
  MAX_CHARACTERS_REACHED: 'MAX_CHARACTERS_REACHED'.toLowerCase(),
  INVALID_ID: 'INVALID_USERID'.toLowerCase(),
  TAG_ALREADY_EXISTED: 'TAG_ALREADY_EXISTED'.toLowerCase(),
  INVALID_USERID: 'INVALID_USERID'.toLowerCase(),
  NO_PASSWORD_SET: 'NO_PASSWORD_SET'.toLowerCase(),
  PASSWORD_ALREADY_SET: 'PASSWORD_ALREADY_SET'.toLowerCase(),
  OLD_PASSWORD_REQUIRED: 'OLD_PASSWORD_REQUIRED'.toLowerCase(),
  NEW_PASSWORD_REQUIRED: 'NEW_PASSWORD_REQUIRED'.toLowerCase(),
  NEW_PASSWORD_AND_OLD_PASSWORD_REQUIRED:
    'NEW_PASSWORD_AND_OLD_PASSWORD_REQUIRED'.toLowerCase(),
  CHARACTER_NAME_ALREADY_EXISTED:
    'CHARACTER_NAME_ALREADY_EXISTED'.toLowerCase(),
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
  AUTHORIZATION = 'Authorization',

  SHOPIFY_ACCESS_TOKEN = 'X-Shopify-Access-Token',
  SHOPIFY_HMAC_SHA256 = 'x-shopify-hmac-sha256',
  SHOPIFY_TOPIC = 'x-shopify-topic',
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
};

export const ITEM_TAGS: Record<string, ItemTag> = {
  BOB: {
    name: 'bob',
    metadata: {
      i18n: {
        en: 'Bob',
        vi: 'Bob',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  BUNS: {
    name: 'buns',
    metadata: {
      i18n: {
        en: 'Buns',
        vi: 'Búi',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  PIXIE: {
    name: 'pixie',
    metadata: {
      i18n: {
        en: 'Pixie',
        vi: 'Pixie',
      },
    },
    categoryName: [ITEM_CATEGORIES.HATS_AND_HAIR.name],
  },
  GLAMOROUS: {
    name: 'glamorous',
    metadata: {
      i18n: {
        en: 'Glamorous',
        vi: 'Quyến rũ',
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
  T_SHIRTS: {
    name: 'T_Shirt',
    metadata: {
      i18n: {
        en: 'T_Shirt',
        vi: 'Áo thun',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  STYLE: {
    name: 'style',
    metadata: {
      i18n: {
        en: 'Style',
        vi: 'Phong cách',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  TANK_TOP: {
    name: 'tankTop',
    metadata: {
      i18n: {
        en: 'Tank Top',
        vi: 'Áo yếm',
      },
    },
    categoryName: [ITEM_CATEGORIES.BODIES.name],
  },
  SKIRT: {
    name: 'skirt',
    metadata: {
      i18n: {
        en: 'Skirt',
        vi: 'Váy',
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
};

export const DEFAULT_ITEMS: ItemSeed[] = [
  {
    name: 'tousledBob',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/tousled-bob-thumbnail.png',
      display: '/hats-and-hair/tousled-bob.png',
    },
    tagName: [ITEM_TAGS.BOB.name],
    metadata: {
      i18n: {
        en: 'Tousled Bob',
        vi: 'Tóc bob rối',
      },
    },
  },
  {
    name: 'doubleBuns',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/double-buns-thumbnail.png',
      display: '/hats-and-hair/double-buns.png',
    },
    tagName: [ITEM_TAGS.BUNS.name],
    metadata: {
      i18n: {
        en: 'Double Buns',
        vi: 'Tóc búi đôi',
      },
    },
  },
  {
    name: 'shaggyPixie',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/shaggy-pixie-thumbnail.png',
      display: '/hats-and-hair/shaggy-pixie.png',
    },
    tagName: [ITEM_TAGS.PIXIE.name],
    metadata: {
      i18n: {
        en: 'Shaggy Pixie',
        vi: 'Tóc pixie tỉa layer',
      },
    },
  },
  {
    name: 'bluntCutBob',
    categoryName: ITEM_CATEGORIES.HATS_AND_HAIR.name,
    image: {
      thumbnail: '/hats-and-hair/blunt-cut-bob-thumbnail.png',
      display: '/hats-and-hair/blunt-cut-bob.png',
    },
    tagName: [ITEM_TAGS.BOB.name],
    metadata: {
      i18n: {
        en: 'Blunt Cut Bob',
        vi: 'Tóc bob cắt bằng',
      },
    },
  },
  {
    name: 'glamorousFace',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/glamorous-face-thumbnail.png',
      display: '/heads/glamorous-face.png',
    },
    tagName: [ITEM_TAGS.GLAMOROUS.name],
    metadata: {
      i18n: {
        en: 'Glamorous Face',
        vi: 'Gương mặt quyến rũ',
      },
    },
  },
  {
    name: 'playfulFace',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/playful-face-thumbnail.png',
      display: '/heads/playful-face.png',
    },
    tagName: [ITEM_TAGS.GLAMOROUS.name],
    metadata: {
      i18n: {
        en: 'Playful Face',
        vi: 'Gương mặt tinh nghịch',
      },
    },
  },
  {
    name: 'confidentFace',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/confident-face-thumbnail.png',
      display: '/heads/confident-face.png',
    },
    tagName: [ITEM_TAGS.GLAMOROUS.name],
    metadata: {
      i18n: {
        en: 'Confident Face',
        vi: 'Gương mặt tự tin',
      },
    },
  },
  {
    name: 'concernedFace',
    categoryName: ITEM_CATEGORIES.HEADS.name,
    image: {
      thumbnail: '/heads/concerned-face-thumbnail.png',
      display: '/heads/concerned-face.png',
    },
    tagName: [ITEM_TAGS.FEMININE.name],
    metadata: {
      i18n: {
        en: 'Concerned Face',
        vi: 'Gương mặt lo lắng',
      },
    },
  },
  {
    name: 'leopardBustierTop',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/leopard-top-thumbnail.png',
      display: '/torsos/leopard-top.png',
    },
    tagName: [ITEM_TAGS.STYLE.name],
    metadata: {
      i18n: {
        en: 'Leopard Top',
        vi: 'Áo nữ da báo',
      },
    },
  },
  {
    name: 'layeredBlackShirt',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/layered-black-shirt-thumbnail.png',
      display: '/torsos/layered-black-shirt.png',
    },
    tagName: [ITEM_TAGS.T_SHIRTS.name],
    metadata: {
      i18n: {
        en: 'Layered Black Shirt',
        vi: 'Áo thun ban nhạc',
      },
    },
  },
  {
    name: 'Orange Logo Shirt',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/orange-logo-shirt-thumbnail.png',
      display: '/torsos/orange-logo-shirt.png',
    },
    tagName: [ITEM_TAGS.T_SHIRTS.name],
    metadata: {
      i18n: {
        en: 'Orange Logo Shirt',
        vi: 'Áo thun thể thao',
      },
    },
  },
  {
    name: 'stripedTankTop',
    categoryName: ITEM_CATEGORIES.BODIES.name,
    image: {
      thumbnail: '/torsos/striped-tank-top-thumbnail.png',
      display: '/torsos/striped-tank-top.png',
    },
    tagName: [ITEM_TAGS.TANK_TOP.name],
    metadata: {
      i18n: {
        en: 'Striped Tank Top',
        vi: 'Áo yếm cầu vồng',
      },
    },
  },
  {
    name: 'laceSkirt',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/lace-skirt-thumbnail.png',
      display: '/legs/lace-skirt.png',
    },
    tagName: [ITEM_TAGS.SKIRT.name],
    metadata: {
      i18n: {
        en: 'Lace Skirt',
        vi: 'Váy ren',
      },
    },
  },
  {
    name: 'orangePant',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/orange-pant-thumbnail.png',
      display: '/legs/orange-pant.png',
    },
    tagName: [ITEM_TAGS.FULL_LENGTH.name],
    metadata: {
      i18n: {
        en: 'Orange Pant',
        vi: 'Quần dài cam',
      },
    },
  },
  {
    name: 'denimShorts',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/denim-shorts-thumbnail.png',
      display: '/legs/denim-shorts.png',
    },
    tagName: [ITEM_TAGS.SHORTS.name],
    metadata: {
      i18n: {
        en: 'Denim Shorts',
        vi: 'Quần short jean',
      },
    },
  },
  {
    name: 'pinkPant',
    categoryName: ITEM_CATEGORIES.LEGS.name,
    image: {
      thumbnail: '/legs/pink-pant-thumbnail.png',
      display: '/legs/pink-pant.png',
    },
    tagName: [ITEM_TAGS.FULL_LENGTH.name],
    metadata: {
      i18n: {
        en: 'Pink Pant',
        vi: 'Quần dài hồng',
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
