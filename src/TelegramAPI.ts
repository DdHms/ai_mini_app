export interface TelegramMessage {
  message_id: number;
  from?: {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    is_bot?: boolean;
  };
  chat: {
    id: number;
    type: string;
  };
  date: number;
  text?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

export class TelegramAPI {
  private baseUrl: string;

  constructor(token: string) {
    this.baseUrl = `https://api.telegram.org/bot${token}`;
  }

  async getMe() {
    const response = await fetch(`${this.baseUrl}/getMe`);
    return response.json();
  }

  async getUpdates(offset?: number) {
    const url = offset 
      ? `${this.baseUrl}/getUpdates?offset=${offset}` 
      : `${this.baseUrl}/getUpdates`;
    const response = await fetch(url);
    return response.json();
  }

  async sendMessage(chatId: number, text: string) {
    const response = await fetch(`${this.baseUrl}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
      }),
    });
    return response.json();
  }
}
