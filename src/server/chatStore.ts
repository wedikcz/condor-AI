import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  ChatConversation,
  ChatConversationSummary,
  ChatMessage,
} from './chatTypes.ts';

interface StorePayload {
  conversations: ChatConversation[];
}

export class JsonChatStore {
  private readonly filePath: string;
  private readonly baseDir: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(baseDir: string, fileName = 'chat-conversations.json') {
    const resolvedBase = path.resolve(baseDir);
    const resolvedFile = path.resolve(resolvedBase, fileName);
    if (!resolvedFile.startsWith(resolvedBase + path.sep)) {
      throw new Error('Invalid storage path outside base directory');
    }
    this.baseDir = resolvedBase;
    this.filePath = resolvedFile;
  }

  private async ensureLoaded(): Promise<StorePayload> {
    await fs.mkdir(this.baseDir, { recursive: true });
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StorePayload>;
      if (Array.isArray(parsed.conversations)) {
        return { conversations: parsed.conversations };
      }
      return { conversations: [] };
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === 'ENOENT') {
        return { conversations: [] };
      }
      throw err;
    }
  }

  private async persist(data: StorePayload): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const tmpPath = `${this.filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tmpPath, this.filePath);
  }

  private runSerialized<T>(task: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(task, task);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async listConversations(): Promise<ChatConversationSummary[]> {
    const data = await this.ensureLoaded();
    return [...data.conversations]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((conv) => {
        const lastMsg = conv.messages[conv.messages.length - 1];
        const preview = lastMsg ? lastMsg.content.slice(0, 110) : 'Empty conversation';
        return {
          id: conv.id,
          title: conv.title,
          createdAt: conv.createdAt,
          updatedAt: conv.updatedAt,
          messageCount: conv.messages.length,
          lastPreview: preview,
        };
      });
  }

  async getConversation(id: string): Promise<ChatConversation | null> {
    const data = await this.ensureLoaded();
    return data.conversations.find((c) => c.id === id) ?? null;
  }

  async createConversation(title?: string): Promise<ChatConversation> {
    return this.runSerialized(async () => {
      const data = await this.ensureLoaded();
      const now = new Date().toISOString();
      const cleanTitle = (title ?? '').trim().slice(0, 120) || 'New Architecture Thread';
      const conv: ChatConversation = {
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        title: cleanTitle,
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      data.conversations.push(conv);
      await this.persist(data);
      return conv;
    });
  }

  async deleteConversation(id: string): Promise<boolean> {
    return this.runSerialized(async () => {
      const data = await this.ensureLoaded();
      const before = data.conversations.length;
      data.conversations = data.conversations.filter((c) => c.id !== id);
      if (data.conversations.length === before) {
        return false;
      }
      await this.persist(data);
      return true;
    });
  }

  async appendMessage(
    conversationId: string,
    message: ChatMessage,
    autoTitleFromPrompt?: string
  ): Promise<ChatConversation> {
    return this.runSerialized(async () => {
      const data = await this.ensureLoaded();
      let conv = data.conversations.find((c) => c.id === conversationId);
      const now = new Date().toISOString();
      if (!conv) {
        conv = {
          id: conversationId,
          title:
            (autoTitleFromPrompt ?? '').trim().slice(0, 64) || 'New Architecture Thread',
          createdAt: now,
          updatedAt: now,
          messages: [],
        };
        data.conversations.push(conv);
      } else if (
        autoTitleFromPrompt &&
        conv.messages.length === 0 &&
        conv.title === 'New Architecture Thread'
      ) {
        conv.title = autoTitleFromPrompt.trim().slice(0, 64) || conv.title;
      }
      conv.messages.push(message);
      conv.updatedAt = now;
      await this.persist(data);
      return conv;
    });
  }

  async updateMessage(
    conversationId: string,
    messageId: string,
    patch: Partial<ChatMessage>
  ): Promise<void> {
    return this.runSerialized(async () => {
      const data = await this.ensureLoaded();
      const conv = data.conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const msg = conv.messages.find((m) => m.id === messageId);
      if (!msg) return;
      Object.assign(msg, patch);
      conv.updatedAt = new Date().toISOString();
      await this.persist(data);
    });
  }
}
