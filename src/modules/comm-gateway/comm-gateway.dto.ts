export class SendSmsDTO {
  to: string;
  content: string;
  accountOption: string;
  urlPrefix: string;
}

export class SendMailDTO {
  emailAccount: string;
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  content: any;
  emailTemplate: string;
}
