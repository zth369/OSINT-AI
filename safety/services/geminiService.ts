import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { AnalysisPoint, CrossVectorAnalysisResponse, Source } from "../../utils/historyStorage";

// =============================================
// Type Definitions
// =============================================
export interface AiLogEntry {
  timestamp: number;
  functionName: string;
  prompt: string;
  response: string;
}

export type LogAiInteraction = (entry: Omit<AiLogEntry, 'timestamp'>) => void;

export interface GraphNode { id: string; group: string; }
export interface GraphLink { source: string; target: string; label: string; }
export interface NetworkGraphData { nodes: GraphNode[]; links: GraphLink[]; }

export interface TargetProfileData {
  summary: string;
  known_aliases: string[];
  locations: { location: string; context: string; }[];
  affiliations: { organization: string; role: string; }[];
  digital_footprint: { type: string; identifier: string; }[];
}

export interface PredictiveAnalysisData {
    likely_next_actions: { action: string; confidence: 'High' | 'Medium' | 'Low'; rationale: string; }[];
    identified_threats: { threat: string; severity: 'Critical' | 'High' | 'Medium' | 'Low'; indicators: string; }[];
    strategic_recommendations: string[];
}

export interface DocumentAnalysisResult {
    analysis_summary: string;
    extracted_fields: { field: string; value: string; confidence: 'High' | 'Medium' | 'Low' }[];
    potential_flags: string[];
}

export interface SwiftMessageAnalysis {
    analysis_summary: string;
    raw_mt103_message: string;
    transaction_details: { sender: string; receiver:string; amount: string; value_date: string; remittance_info: string; };
}

export interface OnionServiceAnalysis {
    classification: string;
    risk_score: number;
    summary: string;
    explainability: {
        image_analysis: { heatmap_position: { x: string; y: string; }; focus_areas: string[]; };
        text_analysis: { text_content: string; attention_keywords: { word: string; score: number }[]; };
    };
}

export type NlpTaskType = 'summarize' | 'translate' | 'sentiment';
export interface SentimentResult { sentiment: 'Positive' | 'Negative' | 'Neutral'; score: number; }
export type NlpTaskResult = string | SentimentResult;

export type ThreatIndicatorType = 'ip' | 'domain' | 'hash';
export interface ThreatIntelReport {
    indicator: string;
    reputation: 'MALICIOUS' | 'SUSPICIOUS' | 'UNKNOWN' | 'CLEAN';
    summary: string;
    threat_actors: { name: string; known_campaigns: string[] }[];
    associated_malware: { name: string; type: string }[];
    mitre_attack_techniques: { id: string; name: string }[];
}

export interface BrowseAiTaskResult {
    capturedLists: Record<string, Record<string, string | null>[]>;
    capturedTexts: Record<string, string | null>;
}


// =============================================
// AI Service Initialization
// =============================================

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
const textModel = 'gemini-2.5-flash';
const imageModel = 'imagen-4.0-generate-001';

const BROWSE_AI_API_KEY = 'f2271bcc-03a8-4de0-887d-d6f98acceb01:ac25e3c6-265b-4efa-89e6-d331eeebbf5d';
const BROWSE_AI_BASE_URL = 'https://api.browse.ai/v2';


async function callGenerativeModel(
    functionName: string,
    prompt: string,
    log: LogAiInteraction,
    schema?: any
): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
            config: {
                ...(schema && { responseMimeType: 'application/json' }),
                ...(schema && { responseSchema: schema }),
            },
        });

        const textResponse = response.text;
        log({ functionName, prompt, response: textResponse });
        return textResponse;
    } catch (error) {
        console.error(`Error in ${functionName}:`, error);
        log({ functionName, prompt, response: `ERROR: ${error}` });
        throw error;
    }
}

// =============================================
// Core OSINT Functions
// =============================================

export async function* getAnalysisForPoint(target: string, question: string, log: LogAiInteraction): AsyncGenerator<string, void, undefined> {
    const prompt = `As an OSINT analyst, investigate the following question about the target "${target}": ${question}. Provide a detailed, well-structured answer based on publicly available information. Cite your sources.`;
    
    const stream = await ai.models.generateContentStream({
        model: textModel,
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }]
        }
    });

    log({ functionName: 'getAnalysisForPoint', prompt, response: "[STREAMING...]" });

    for await (const chunk of stream) {
        yield chunk.text;
    }
}

export async function summarizeDossier(target: string, points: AnalysisPoint[], log: LogAiInteraction): Promise<string> {
    const dossierText = points.map(p => `Category: ${p.category}\nQuestion: ${p.question}\nAnswer: ${p.content}`).join('\n\n');
    const prompt = `Summarize the key findings from the following OSINT dossier about "${target}". The summary should be a concise, one-paragraph overview suitable for an executive briefing. \n\nDossier:\n${dossierText}`;
    return callGenerativeModel('summarizeDossier', prompt, log);
}

export async function generateCrossVectorAnalysis(target: string, points: AnalysisPoint[], log: LogAiInteraction): Promise<CrossVectorAnalysisResponse> {
    const dossierText = points.map(p => `## ${p.category}\n${p.content}`).join('\n\n');
    const prompt = `Analyze the following OSINT data for "${target}". Identify connections, patterns, and contradictions across different data vectors (e.g., Digital, Financial, Professional). Formulate a log of your analytical process and then generate three distinct "Vector Reports", each focusing on a key finding or hypothesis derived from correlating the data.\n\nDossier:\n${dossierText}`;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            analysisLog: { type: Type.STRING },
            vectorReports: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        vectorName: { type: Type.STRING },
                        report: { type: Type.STRING }
                    },
                    required: ['vectorName', 'report']
                }
            }
        },
        required: ['analysisLog', 'vectorReports']
    };

    const responseJson = await callGenerativeModel('generateCrossVectorAnalysis', prompt, log, schema);
    return JSON.parse(responseJson);
}

export async function generateTargetProfile(target: string, points: AnalysisPoint[], log: LogAiInteraction): Promise<{ profile: TargetProfileData, graph: NetworkGraphData }> {
    const dossierText = points.map(p => `## ${p.category}\n${p.content}`).join('\n\n');
    const prompt = `Based on the provided OSINT dossier for "${target}", generate a comprehensive target profile and a network graph. The profile should summarize key attributes. The network graph should map relationships between the target and other identified entities (people, organizations, locations).\n\nDossier:\n${dossierText}`;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            profile: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    known_aliases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    locations: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { location: { type: Type.STRING }, context: { type: Type.STRING } }, required: ['location', 'context']} },
                    affiliations: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { organization: { type: Type.STRING }, role: { type: Type.STRING } }, required: ['organization', 'role'] } },
                    digital_footprint: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { type: { type: Type.STRING }, identifier: { type: Type.STRING } }, required: ['type', 'identifier'] } }
                },
                required: ['summary', 'known_aliases', 'locations', 'affiliations', 'digital_footprint']
            },
            graph: {
                type: Type.OBJECT,
                properties: {
                    nodes: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, group: { type: Type.STRING } }, required: ['id', 'group'] } },
                    links: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { source: { type: Type.STRING }, target: { type: Type.STRING }, label: { type: Type.STRING } }, required: ['source', 'target', 'label'] } }
                },
                required: ['nodes', 'links']
            }
        },
        required: ['profile', 'graph']
    };

    const responseJson = await callGenerativeModel('generateTargetProfile', prompt, log, schema);
    return JSON.parse(responseJson);
}

export async function generatePredictiveAnalysis(target: string, points: AnalysisPoint[], profile: TargetProfileData, log: LogAiInteraction): Promise<PredictiveAnalysisData> {
    const context = `Target: ${target}\nProfile: ${JSON.stringify(profile)}\nDossier: ${points.map(p => p.content).join('\n')}`;
    const prompt = `Given the following intelligence on the target, perform a predictive analysis. Identify the three most likely next actions, assess potential threats they pose, and provide strategic recommendations for monitoring or mitigation.\n\n${context}`;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            likely_next_actions: {
                type: Type.ARRAY, items: { type: Type.OBJECT, properties: { action: { type: Type.STRING }, confidence: { type: Type.STRING }, rationale: { type: Type.STRING } }, required: ['action', 'confidence', 'rationale'] }
            },
            identified_threats: {
                type: Type.ARRAY, items: { type: Type.OBJECT, properties: { threat: { type: Type.STRING }, severity: { type: Type.STRING }, indicators: { type: Type.STRING } }, required: ['threat', 'severity', 'indicators'] }
            },
            strategic_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['likely_next_actions', 'identified_threats', 'strategic_recommendations']
    };
    const responseJson = await callGenerativeModel('generatePredictiveAnalysis', prompt, log, schema);
    return JSON.parse(responseJson);
}

// =============================================
// Backend API Abstraction
// =============================================

/**
 * A generic helper to simulate making a backend API request.
 * In a real app, this would use fetch() to an actual API endpoint.
 * Here, it uses the Gemini model to role-play as the backend service,
 * generating a realistic JSON response based on the provided prompt and schema.
 */
async function makeApiRequest<T>(
    functionName: string, 
    apiRolePlayPrompt: string, 
    log: LogAiInteraction,
    schema: any
): Promise<T> {
    log({ functionName, prompt: apiRolePlayPrompt, response: "[API Request Dispatched...]" });
    try {
        const responseJson = await callGenerativeModel(functionName, apiRolePlayPrompt, log, schema);
        const data = JSON.parse(responseJson) as T;
        log({ functionName, prompt: `API Request for ${functionName}`, response: `SUCCESS: ${JSON.stringify(data)}` });
        return data;
    } catch (error) {
        console.error(`Error in ${functionName} API request:`, error);
        log({ functionName, prompt: `API Request for ${functionName}`, response: `ERROR: ${error}` });
        throw error;
    }
}

// =============================================
// Specialized Tool Functions (Now using API Abstraction)
// =============================================
export async function generateImageFromPrompt(prompt: string, log: LogAiInteraction): Promise<string | null> {
    try {
        const response = await ai.models.generateImages({
            model: imageModel,
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
            },
        });

        log({ functionName: 'generateImageFromPrompt', prompt, response: "[Image generated]" });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
        return null;
    } catch (error) {
        console.error("Error generating image:", error);
        log({ functionName: 'generateImageFromPrompt', prompt, response: `ERROR: ${error}` });
        throw error;
    }
}

export async function transcribeAudio(audioBase64: string, log: LogAiInteraction): Promise<{ transcription: string }> {
    const prompt = `You are a backend audio transcription service API. You have received an audio file for transcription. Generate a realistic, detailed transcription that includes keywords related to 'financial transaction', 'deadline', and a location named 'Geneva'. The output must be a JSON object with a single 'transcription' key.`;
    const schema = { type: Type.OBJECT, properties: { transcription: { type: Type.STRING } }, required: ['transcription']};
    return makeApiRequest<{ transcription: string }>('transcribeAudio', prompt, log, schema);
}


export async function performNlpTask(text: string, task: NlpTaskType, log: LogAiInteraction, targetLanguage: string = 'English'): Promise<NlpTaskResult> {
    let prompt = '';
    let schema: any = null;

    if (task === 'summarize') {
        prompt = `You are an NLP microservice. Summarize the following text:\n\n${text}`;
    } else if (task === 'translate') {
        prompt = `You are an NLP microservice. Translate the following text to ${targetLanguage}:\n\n${text}`;
    } else { // sentiment
        prompt = `You are an NLP microservice. Analyze the sentiment of the following text. Classify it as Positive, Negative, or Neutral and provide a confidence score from 0 to 1. \n\nText: "${text}"`;
        schema = {
            type: Type.OBJECT, properties: {
                sentiment: { type: Type.STRING, enum: ['Positive', 'Negative', 'Neutral'] },
                score: { type: Type.NUMBER }
            },
            required: ['sentiment', 'score']
        };
    }
    const response = await callGenerativeModel(`performNlpTask:${task}`, prompt, log, schema);
    return schema ? JSON.parse(response) : response;
}

export async function analyzeDocument(text: string, log: LogAiInteraction): Promise<DocumentAnalysisResult> {
    const prompt = `You are a document analysis API. Analyze the following text extracted from a document. Identify key fields, summarize the document's purpose, and flag any potential inconsistencies or red flags. \n\nDocument Text: \n"${text}"`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            analysis_summary: { type: Type.STRING },
            extracted_fields: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { field: { type: Type.STRING }, value: { type: Type.STRING }, confidence: { type: Type.STRING } }, required: ['field', 'value', 'confidence'] } },
            potential_flags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['analysis_summary', 'extracted_fields', 'potential_flags']
    };
    return makeApiRequest<DocumentAnalysisResult>('analyzeDocument', prompt, log, schema);
}

export async function querySwiftNetwork(query: string, log: LogAiInteraction): Promise<SwiftMessageAnalysis> {
    const prompt = `You are a SWIFT network gateway API. Generate a realistic but fictional SWIFT MT 103 message and a brief analysis based on the following query: "${query}". The sender and receiver should be plausible financial institutions. The remittance info should be relevant to the query.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            analysis_summary: { type: Type.STRING },
            raw_mt103_message: { type: Type.STRING },
            transaction_details: {
                type: Type.OBJECT,
                properties: { sender: { type: Type.STRING }, receiver: { type: Type.STRING }, amount: { type: Type.STRING }, value_date: { type: Type.STRING }, remittance_info: { type: Type.STRING } },
                required: ['sender', 'receiver', 'amount', 'value_date', 'remittance_info']
            }
        },
        required: ['analysis_summary', 'raw_mt103_message', 'transaction_details']
    };
     return makeApiRequest<SwiftMessageAnalysis>('querySwiftNetwork', prompt, log, schema);
}

export async function queryThreatIntel(indicator: string, type: ThreatIndicatorType, log: LogAiInteraction): Promise<ThreatIntelReport> {
    const prompt = `You are a threat intelligence platform API. Analyze the following indicator of compromise (IOC):\n\nIndicator: ${indicator}\nType: ${type}\n\nProvide a structured report including reputation, a summary, any associated threat actors, malware, and MITRE ATT&CK techniques. If no data exists, provide an 'UNKNOWN' reputation and state that it is not found in threat feeds.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            indicator: { type: Type.STRING },
            reputation: { type: Type.STRING },
            summary: { type: Type.STRING },
            threat_actors: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, known_campaigns: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ['name', 'known_campaigns'] } },
            associated_malware: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, type: { type: Type.STRING } }, required: ['name', 'type'] } },
            mitre_attack_techniques: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING } }, required: ['id', 'name'] } }
        },
        required: ['indicator', 'reputation', 'summary']
    };
    return makeApiRequest<ThreatIntelReport>('queryThreatIntel', prompt, log, schema);
}

export async function analyzeOnionService(onionAddress: string, log: LogAiInteraction): Promise<OnionServiceAnalysis> {
    const prompt = `You are a dark web analysis service API. You have performed a multimodal analysis of the onion service at "${onionAddress}". Generate a plausible classification (e.g., "Marketplace", "Forum", "Illegal Pornography"), a risk score (0-100), a summary, and explainability data (XAI). The XAI should include a simulated heatmap position for the image and attention keywords for the text.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            classification: { type: Type.STRING },
            risk_score: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            explainability: {
                type: Type.OBJECT,
                properties: {
                    image_analysis: { type: Type.OBJECT, properties: { heatmap_position: { type: Type.OBJECT, properties: { x: { type: Type.STRING }, y: { type: Type.STRING } }, required: ['x', 'y'] }, focus_areas: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ['heatmap_position', 'focus_areas'] },
                    text_analysis: { type: Type.OBJECT, properties: { text_content: { type: Type.STRING }, attention_keywords: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { word: { type: Type.STRING }, score: { type: Type.NUMBER } }, required: ['word', 'score'] } } }, required: ['text_content', 'attention_keywords'] }
                },
                required: ['image_analysis', 'text_analysis']
            }
        },
        required: ['classification', 'risk_score', 'summary', 'explainability']
    };
    return makeApiRequest<OnionServiceAnalysis>('analyzeOnionService', prompt, log, schema);
}

export async function runBrowseAiTask(robotId: string, originUrl: string, log: LogAiInteraction): Promise<BrowseAiTaskResult> {
    log({ functionName: 'runBrowseAiTask', prompt: `Starting task for robot ${robotId} on URL ${originUrl}`, response: "[API Request Dispatched...]" });

    // Step 1: Start the scraping task
    const startTaskResponse = await fetch(`${BROWSE_AI_BASE_URL}/robots/${robotId}/tasks`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${BROWSE_AI_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            inputParameters: { originUrl }
        })
    });

    if (!startTaskResponse.ok) {
        const errorBody = await startTaskResponse.json();
        const errorMessage = `Failed to start Browse.AI task: ${errorBody.messageCode || startTaskResponse.statusText}`;
        log({ functionName: 'runBrowseAiTask', prompt: `Start task for robot ${robotId}`, response: `ERROR: ${errorMessage}` });
        throw new Error(errorMessage);
    }

    const startTaskResult = await startTaskResponse.json();
    const taskId = startTaskResult.result?.id;

    if (!taskId) {
        throw new Error('Could not get task ID from Browse.AI response.');
    }
    
    log({ functionName: 'runBrowseAiTask', prompt: `Task started`, response: `Task ID: ${taskId}` });

    // Step 2: Poll for the result
    const MAX_POLLS = 20; // 20 polls * 3 seconds = 60 seconds timeout
    const POLL_INTERVAL = 3000; // 3 seconds

    for (let i = 0; i < MAX_POLLS; i++) {
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));

        const getTaskResponse = await fetch(`${BROWSE_AI_BASE_URL}/robots/${robotId}/tasks/${taskId}`, {
            headers: {
                'Authorization': `Bearer ${BROWSE_AI_API_KEY}`
            }
        });

        if (!getTaskResponse.ok) {
            console.error(`Polling failed with status: ${getTaskResponse.status}`);
            continue;
        }

        const taskResult = await getTaskResponse.json();
        const task = taskResult.result;

        if (task.status === 'successful') {
            log({ functionName: 'runBrowseAiTask', prompt: `Polling task ${taskId}`, response: 'SUCCESS' });
            return {
                capturedLists: task.capturedLists,
                capturedTexts: task.capturedTexts
            };
        }

        if (task.status === 'failed') {
            const errorMessage = task.userFriendlyError || 'Task failed without a specific error message.';
            log({ functionName: 'runBrowseAiTask', prompt: `Polling task ${taskId}`, response: `ERROR: ${errorMessage}` });
            throw new Error(`Browse.AI task failed: ${errorMessage}`);
        }
        
        log({ functionName: 'runBrowseAiTask', prompt: `Polling task ${taskId}`, response: `Status: ${task.status}` });
    }

    throw new Error('Browse.AI task timed out after 60 seconds.');
}


export async function browseWithAi(query: string, log: LogAiInteraction): Promise<{ text: string; sources: Source[] }> {
    const prompt = `Browse the web to answer the following query: "${query}". Provide a comprehensive answer and cite your sources.`;
    
    const response = await ai.models.generateContent({
        model: textModel,
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }]
        }
    });

    log({ functionName: 'browseWithAi', prompt, response: response.text });

    const sources: Source[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => chunk) ?? [];
    
    return {
        text: response.text,
        sources: sources,
    };
}