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
  CHARACTER_NOT_FOUND: 'CHARACTER_NOT_FOUND'.toLowerCase(),
  GOOGLE_INVALID_CREDENTIAL: 'GOOGLE_INVALID_CREDENTIAL'.toLowerCase(),
};

export const MAX_CHARACTERS_CAN_CREATE = 6;

export const MAX_SEND_EMAIL_RECORDS_PER_MINUTE = 2;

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
// NOTE: Mock data for testing purposes

export enum DEFAULT_APPEARANCE_TYPES {
  HATS_AND_HAIR = 'hats_and_hair',
  HEADS = 'heads',
  BODIES = 'bodies',
  LEGS = 'legs',
}

export enum DEFAULT_APPEARANCE_TAGS {
  SHORT = 'short',
  MID_LENGTH = 'mid_length',
  LONG = 'long',
  PONY_TAIL = 'pony_tail',
  PLAITS_AND_BRAIDS = 'plaits_and_braids',
  BUNS_AND_UP_DOCS = 'buns_and_up_docs',
  CURLY_AND_WAVY = 'curly_and_wavy',
  POINTY_EARS = 'pointy_ears',
  GREY_AND_WHITE = 'grey_and_white',
  BLONDE = 'blonde',
  GINGER = 'ginger',
  RED = 'red',
  BROWN = 'brown',
  BLACK = 'black',
  BRIGHT = 'bright',
  HOODIES_AND_JUMPERS = 'hoodies_and_jumpers',
  CASUAL_SHIRTS_AND_TOPS = 'casual_shirts_and_tops',
  CASUAL_JACKETS = 'casual_jackets',
  DRESSY_TOPS = 'dressy_tops',
  CHILDREN = 'children',
  SUITS = 'suits',
  SHIRTS_AND_BLOUSES = 'shirts_and_blouses',
  FOOTBALL_OR_SOCCER = 'football_or_soccer',
  RETRO_FOOTBALL_OR_SOCCER = 'retro_football_or_soccer',
  AMERICAN_SPORTS = 'american_sports',
  OTHER_SPORTS_AND_HOBBIES = 'other_sports_and_hobbies',
  MESSAGE = 'message',
  GRAPHICS = 'graphics',
  BIRTHDAY = 'birthday',
  FESTIVE = 'festive',
  OTHER_OCCASIONS = 'other_occasions',
  JEANS_AND_CASUAL = 'jeans_and_casual',
  FORMAL_LEGS = 'formal_legs',
  SHORTS = 'shorts',
  SKIRTS_AND_KILTS = 'skirts_and_kilts',
  PLAIN = 'plain',
  MINI_LEGS = 'mini_legs',
  OTHER_LEGS = 'other_legs',
  BLUE = 'blue',
  GREY = 'grey',
  WHITE = 'white',
  TAN = 'tan',
  GREEN = 'green',
  PINK = 'pink',
  PURPLE = 'purple',
  ORANGE = 'orange',
  FULL_LENGTH = 'full_length',
  MEDIUM = 'medium',
  MINI = 'mini',
}

export enum DEFAULT_APPEARANCE_CATEGORIES {
  STYLE = 'style',
  HAIR_COLOUR = 'hair_colour',
  HATS = 'hats',
  STANDARD = 'standard',
  GLASSES = 'glasses',
  FACIAL_HAIR = 'facial_hair',
  FEMININE = 'feminine',
  CHILDREN = 'children',
  NOVELTY = 'novelty',
  CASUAL = 'casual',
  FORMAL = 'formal',
  ROMANTIC = 'romantic',
  JOBS = 'jobs',
  SPORTS_AND_HOBBIES = 'sports_and_hobbies',
  MESSAGE_AND_GRAPHICS = 'message_and_graphics',
  RETRO_AND_ALT = 'retro_and_alt',
  SCHOOL_AND_UNI = 'school_and_uni',
  WEDDING = 'wedding',
  OCCASIONS = 'occasions',
  COLOUR = 'colour',
  SIZE = 'size',
}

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

export enum DEFAULT_EXTRA_TAGS {
  FOOD = 'food',
  DRINK = 'drink',
  KITCHEN = 'kitchen',
  BIRTHDAY = 'birthday',
  MOTHER_AND_FATHER_DAY = 'mother_and_father_day',
  WEDDING = 'wedding',
  NEW_BABY = 'new_baby',
  HALLOWEEN = 'halloween',
  FESTIVE = 'festive',
  OTHER_OCCASIONS = 'other_occasions',
  CATS = 'cats',
  DOGS = 'dogs',
  OTHER_ANIMALS = 'other_animals',
  ANIMAL_ACCESSORIES = 'animal_accessories',
  BAGS = 'bags',
  TECH = 'tech',
  MONEY_AND_ID = 'money_and_id',
  BEAUTY_FASHION_AND_TATTOOS = 'beauty_fashion_and_tattoos',
  HEALTH_AND_DISABILITY = 'health_and_disability',
  LONG_BEARDS = 'long_beards',
  GARDEN = 'garden',
  POSTERS = 'posters',
  OTHER_HOME = 'other_home',
  SCHOOL = 'school',
  TOOLS = 'tools',
  MEDICAL = 'medical',
  OTHER_WORK = 'other_work',
  GAMING_AND_TECH = 'gaming_and_tech',
  SPORTS = 'sports',
  TOYS_GAMES_AND_BLOCKS = 'toys_games_and_blocks',
  MUSIC = 'music',
  OTHER_HOBBIES = 'other_hobbies',
  SCIFI = 'scifi',
  FANTASY = 'fantasy',
  MAGIC = 'magic',
  RETRO_MUSIC_AND_TECH = 'retro_music_and_tech',
  OTHER_RETRO = 'other_retro',
  ANCIENT = 'ancient',
  SWORDS_AND_KNIVES = 'swords_and_knives',
  GUNS = 'guns',
  OTHER_WEAPONS = 'other_weapons',
  SHIELDS_AND_HELMETS = 'shields_and_helmets',
}

export enum DEFAULT_EXTRA_CATEGORIES {
  FOOD_AND_DRINK = 'food_and_drink',
  ROMANTIC = 'romantic',
  OCCASIONS = 'occasions',
  BABIES = 'babies',
  ANIMALS = 'animals',
  DAILY_USE = 'daily_use',
  HOME_AND_GARDEN = 'home_and_garden',
  WORK_AND_SCHOOL = 'work_and_school',
  HOBBIES_AND_ACTIVITIES = 'hobbies_and_activities',
  SCIFI_AND_FANTASY = 'scifi_and_fantasy',
  RETRO_AND_ANCIENT = 'retro_and_ancient',
  WEAPONS = 'weapons',
  FLAGS_AND_CAPES = 'flags_and_capes',
}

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
