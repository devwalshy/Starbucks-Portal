import { loadSettings } from './storage';

export interface AzurePartnerPayload {
  name: string;
  hours: number;
}

export interface AzureProxyResponse {
  partners: AzurePartnerPayload[];
  meta: { source: 'azure-document-intelligence' };
}

export async function parseWithAzure(file: File): Promise<AzureProxyResponse> {
  const { azureProxyUrl } = loadSettings();
  if (!azureProxyUrl) {
    throw new Error(
      'No Azure proxy configured. Add your Azure proxy URL in Settings or use local parsing instead.',
    );
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(azureProxyUrl, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Azure proxy request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as AzureProxyResponse;
  if (!payload || !Array.isArray(payload.partners)) {
    throw new Error('Azure proxy returned an unexpected response.');
  }

  return payload;
}
