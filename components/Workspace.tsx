import React, { useState, useCallback, useRef, useEffect } from 'react';
import { AnalysisPoint, CrossVectorAnalysisResponse, Source } from '../utils/historyStorage';
import { 
    AiLogEntry, 
    TargetProfileData, 
    NetworkGraphData, 
    analyzeDocument, 
    querySwiftNetwork, 
    queryThreatIntel, 
    analyzeOnionService, 
    transcribeAudio, 
    performNlpTask,
    BrowseAiTaskResult,
    generateImageFromPrompt,
    PredictiveAnalysisData
} from '../safety/services/geminiService';
import { Evidence, addEvidence, addEvent } from '../safety/caseTrackerService';

import { CognitiveEnginePanel } from './CognitiveEnginePanel';
import { SafetyPanel } from './SafetyPanel';
import { AiEngineSelectorPanel } from './AiEngineSelectorPanel';
import { EventLogPanel } from './EventLogPanel';
import { EvidenceVaultPanel } from './EvidenceVaultPanel';
import { Timeline } from './Timeline';
import { ToolIntegrationPanel } from './ToolIntegrationPanel';
import { DeveloperPanel } from './DeveloperPanel';
import { CameraFeedPanel } from './CameraFeedPanel';
import { AudioSurveillancePanel } from './AudioSurveillancePanel';
import { ImageGenerationPanel } from './ImageGenerationPanel';
import { TranscriptionPanel } from './TranscriptionPanel';
import { HuggingFacePanel } from './HuggingFacePanel';
import { DocumentAnalysisPanel } from './DocumentAnalysisPanel';
import { SwiftApiChannelPanel } from './SwiftApiChannelPanel';
import { ThreatIntelPanel } from './ThreatIntelPanel';
import { OnionServiceAnalysisPanel } from './OnionServiceAnalysisPanel';
import { BrowseAiPanel } from './BrowseAiPanel';
import { InternetQueryPanel } from './InternetQueryPanel';
import { Tool } from '../utils/tools';

import { DossierDisplay } from './DossierDisplay';
import { AgencyDisplay } from './AgencyDisplay';
import { TargetProfile } from './TargetProfile';
import { PredictiveAnalysisPanel } from './PredictiveAnalysisPanel';

interface WorkspaceProps {
    target: string;
    analysisPoints: AnalysisPoint[];
    crossVectorAnalysis: CrossVectorAnalysisResponse | null;
    targetProfile: TargetProfileData | null;
    networkGraphData: NetworkGraphData | null;
    isAnalyzing: boolean;
    logAiInteraction: (entry: Omit<AiLogEntry, 'timestamp'>) => void;
    aiLog: AiLogEntry[];
    caseVersion: number;
    onNewEvent: (alerts?: string[]) => void;
    evidence: Evidence[];
    onNewEvidence: () => void;
    onRunBrowseAiTask: (robotId: string, originUrl: string) => Promise<BrowseAiTaskResult | null>;
    predictiveAnalysis: PredictiveAnalysisData | null;
    isAgencyLoading: boolean;
    isProfileLoading: boolean;
    isPredictiveLoading: boolean;
    onEngagePredictiveAnalysis: () => void;
    onBrowseWithAi: (query: string, log: (entry: Omit<AiLogEntry, 'timestamp'>) => void) => Promise<{ text: string; sources: Source[] }>;
    selectedPipelines: string[];
    onPipelineToggle: (category: string) => void;
}

type Tab = 'System' | 'Evidence' | 'AI Tools' | 'Surveillance';

export const Workspace: React.FC<WorkspaceProps> = (props) => {
    const [activeTab, setActiveTab] = useState<Tab>('System');
    const [activeEngineId, setActiveEngineId] = useState('standard-v1');
    const [activatedTools, setActivatedTools] = useState<string[]>([]);
    
    const mainContentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const node = mainContentRef.current;
        if (node) {
            // Only auto-scroll if the user is already near the bottom of the content
            const isNearBottom = node.scrollHeight - node.scrollTop < node.clientHeight + 300;
            if (isNearBottom) {
                node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
            }
        }
    }, [
        props.analysisPoints, 
        props.crossVectorAnalysis, 
        props.targetProfile, 
        props.predictiveAnalysis
    ]);

    const handleActivateTool = (tool: Tool) => {
        setActivatedTools(prev => [...prev, tool.id]);
        addEvent({
            type: 'SYSTEM_ALERT',
            actor: 'system',
            title: 'Module Activated',
            details: `Analysis module '${tool.name}' is now active.`
        });
        props.onNewEvent();
    };

    const handleSnapshot = (imageData: string) => {
        addEvidence({
            dataType: 'image',
            title: 'Camera Snapshot',
            details: 'Live snapshot captured via surveillance module.',
            base64Data: imageData,
        });
        props.onNewEvidence();
    };
    
    const handleAudioCapture = useCallback(async () => {
        try {
            const result = await transcribeAudio('placeholder', props.logAiInteraction);
            addEvidence({
                dataType: 'audio',
                title: 'Transcribed Audio Snippet',
                details: result.transcription
            });
            props.onNewEvidence();
        } catch(e) {
            console.error(e);
        }
    }, [props.logAiInteraction, props.onNewEvidence]);

    const handleBrowseQuery = async (query: string) => {
        try {
            return await props.onBrowseWithAi(query, props.logAiInteraction);
        } catch (e) {
            console.error("Internet Query failed", e);
            return null;
        }
    };

    if (!props.target) {
        return null; 
    }
    
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Evidence':
                return (
                    <div className="space-y-4">
                        <EventLogPanel onNewEvent={props.onNewEvent} version={props.caseVersion} />
                        <EvidenceVaultPanel evidence={props.evidence} version={props.caseVersion} />
                        <Timeline version={props.caseVersion} />
                    </div>
                );
            case 'AI Tools':
                return (
                    <div className="space-y-4">
                        <InternetQueryPanel onQuery={handleBrowseQuery} />
                        <ImageGenerationPanel onNewEvidence={props.onNewEvidence} logAiInteraction={props.logAiInteraction} />
                        <TranscriptionPanel onNewEvidence={props.onNewEvidence} logAiInteraction={props.logAiInteraction} />
                        <HuggingFacePanel onNewEvidence={props.onNewEvidence} logAiInteraction={props.logAiInteraction} />
                        <DocumentAnalysisPanel onAnalyze={(text) => analyzeDocument(text, props.logAiInteraction)} />
                        <SwiftApiChannelPanel onQuery={(query) => querySwiftNetwork(query, props.logAiInteraction)} />
                        <OnionServiceAnalysisPanel onAnalyze={(address) => analyzeOnionService(address, props.logAiInteraction)} />
                        <BrowseAiPanel onRunTask={props.onRunBrowseAiTask} />
                        <ThreatIntelPanel onQuery={(indicator, type) => queryThreatIntel(indicator, type, props.logAiInteraction)} />
                    </div>
                );
            case 'Surveillance':
                return (
                     <div className="space-y-4">
                        <CameraFeedPanel onSnapshot={handleSnapshot} />
                        <AudioSurveillancePanel onCapture={handleAudioCapture} />
                     </div>
                );
            case 'System':
            default:
                return (
                    <div className="space-y-4">
                        <AiEngineSelectorPanel activeEngineId={activeEngineId} onEngineChange={setActiveEngineId} disabled={props.isAnalyzing} />
                        <CognitiveEnginePanel 
                            analysisPoints={props.analysisPoints} 
                            isAnalyzing={props.isAnalyzing}
                            selectedPipelines={props.selectedPipelines}
                            onPipelineToggle={props.onPipelineToggle}
                        />
                        <DeveloperPanel log={props.aiLog} />
                    </div>
                );
        }
    }
    
    return (
        <div className="mt-4 flex-grow flex flex-col lg:flex-row gap-6 min-h-0">
            {/* Main Content Column */}
            <div className="lg:w-2/3 order-2 lg:order-1 flex flex-col min-h-0">
                <div ref={mainContentRef} className="flex-grow overflow-y-auto pr-2">
                     <div className="space-y-4 pb-4">
                        <DossierDisplay analysisPoints={props.analysisPoints} target={props.target} isStreaming={props.isAnalyzing} error={null} />
                        <AgencyDisplay analysisLog={props.crossVectorAnalysis?.analysisLog || null} vectorReports={props.crossVectorAnalysis?.vectorReports || []} isLoading={props.isAgencyLoading}/>
                        <TargetProfile profile={props.targetProfile} networkGraphData={props.networkGraphData} isLoading={props.isProfileLoading} />
                        <PredictiveAnalysisPanel analysis={props.predictiveAnalysis} isLoading={props.isPredictiveLoading} isEnabled={!!props.targetProfile} onEngage={props.onEngagePredictiveAnalysis} />
                     </div>
                </div>
            </div>

            {/* Right Tools Column */}
            <div className="lg:w-1/3 order-1 lg:order-2 flex flex-col min-h-0">
                <div className="bg-black/30 border border-green-700/30 rounded-md p-1 flex justify-around flex-shrink-0">
                   {(['System', 'Evidence', 'AI Tools', 'Surveillance'] as Tab[]).map(tab => (
                       <button
                           key={tab}
                           onClick={() => setActiveTab(tab)}
                           className={`w-full text-center text-sm px-2 py-1.5 rounded-md transition-colors duration-300 ${activeTab === tab ? 'bg-green-700/50 text-white shadow-md' : 'text-green-400 hover:bg-green-800/30'}`}
                       >
                           {tab}
                       </button>
                   ))}
                </div>
                <div className="mt-4 flex-grow overflow-y-auto pr-2">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};