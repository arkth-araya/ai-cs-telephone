import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

export const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const validateBedrockConfig = (): void => {
  if (!process.env.AWS_ACCESS_KEY_ID) {
    throw new Error('AWS_ACCESS_KEY_ID environment variable is required');
  }
  if (!process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error('AWS_SECRET_ACCESS_KEY environment variable is required');
  }
  if (!process.env.AWS_REGION) {
    console.warn('AWS_REGION not set, using default: us-east-1');
  }
};

export interface ClaudeResponse {
  completion: string;
  stop_reason: string;
}

export const invokeClaude = async (prompt: string, maxTokens: number = 1000): Promise<string> => {
  try {
    const payload = {
      prompt: `\n\nHuman: ${prompt}\n\nAssistant:`,
      max_tokens_to_sample: maxTokens,
      temperature: 0.7,
      anthropic_version: 'bedrock-2023-05-31',
    };

    const command = new InvokeModelCommand({
      modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(payload),
    });

    const response = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    return responseBody.completion || '申し訳ございませんが、回答を生成できませんでした。';
  } catch (error) {
    console.error('Bedrock Claude error:', error);
    throw new Error('Claude APIの呼び出しに失敗しました');
  }
};