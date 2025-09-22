// FIX: Removed Source from @google/genai import as it's not an exported member.
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
// FIX: Imported Source from local definition to be used with grounding.
import { AnalysisPoint, CrossVectorAnalysisResponse, VectorReport, Source } from "../../utils/historyStorage";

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

export interface GovernmentRecord {
    agency_name: string;
    record_type: string;
    summary: string;
    date_of_record: string;
    source_url: string;
    associated_persons: { name: string; role: string; }[];
    associated_entities: { name: string; relationship: string; }[];
}


// =============================================
// AI Service Initialization
// =============================================

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
        const config: { responseMimeType?: string; responseSchema?: any } = {};
        if (schema) {
            config.responseMimeType = "application/json";
            config.responseSchema = schema;
        }

        const response = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
            ...(Object.keys(config).length > 0 && { config }),
        });
        
        const responseText = response.text;
        if (!responseText) {
             throw new Error("Model returned an empty response.");
        }
        log({ functionName, prompt, response: responseText });
        return responseText;
    } catch (e: any) {
        console.error(`Error in ${functionName}:`, e);
        const errorMessage = `AI model call failed: ${e.message}`;
        log({ functionName, prompt, response: errorMessage });
        throw new Error(errorMessage);
    }
}

export async function* getAnalysisForPoint(
    target: string,
    question: string,
    log: LogAiInteraction
): AsyncGenerator<string, void, unknown> {
    const prompt = `Regarding the target entity "${target}", perform a detailed OSINT analysis focusing on the following question: "${question}". Synthesize available open-source information into a comprehensive, well-structured response. Prioritize accuracy and verifiable data points where possible.`;
    try {
        const stream = await ai.models.generateContentStream({
            model: textModel,
            contents: prompt,
        });

        let fullResponse = '';
        for await (const chunk of stream) {
            const chunkText = chunk.text;
            if (chunkText) {
                fullResponse += chunkText;
                yield chunkText;
            }
        }
        log({ functionName: 'getAnalysisForPoint', prompt, response: fullResponse });

    } catch (e: any) {
        console.error('Error in getAnalysisForPoint stream:', e);
        const errorMessage = `AI model stream failed: ${e.message}`;
        log({ functionName: 'getAnalysisForPoint', prompt, response: errorMessage });
        yield `\n[ERROR: Analysis for this point failed. Reason: ${e.message}]`;
    }
}

export async function generateCrossVectorAnalysis(
    target: string,
    analysisPoints: AnalysisPoint[],
    log: LogAiInteraction
): Promise<CrossVectorAnalysisResponse> {
    const analysisData = analysisPoints.map(p => `Category: ${p.category}\nQuestion: ${p.question}\nAnswer: ${p.content}`).join('\n\n');
    const prompt = `
        As an expert intelligence analyst, review the following collected data points for the target "${target}".
        Identify connections, contradictions, and emergent patterns across the different information vectors.
        Generate a concise analysis log summarizing your core findings and then create 2-3 detailed vector reports on the most significant findings (e.g., "Financial Irregularities", "Hidden Network Connections").

        COLLECTED DATA:
        ${analysisData}

        Respond ONLY with the specified JSON object.
    `;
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
                        report: { type: Type.STRING },
                    },
                    required: ['vectorName', 'report'],
                }
            }
        },
        required: ['analysisLog', 'vectorReports']
    };
    const result = await callGenerativeModel('generateCrossVectorAnalysis', prompt, log, schema);
    return JSON.parse(result);
}

export async function generateTargetProfile(
    target: string,
    analysisPoints: AnalysisPoint[],
    log: LogAiInteraction
): Promise<{ profile: TargetProfileData, graph: NetworkGraphData }> {
    const analysisData = analysisPoints.map(p => p.content).join('\n\n');
    const prompt = `Analyze the following OSINT data for "${target}". Generate a comprehensive target profile and a network graph of associated entities.

    OSINT DATA:
    ${analysisData}
    
    The network graph should include people, organizations, and key digital assets as nodes. Use categories like 'Person', 'Organization', 'Website', 'Social Media' for node groups. Describe the relationship between nodes in the link labels.
    
    Respond ONLY with the specified JSON object.
    `;
    const schema = {
        type: Type.OBJECT,
        properties: {
            profile: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    known_aliases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    locations: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                location: { type: Type.STRING },
                                context: { type: Type.STRING }
                            },
                             required: ['location', 'context']
                        }
                    },
                    affiliations: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                organization: { type: Type.STRING },
                                role: { type: Type.STRING }
                            },
                            required: ['organization', 'role']
                        }
                    },
                    digital_footprint: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                type: { type: Type.STRING },
                                identifier: { type: Type.STRING }
                            },
                            required: ['type', 'identifier']
                        }
                    }
                },
                required: ['summary', 'known_aliases', 'locations', 'affiliations', 'digital_footprint']
            },
            graph: {
                type: Type.OBJECT,
                properties: {
                    nodes: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING },
                                group: { type: Type.STRING }
                            },
                            required: ['id', 'group']
                        }
                    },
                    links: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                source: { type: Type.STRING },
                                target: { type: Type.STRING },
                                label: { type: Type.STRING }
                            },
                             required: ['source', 'target', 'label']
                        }
                    }
                },
                required: ['nodes', 'links']
            }
        },
        required: ['profile', 'graph']
    };
    const result = await callGenerativeModel('generateTargetProfile', prompt, log, schema);
    return JSON.parse(result);
}

export async function generatePredictiveAnalysis(
    target: string,
    analysisPoints: AnalysisPoint[],
    targetProfile: TargetProfileData,
    log: LogAiInteraction
): Promise<PredictiveAnalysisData> {
    const context = `
        Target: ${target}
        Profile Summary: ${targetProfile.summary}
        Collected Intel: ${analysisPoints.map(p => p.content).join('\n---\n')}
    `;
    const prompt = `Based on the provided intelligence profile, generate a predictive analysis. Forecast likely next actions, identify potential threats, and provide strategic recommendations.
    
    CONTEXT:
    ${context}
    
    Respond ONLY with the specified JSON object.`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            likely_next_actions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        action: { type: Type.STRING },
                        confidence: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                        rationale: { type: Type.STRING }
                    },
                    required: ['action', 'confidence', 'rationale']
                }
            },
            identified_threats: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        threat: { type: Type.STRING },
                        severity: { type: Type.STRING, enum: ['Critical', 'High', 'Medium', 'Low'] },
                        indicators: { type: Type.STRING }
                    },
                    required: ['threat', 'severity', 'indicators']
                }
            },
            strategic_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['likely_next_actions', 'identified_threats', 'strategic_recommendations']
    };
    const result = await callGenerativeModel('generatePredictiveAnalysis', prompt, log, schema);
    return JSON.parse(result);
}

export async function analyzeDocument(text: string, log: LogAiInteraction): Promise<DocumentAnalysisResult | null> {
    const prompt = `Analyze the following document text. Provide a summary, extract key fields, and identify any potential flags or inconsistencies.
    DOCUMENT TEXT:
    ---
    ${text}
    ---
    Respond ONLY with the specified JSON object.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            analysis_summary: { type: Type.STRING },
            extracted_fields: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        field: { type: Type.STRING },
                        value: { type: Type.STRING },
                        confidence: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
                    },
                    required: ['field', 'value', 'confidence']
                }
            },
            potential_flags: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        required: ['analysis_summary', 'extracted_fields', 'potential_flags']
    };
    const result = await callGenerativeModel('analyzeDocument', prompt, log, schema);
    return JSON.parse(result);
}

export async function querySwiftNetwork(query: string, log: LogAiInteraction): Promise<SwiftMessageAnalysis | null> {
    // This is a simulation. A real implementation would use a SWIFT API.
    const prompt = `Simulate a SWIFT network query for: "${query}". Generate a realistic-looking raw MT 103 message and a summary of the transaction details based on the query.
    Respond ONLY with the specified JSON object.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            analysis_summary: { type: Type.STRING },
            raw_mt103_message: { type: Type.STRING },
            transaction_details: {
                type: Type.OBJECT,
                properties: {
                    sender: { type: Type.STRING },
                    receiver: { type: Type.STRING },
                    amount: { type: Type.STRING },
                    value_date: { type: Type.STRING },
                    remittance_info: { type: Type.STRING }
                },
                required: ['sender', 'receiver', 'amount', 'value_date', 'remittance_info']
            }
        },
        required: ['analysis_summary', 'raw_mt103_message', 'transaction_details']
    };
    const result = await callGenerativeModel('querySwiftNetwork', prompt, log, schema);
    return JSON.parse(result);
}

export async function queryThreatIntel(indicator: string, type: ThreatIndicatorType, log: LogAiInteraction): Promise<ThreatIntelReport | null> {
    const prompt = `Simulate a threat intelligence report for the ${type} indicator: "${indicator}". Provide a reputation, summary, and associated threat actors, malware, and MITRE ATT&CK techniques.
    Respond ONLY with the specified JSON object.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            indicator: { type: Type.STRING },
            reputation: { type: Type.STRING, enum: ['MALICIOUS', 'SUSPICIOUS', 'UNKNOWN', 'CLEAN'] },
            summary: { type: Type.STRING },
            threat_actors: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        known_campaigns: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ['name', 'known_campaigns']
                }
            },
            associated_malware: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        type: { type: Type.STRING }
                    },
                    required: ['name', 'type']
                }
            },
            mitre_attack_techniques: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING }
                    },
                    required: ['id', 'name']
                }
            }
        },
        required: ['indicator', 'reputation', 'summary', 'threat_actors', 'associated_malware', 'mitre_attack_techniques']
    };
    const result = await callGenerativeModel('queryThreatIntel', prompt, log, schema);
    return JSON.parse(result);
}

export async function analyzeOnionService(address: string, log: LogAiInteraction): Promise<OnionServiceAnalysis | null> {
    const prompt = `Simulate a multimodal analysis of the onion service at "${address}". Based on a hypothetical screenshot and text content, classify the service, provide a risk score, and an explainability report.
    For the explainability, provide a sample text and identify keywords with attention scores. Also provide a heatmap position (e.g., "50% 30%") and focus areas from the image.
    Respond ONLY with the specified JSON object.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            classification: { type: Type.STRING },
            risk_score: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            explainability: {
                type: Type.OBJECT,
                properties: {
                    image_analysis: {
                        type: Type.OBJECT,
                        properties: {
                            heatmap_position: {
                                type: Type.OBJECT,
                                properties: {
                                    x: { type: Type.STRING },
                                    y: { type: Type.STRING }
                                },
                                required: ['x', 'y']
                            },
                            focus_areas: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ['heatmap_position', 'focus_areas']
                    },
                    text_analysis: {
                        type: Type.OBJECT,
                        properties: {
                            text_content: { type: Type.STRING },
                            attention_keywords: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        word: { type: Type.STRING },
                                        score: { type: Type.NUMBER }
                                    },
                                    required: ['word', 'score']
                                }
                            }
                        },
                        required: ['text_content', 'attention_keywords']
                    }
                },
                required: ['image_analysis', 'text_analysis']
            }
        },
        required: ['classification', 'risk_score', 'summary', 'explainability']
    };
    const result = await callGenerativeModel('analyzeOnionService', prompt, log, schema);
    return JSON.parse(result);
}

export async function transcribeAudio(audioBase64: string, log: LogAiInteraction): Promise<{ transcription: string }> {
    // This is a simulation as direct audio transcription models are not specified in the guidelines for this context.
    const prompt = "Simulate the transcription of an audio file. The user has captured a snippet of a conversation. Provide a realistic-sounding but fictional transcription of a brief, clandestine meeting.";
    const result = await callGenerativeModel('transcribeAudio', prompt, log);
    return { transcription: result };
}

export async function performNlpTask(text: string, task: NlpTaskType, log: LogAiInteraction, targetLanguage: string = 'English'): Promise<NlpTaskResult> {
    let prompt = '';
    let schema: any = null;

    switch (task) {
        case 'summarize':
            prompt = `Summarize the following text:\n\n${text}`;
            break;
        case 'translate':
            prompt = `Translate the following text to ${targetLanguage}:\n\n${text}`;
            break;
        case 'sentiment':
            prompt = `Analyze the sentiment of the following text. Respond ONLY with the specified JSON object.\n\n${text}`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    sentiment: { type: Type.STRING, enum: ['Positive', 'Negative', 'Neutral'] },
                    score: { type: Type.NUMBER, description: "Confidence score between 0 and 1" }
                },
                required: ['sentiment', 'score']
            };
            break;
    }

    const result = await callGenerativeModel('performNlpTask', prompt, log, schema);
    return schema ? JSON.parse(result) : result;
}

export async function generateImageFromPrompt(prompt: string, log: LogAiInteraction): Promise<string | null> {
    try {
        const response = await ai.models.generateImages({
            model: imageModel,
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
            },
        });
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        log({functionName: 'generateImageFromPrompt', prompt, response: '[IMAGE_DATA]'});
        return imageUrl;
    } catch (e: any) {
        log({functionName: 'generateImageFromPrompt', prompt, response: e.message});
        throw e;
    }
}

export async function runBrowseAiTask(robotId: string, originUrl: string, log: LogAiInteraction): Promise<BrowseAiTaskResult | null> {
    // This calls the external Browse.AI service and is not part of Gemini.
    // It's a mock implementation for demonstration.
    log({ functionName: 'runBrowseAiTask', prompt: `Robot: ${robotId}, URL: ${originUrl}`, response: '[SIMULATED_BROWSE_AI_CALL]' });
    await new Promise(res => setTimeout(res, 2000)); // Simulate network delay
    return {
        capturedLists: {
            "Simulated Results": [
                { "column1": "Data A", "column2": "Data B" },
                { "column1": "Data C", "column2": "Data D" },
            ]
        },
        capturedTexts: {
            "Simulated Text": "This is a sample text scraped from the target page."
        }
    };
}

export async function browseWithAi(query: string, log: LogAiInteraction): Promise<{ text: string; sources: Source[] }> {
     try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: query,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        const text = response.text;
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources: Source[] = groundingChunks.map((chunk: any) => chunk.web).filter(Boolean);
        
        log({ functionName: 'browseWithAi', prompt: query, response: text });
        return { text, sources };
    } catch (e: any) {
        log({ functionName: 'browseWithAi', prompt: query, response: e.message });
        throw e;
    }
}