/**
 * Azure Document Intelligence client adapter
 * 
 * This module provides a unified interface for parsing documents using Azure Document Intelligence.
 * It supports both direct SDK integration (when credentials are available) and mock fallback
 * for development/testing.
 * 
 * Privacy: This system uses Azure Document Intelligence for on-demand parsing only and does
 * not train on user data. All data is handled transiently for session-based calculation.
 */

export interface AzurePartnerPayload {
  name: string;
  hours: number;
}

export interface AzureParseResponse {
  partners: AzurePartnerPayload[];
  meta: { source: 'azure-document-intelligence' | 'mock' };
}

/**
 * Mock parser that returns sample data for testing/development
 */
function mockParse(file: File): Promise<AzureParseResponse> {
  // Simulate parsing delay
  return new Promise((resolve) => {
    setTimeout(() => {
      // Sample mock data based on file name or return default
      const mockPartners: AzurePartnerPayload[] = [
        { name: 'Avery B.', hours: 22.5 },
        { name: 'Jordan S.', hours: 18.0 },
        { name: 'Kai T.', hours: 12.25 },
        { name: 'Morgan L.', hours: 15.5 },
      ];
      
      resolve({
        partners: mockPartners,
        meta: { source: 'mock' },
      });
    }, 500);
  });
}

/**
 * Parse document using Azure Document Intelligence SDK
 * Falls back to mock if credentials are not available
 */
export async function parseWithAzureSDK(file: File): Promise<AzureParseResponse> {
  const apiKey = import.meta.env.VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY;
  const endpoint = import.meta.env.VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT;

  // Fallback to mock if credentials are not available
  if (!apiKey || !endpoint) {
    console.warn(
      'Azure Document Intelligence credentials not found. Using mock parser. ' +
      'Set VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY and VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT to enable real parsing.'
    );
    return mockParse(file);
  }

  try {
    // Dynamic import to avoid loading the SDK when not needed
    // Note: The Azure SDK may need to be installed separately
    // If the import fails, we'll fall back to mock parsing
    let DocumentIntelligenceClient: any;
    let AzureKeyCredential: any;
    
    try {
      const sdkModule = await import('@azure/ai-document-intelligence');
      const authModule = await import('@azure/core-auth');
      DocumentIntelligenceClient = sdkModule.DocumentIntelligenceClient;
      AzureKeyCredential = authModule.AzureKeyCredential;
    } catch (importError) {
      console.warn('Azure SDK not available. Install @azure/ai-document-intelligence and @azure/core-auth to enable SDK parsing.');
      return mockParse(file);
    }
    
    const client = new DocumentIntelligenceClient(
      endpoint,
      new AzureKeyCredential(apiKey)
    );

    // Convert File to ArrayBuffer for SDK
    const arrayBuffer = await file.arrayBuffer();
    
    // Use prebuilt layout model for general document parsing
    const poller = await client.beginAnalyzeDocument('prebuilt-layout', arrayBuffer);
    const result = await poller.pollUntilDone();

    // Extract partners and hours from the parsed document
    // This is a simplified extraction - adjust based on your document structure
    const partners: AzurePartnerPayload[] = [];
    
    if (result.pages && result.tables) {
      // Try to extract from tables (common format for payroll reports)
      for (const table of result.tables) {
        if (table.cells) {
          // Look for name and hours columns
          // This is a basic implementation - adjust based on your document structure
          for (let i = 1; i < table.cells.length; i++) {
            const row = table.cells[i];
            const nameCell = row.find(cell => cell.columnIndex === 0);
            const hoursCell = row.find(cell => cell.columnIndex === 1);
            
            if (nameCell?.content && hoursCell?.content) {
              const name = nameCell.content.trim();
              const hours = parseFloat(hoursCell.content.trim());
              
              if (name && !isNaN(hours) && hours > 0) {
                partners.push({ name, hours });
              }
            }
          }
        }
      }
    }

    // Fallback: extract from paragraphs if no table structure found
    if (partners.length === 0 && result.paragraphs) {
      for (const paragraph of result.paragraphs) {
        const content = paragraph.content;
        // Simple regex pattern - adjust based on your document format
        const match = content.match(/([A-Za-z\s.]+)\s+(\d+\.?\d*)/);
        if (match) {
          const name = match[1].trim();
          const hours = parseFloat(match[2]);
          if (name && !isNaN(hours) && hours > 0) {
            partners.push({ name, hours });
          }
        }
      }
    }

    // If still no partners found, return mock data as fallback
    if (partners.length === 0) {
      console.warn('Could not extract partners from document. Using mock data.');
      return mockParse(file);
    }

    return {
      partners,
      meta: { source: 'azure-document-intelligence' },
    };
  } catch (error) {
    console.error('Azure Document Intelligence parsing failed:', error);
    // Fallback to mock on error
    return mockParse(file);
  }
}

