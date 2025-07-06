import { AppearanceSeed, CharacterMetadata, ExtraSeed } from './types';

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
  APPEARANCE_NOT_FOUND: 'APPEARANCE_NOT_FOUND'.toLowerCase(),
  EXTRA_NOT_FOUND: 'EXTRA_NOT_FOUND'.toLowerCase(),
  CHARACTER_NOT_FOUND: 'CHARACTER_NOT_FOUND'.toLowerCase(),
};

export const MAX_CHARACTERS_CAN_CREATE = 6;

export const MAX_SEND_EMAIL_RECORDS_PER_MINUTE = 2;

export enum METADATA_KEY {
  MAX_CONCURRENCY_CALL = 'max_concurrency_call',
  RATE_LIMITING = 'rate_limiting',
}

export const DEFAULT_MAX_CONCURRENT_CALL = 1;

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
  GET_APPEARANCE: 'GET_APPEARANCE'.toLowerCase(),
  GET_EXTRA: 'GET_EXTRA'.toLowerCase(),
  CREATE_NEW_CHARACTER: 'CREATE_NEW_CHARACTER'.toLowerCase(),
  UPDATE_CHARACTER: 'UPDATE_CHARACTER'.toLowerCase(),
  DELETE_CHARACTER: 'DELETE_CHARACTER'.toLowerCase(),
  GET_CHARACTER: 'GET_CHARACTER'.toLowerCase(),
  PRINT_CHARACTER: 'PRINT_CHARACTER'.toLowerCase(),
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
// NOTE: Mock data for testing purposes

export const DEFAULT_APPEARANCE_TYPES = {
  HATS_AND_HAIR: 'HATS_AND_HAIR'.toLowerCase(),
  HEADS: 'HEADS'.toLowerCase(),
  BODIES: 'BODIES'.toLowerCase(),
  LEGS: 'LEGS'.toLowerCase(),
} as const;

export const DEFAULT_APPEARANCE_TAGS = {
  SHORT: 'SHORT'.toLowerCase(),
  MID_LENGTH: 'MID_LENGTH'.toLowerCase(),
  LONG: 'LONG'.toLowerCase(),
  PONY_TAIL: 'PONY_TAIL'.toLowerCase(),
  PLAITS_AND_BRAIDS: 'PLAITS_AND_BRAIDS'.toLowerCase(),
  BUNS_AND_UP_DOCS: 'BUNS_AND_UP_DOCS'.toLowerCase(),
  CURLY_AND_WAVY: 'CURLY_AND_WAVY'.toLowerCase(),
  POINTY_EARS: 'POINTY_EARS'.toLowerCase(),
  GREY_AND_WHITE: 'GREY_AND_WHITE'.toLowerCase(),
  BLONDE: 'BLONDE'.toLowerCase(),
  GINGER: 'GINGER'.toLowerCase(),
  RED: 'RED'.toLowerCase(),
  BROWN: 'BROWN'.toLowerCase(),
  BLACK: 'BLACK'.toLowerCase(),
  BRIGHT: 'BRIGHT'.toLowerCase(),
  HOODIES_AND_JUMPERS: 'HOODIES_AND_JUMPERS'.toLowerCase(),
  CASUAL_SHIRTS_AND_TOPS: 'CASUAL_SHIRTS_AND_TOPS'.toLowerCase(),
  CASUAL_JACKETS: 'CASUAL_JACKETS'.toLowerCase(),
  DRESSY_TOPS: 'DRESSY_TOPS'.toLowerCase(),
  CHILDREN: 'CHILDREN'.toLowerCase(),
  SUITS: 'SUITS'.toLowerCase(),
  SHIRTS_AND_BLOUSES: 'SHIRTS_AND_BLOUSES'.toLowerCase(),
  FOOTBALL_OR_SOCCER: 'FOOTBALL_OR_SOCCER'.toLowerCase(),
  RETRO_FOOTBALL_OR_SOCCER: 'RETRO_FOOTBALL_OR_SOCCER'.toLowerCase(),
  AMERICAN_SPORTS: 'AMERICAN_SPORTS'.toLowerCase(),
  OTHER_SPORTS_AND_HOBBIES: 'OTHER_SPORTS_AND_HOBBIES'.toLowerCase(),
  MESSAGE: 'MESSAGE'.toLowerCase(),
  GRAPHICS: 'GRAPHICS'.toLowerCase(),
  BIRTHDAY: 'BIRTHDAY'.toLowerCase(),
  FESTIVE: 'FESTIVE'.toLowerCase(),
  OTHER_OCCASIONS: 'OTHER_OCCASIONS'.toLowerCase(),
  JEANS_AND_CASUAL: 'JEANS_AND_CASUAL'.toLowerCase(),
  FORMAL_LEGS: 'FORMAL_LEGS'.toLowerCase(),
  SHORTS: 'SHORTS'.toLowerCase(),
  SKIRTS_AND_KILTS: 'SKIRTS_AND_KILTS'.toLowerCase(),
  PLAIN: 'PLAIN'.toLowerCase(),
  MINI_LEGS: 'MINI_LEGS'.toLowerCase(),
  OTHER_LEGS: 'OTHER_LEGS'.toLowerCase(),
  BLUE: 'BLUE'.toLowerCase(),
  GREY: 'GREY'.toLowerCase(),
  WHITE: 'WHITE'.toLowerCase(),
  TAN: 'TAN'.toLowerCase(),
  GREEN: 'GREEN'.toLowerCase(),
  PINK: 'PINK'.toLowerCase(),
  PURPLE: 'PURPLE'.toLowerCase(),
  ORANGE: 'ORANGE'.toLowerCase(),
  FULL_LENGTH: 'FULL_LENGTH'.toLowerCase(),
  MEDIUM: 'MEDIUM'.toLowerCase(),
  MINI: 'MINI'.toLowerCase(),
};

export const DEFAULT_APPEARANCE_CATEGORIES = {
  STYLE: 'STYLE'.toLowerCase(),
  HAIR_COLOUR: 'HAIR_COLOUR'.toLowerCase(),
  HATS: 'HATS'.toLowerCase(),
  STANDARD: 'STANDARD'.toLowerCase(),
  GLASSES: 'GLASSES'.toLowerCase(),
  FACIAL_HAIR: 'FACIAL_HAIR'.toLowerCase(),
  FEMININE: 'FEMININE'.toLowerCase(),
  CHILDREN: 'CHILDREN'.toLowerCase(),
  NOVELTY: 'NOVELTY'.toLowerCase(),
  CASUAL: 'CASUAL'.toLowerCase(),
  FORMAL: 'FORMAL'.toLowerCase(),
  ROMANTIC: 'ROMANTIC'.toLowerCase(),
  JOBS: 'JOBS'.toLowerCase(),
  SPORTS_AND_HOBBIES: 'SPORTS_AND_HOBBIES'.toLowerCase(),
  MESSAGE_AND_GRAPHICS: 'MESSAGE_AND_GRAPHICS'.toLowerCase(),
  RETRO_AND_ALT: 'RETRO_AND_ALT'.toLowerCase(),
  SCHOOL_AND_UNI: 'SCHOOL_AND_UNI'.toLowerCase(),
  WEDDING: 'WEDDING'.toLowerCase(),
  OCCASIONS: 'OCCASIONS'.toLowerCase(),
  COLOUR: 'COLOUR'.toLowerCase(),
  SIZE: 'SIZE'.toLowerCase(),
};

export const DEFAULT_APPEARANCES: AppearanceSeed[] = [
  {
    name: 'Dark Brown Tousled',
    type: DEFAULT_APPEARANCE_TYPES.HATS_AND_HAIR,
    categoryName: DEFAULT_APPEARANCE_CATEGORIES.STYLE,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_APPEARANCE_TAGS.SHORT],
  },
  {
    name: 'Cheesy Smile',
    type: DEFAULT_APPEARANCE_TYPES.HEADS,
    categoryName: DEFAULT_APPEARANCE_CATEGORIES.STANDARD,
    image: [{ url: 'https://cdn.example.com/hat1.png' }],
  },
  {
    name: 'Hoodie',
    type: DEFAULT_APPEARANCE_TYPES.BODIES,
    categoryName: DEFAULT_APPEARANCE_CATEGORIES.CASUAL,
    image: [{ url: 'https://cdn.example.com/hat1.png' }],
    tag: [DEFAULT_APPEARANCE_TAGS.HOODIES_AND_JUMPERS],
  },
  {
    name: 'Navy Jeans',
    type: DEFAULT_APPEARANCE_TYPES.LEGS,
    categoryName: DEFAULT_APPEARANCE_CATEGORIES.STYLE,
    image: [{ url: 'https://cdn.example.com/hat1.png' }],
    tag: [DEFAULT_APPEARANCE_TAGS.JEANS_AND_CASUAL],
  },
];

export const DEFAULT_EXTRA_TAGS = {
  FOOD: 'FOOD'.toLowerCase(),
  DRINK: 'DRINK'.toLowerCase(),
  KITCHEN: 'KITCHEN'.toLowerCase(),
  BIRTHDAY: 'BIRTHDAY'.toLowerCase(),
  MOTHER_AND_FATHER_DAY: 'MOTHER_AND_FATHER_DAY'.toLowerCase(),
  WEDDING: 'WEDDING'.toLowerCase(),
  NEW_BABY: 'NEW_BABY'.toLowerCase(),
  HALLOWEEN: 'HALLOWEEN'.toLowerCase(),
  FESTIVE: 'FESTIVE'.toLowerCase(),
  OTHER_OCCASIONS: 'OTHER_ACCASIONS'.toLowerCase(),
  CATS: 'CATS'.toLowerCase(),
  DOGS: 'DOGS'.toLowerCase(),
  OTHER_ANIMALS: 'OTHER_ANIMALS'.toLowerCase(),
  ANIMAL_ACCESSORIES: 'ANIMAL_ACCESSORIES'.toLowerCase(),
  BAGS: 'BAGS'.toLowerCase(),
  TECH: 'TECH'.toLowerCase(),
  MONEY_AND_ID: 'MONEY_AND_ID'.toLowerCase(),
  BEAUTY_FASHION_AND_TATTOOS: 'BEAUTY_FASHION_AND_TATTOOS'.toLowerCase(),
  HEALTH_AND_DISABILITY: 'HEALTH_AND_DISABILITY'.toLowerCase(),
  LONG_BEARDS: 'LONG_BEARDS'.toLowerCase(),
  GARDEN: 'GARDEN'.toLowerCase(),
  POSTERS: 'POSTERS'.toLowerCase(),
  OTHER_HOME: 'OTHER_HOME'.toLowerCase(),
  SCHOOL: 'SCHOOL'.toLowerCase(),
  TOOLS: 'TOOLS'.toLowerCase(),
  MEDICAL: 'MEDICAL'.toLowerCase(),
  OTHER_WORK: 'OTHER_WORK'.toLowerCase(),
  GAMING_AND_TECH: 'GAMING_AND_TECH'.toLowerCase(),
  SPORTS: 'SPORTS'.toLowerCase(),
  TOYS_GAMES_AND_BLOCKS: 'TOYS_GAMES_AND_BLOCKS'.toLowerCase(),
  MUSIC: 'MUSIC'.toLowerCase(),
  OTHER_HOBBIES: 'OTHER_HOBBIES'.toLowerCase(),
  SCIFI: 'SCIFI'.toLowerCase(),
  FANTASY: 'FANTASY'.toLowerCase(),
  MAGIC: 'MAGIC'.toLowerCase(),
  RETRO_MUSIC_AND_TECH: 'RETRO_MUSIC_AND_TECH'.toLowerCase(),
  OTHER_RETRO: 'OTHER_RETRO'.toLowerCase(),
  ANCIENT: 'ANCIENT'.toLowerCase(),
  SWORDS_AND_KNIVES: 'SWORDS_AND_KNIVES'.toLowerCase(),
  GUNS: 'GUNS'.toLowerCase(),
  OTHER_WEAPONS: 'OTHER_WEAPONS'.toLowerCase(),
  SHIELDS_AND_HELMETS: 'SHIELDS_AND_HELMETS'.toLowerCase(),
};

export const DEFAULT_EXTRA_CATEGORIES = {
  FOOD_AND_DRINK: 'FOOD_AND_DRINK'.toLowerCase(),
  ROMANTIC: 'ROMANTIC'.toLowerCase(),
  OCCASIONS: 'OCCASIONS'.toLowerCase(),
  BABIES: 'BABIES'.toLowerCase(),
  ANIMALS: 'ANIMALS'.toLowerCase(),
  DAILY_USE: 'DAILY_USE'.toLowerCase(),
  HOME_AND_GARDEN: 'HOME_AND_GARDEN'.toLowerCase(),
  WORK_AND_SCHOOL: 'WORK_AND_SCHOOL'.toLowerCase(),
  HOBBIES_AND_ACTIVITIES: 'HOBBIES_AND_ACTIVITIES'.toLowerCase(),
  SCIFI_AND_FANTASY: 'SCIFI_AND_FANTASY'.toLowerCase(),
  RETRO_AND_ANCIENT: 'RETRO_AND_ANCIENT'.toLowerCase(),
  WEAPONS: 'WEAPONS'.toLowerCase(),
  FLAGS_AND_CAPES: 'FLAGS_AND_CAPES'.toLowerCase(),
};

export const DEFAULT_EXTRAS: ExtraSeed[] = [
  {
    name: 'Lego Croissant',
    categoryName: DEFAULT_EXTRA_CATEGORIES.FOOD_AND_DRINK,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_EXTRA_TAGS.FOOD],
  },
  {
    name: 'Tumbler Drinking Cup',
    categoryName: DEFAULT_EXTRA_CATEGORIES.FOOD_AND_DRINK,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_EXTRA_TAGS.DRINK],
  },
  {
    name: 'Lego Machete',
    categoryName: DEFAULT_EXTRA_CATEGORIES.WEAPONS,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_EXTRA_TAGS.SWORDS_AND_KNIVES],
  },
  {
    name: 'Lego Sci Fi Gun',
    categoryName: DEFAULT_EXTRA_CATEGORIES.WEAPONS,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_EXTRA_TAGS.GUNS],
  },
  {
    name: 'Lego Laptop',
    categoryName: DEFAULT_EXTRA_CATEGORIES.WORK_AND_SCHOOL,
    image: [{ url: 'https://cdn.example.com/head1.png' }],
    tag: [DEFAULT_EXTRA_TAGS.SCHOOL],
  },
];

export const createDefaultMetadata = (): CharacterMetadata => ({
  skin: null,
  head: null,
  legs: null,
  hat_and_hair: null,
  body: null,
  extra: null,
});
