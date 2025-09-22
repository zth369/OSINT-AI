import React, { useState, useEffect, useCallback, useRef } from 'react';

// Component Imports
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchInput } from './components/SearchInput';
import { DossierDisplay } from './components/DossierDisplay';
import { HistorySidebar } from './components/HistorySidebar';
import { AlertDisplay, Alert } from './components/AlertDisplay';
import { Workspace } from './components/Workspace';


// Service & Utility Imports
import {
    getAnalysisForPoint,
    generateCrossVectorAnalysis,
    generateTargetProfile,
    generatePredictiveAnalysis,
    runBrowseAiTask as apiRunBrowseAiTask,
    AiLogEntry,
    LogAiInteraction,
    TargetProfileData,
    NetworkGraphData,
    PredictiveAnalysisData,
    BrowseAiTaskResult,
    browseWithAi,
} from './safety/services/geminiService';
import { COGNITIVE_ENGINES } from './utils/engines';
import { getHistory, saveHistory, clearHistory, HistoryItem, AnalysisPoint, CrossVectorAnalysisResponse as CvaResponse } from './utils/historyStorage';
import { getInProgress, saveInProgress, clearInProgress, InProgressState } from './utils/inProgressStorage';
import { clearCase, listEvidence, Evidence, generateDossierMarkdown, DossierData } from './safety/caseTrackerService';

// Main App Component
const App: React.FC = () => {
    // Core State
    const [target, setTarget] = useState('');
    const [inputValue, setInputValue] = useState('');
    const [analysisPoints, setAnalysisPoints] = useState<AnalysisPoint[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Derived State
    const [crossVectorAnalysis, setCrossVectorAnalysis] = useState<CvaResponse | null>(null);
    const [targetProfile, setTargetProfile] = useState<TargetProfileData | null>(null);
    const [networkGraphData, setNetworkGraphData] = useState<NetworkGraphData | null>(null);
    const [predictiveAnalysis, setPredictiveAnalysis] = useState<PredictiveAnalysisData | null>(null);
    
    // Loading State
    const [isAgencyLoading, setIsAgencyLoading] = useState(false);
    const [isProfileLoading, setIsProfileLoading] = useState(false);
    const [isPredictiveLoading, setIsPredictiveLoading] = useState(false);

    // UI State
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [isHistoryVisible, setIsHistoryVisible] = useState(false);
    const [selectedPipelines, setSelectedPipelines] = useState<string[]>(() => COGNITIVE_ENGINES.map(e => e.category));
    
    // Data & Logging
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [aiLog, setAiLog] = useState<AiLogEntry[]>([]);
    const [evidence, setEvidence] = useState<Evidence[]>([]);
    const [caseVersion, setCaseVersion] = useState(0); // Used to trigger updates in child components

    // Refs
    const alertIdCounter = useRef(0);
    const wasProfileLoading = useRef(false);

    // =============================================
    // Effects
    // =============================================
    useEffect(() => {
        setHistory(getHistory());
        const savedState = getInProgress();
        if (savedState) {
            restoreState(savedState);
        }
    }, []);

    useEffect(() => {
        if (target) {
            const stateToSave: InProgressState = {
                target,
                analysisPoints,
                crossVectorAnalysis,
                targetProfile,
                networkGraphData
            };
            saveInProgress(stateToSave);
        }
    }, [target, analysisPoints, crossVectorAnalysis, targetProfile, networkGraphData]);
    
    useEffect(() => {
        if (wasProfileLoading.current && !isProfileLoading && targetProfile) {
            // This means profile loading just finished, signifying end of main analysis
            handleAutoDownload();
        }
        wasProfileLoading.current = isProfileLoading;
    }, [isProfileLoading, targetProfile]);


    // =============================================
    // Core Logic
    // =============================================
    const handleAutoDownload = () => {
        if (!target || analysisPoints.length === 0) return;

        const dossierData: DossierData = {
            target,
            analysisPoints,
            crossVectorAnalysis,
            targetProfile,
            networkGraphData,
        };
        const text = generateDossierMarkdown(dossierData, {
            includeAnalysisPoints: true,
            includeCrossVector: true,
            includeProfile: true,
        });

        const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeTarget = target.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `osint-dossier-${safeTarget}-${Date.now()}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        addAlert(`Dossier for "${target}" has been downloaded.`);
    };

    const logAiInteraction = useCallback<LogAiInteraction>((entry) => {
        const newLogEntry: AiLogEntry = { ...entry, timestamp: Date.now() };
        setAiLog(prev => [...prev, newLogEntry]);
    }, []);

    const handleNewEvent = useCallback((eventAlerts?: string[]) => {
        setCaseVersion(v => v + 1); // Increment to trigger re-renders
        if (eventAlerts && eventAlerts.length > 0) {
            eventAlerts.forEach(addAlert);
        }
    }, []);

    const handleNewEvidence = useCallback(() => {
        setEvidence(listEvidence());
        setCaseVersion(v => v + 1);
    }, []);

    const addAlert = (message: string) => {
        const newAlert = { id: alertIdCounter.current++, message };
        setAlerts(prev => [...prev, newAlert]);
    };

    const dismissAlert = (id: number) => {
        setAlerts(prev => prev.filter(alert => alert.id !== id));
    };

    const handlePipelineToggle = (category: string) => {
        setSelectedPipelines(prev => 
            prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category]
        );
    };

    const resetState = () => {
        setTarget('');
        setInputValue('');
        setAnalysisPoints([]);
        setIsAnalyzing(false);
        setError(null);
        setCrossVectorAnalysis(null);
        setTargetProfile(null);
        setNetworkGraphData(null);
        setPredictiveAnalysis(null);
        setIsAgencyLoading(false);
        setIsProfileLoading(false);
        setIsPredictiveLoading(false);
        setAiLog([]);
        setEvidence([]);
        setCaseVersion(0);
        setSelectedPipelines(COGNITIVE_ENGINES.map(e => e.category)); // Reset to all selected
        clearInProgress();
        clearCase();
    };

    const startInvestigation = async (newTarget: string) => {
        if (!newTarget.trim() || isAnalyzing) return;
        
        resetState();
        setTarget(newTarget);
        setIsAnalyzing(true);
        setError(null);

        const enginesToRun = COGNITIVE_ENGINES.filter(engine => selectedPipelines.includes(engine.category));
        
        if (enginesToRun.length === 0) {
            setError("No analysis pipelines selected. Please select at least one Cognitive Engine to begin.");
            setIsAnalyzing(false);
            return;
        }

        const allPoints = enginesToRun.flatMap(engine =>
            engine.questions.map(question => ({
                category: engine.category,
                question,
                content: '',
                status: 'pending' as const,
                sources: []
            }))
        );

        setAnalysisPoints(allPoints);
        
        if (allPoints.length === 0) {
            postAnalysis(newTarget, []);
            setIsAnalyzing(false);
            return;
        }
        
        try {
            let finalPoints: AnalysisPoint[] = [];
            for (let i = 0; i < allPoints.length; i++) {
                const point = allPoints[i];
                
                setAnalysisPoints(prev => prev.map((p, idx) => idx === i ? { ...p, status: 'executing' } : p));
                
                let fullContent = '';
                const stream = getAnalysisForPoint(newTarget, point.question, logAiInteraction);
                
                for await (const chunk of stream) {
                    fullContent += chunk;
                    setAnalysisPoints(prev => {
                        finalPoints = prev.map((p, idx) => idx === i ? { ...p, content: fullContent } : p);
                        return finalPoints;
                    });
                }
                
                setAnalysisPoints(prev => {
                    finalPoints = prev.map((p, idx) => idx === i ? { ...p, status: 'complete' } : p);
                    return finalPoints;
                });
            }

            // Once all points are analyzed, trigger post-analysis
            postAnalysis(newTarget, finalPoints);

        } catch (err: any) {
            setError(`An error occurred during analysis: ${err.message}`);
            setAnalysisPoints(prev => prev.map(p => p.status === 'executing' ? { ...p, status: 'failed' } : p));
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const postAnalysis = async (currentTarget: string, finalPoints: AnalysisPoint[]) => {
        // CVA
        setIsAgencyLoading(true);
        try {
            const cvaResult = await generateCrossVectorAnalysis(currentTarget, finalPoints, logAiInteraction);
            setCrossVectorAnalysis(cvaResult);
        } catch (e) { console.error("CVA failed", e); }
        setIsAgencyLoading(false);

        // Profile Generation
        setIsProfileLoading(true);
        try {
            const { profile, graph } = await generateTargetProfile(currentTarget, finalPoints, logAiInteraction);
            setTargetProfile(profile);
            setNetworkGraphData(graph);
        } catch (e) { console.error("Profile gen failed", e); }
        setIsProfileLoading(false);
    };

    const engagePredictiveAnalysis = async () => {
        if (!target || !targetProfile || !analysisPoints.length) return;
        setIsPredictiveLoading(true);
        try {
            const prediction = await generatePredictiveAnalysis(target, analysisPoints, targetProfile, logAiInteraction);
            setPredictiveAnalysis(prediction);
        } catch (e) { console.error("Predictive analysis failed", e); }
        setIsPredictiveLoading(false);
    };

    const handleSearchSubmit = () => {
        startInvestigation(inputValue);
    };
    
    // =============================================
    // History Management
    // =============================================
    
    const restoreState = (state: InProgressState) => {
        resetState();
        setTarget(state.target);
        setAnalysisPoints(state.analysisPoints);
        setCrossVectorAnalysis(state.crossVectorAnalysis);
        setTargetProfile(state.targetProfile);
        setNetworkGraphData(state.networkGraphData);
    };

    const handleRestoreFromHistory = (id: string) => {
        addAlert("History restore is not fully implemented in this demo.");
        setIsHistoryVisible(false);
    };

    const handleClearHistory = () => {
        clearHistory();
        setHistory([]);
    };
    
    const runBrowseAiTask = async (robotId: string, originUrl: string): Promise<BrowseAiTaskResult | null> => {
        try {
            return await apiRunBrowseAiTask(robotId, originUrl, logAiInteraction);
        } catch (e) {
            console.error("Browse.AI task failed", e);
            return null;
        }
    };

    // =============================================
    // Render
    // =============================================
    return (
        <div className="bg-gray-900 text-green-300 h-screen font-mono flex flex-col overflow-hidden">
            <AlertDisplay alerts={alerts} onDismiss={dismissAlert} />
            <HistorySidebar
                isVisible={isHistoryVisible}
                history={history}
                onClose={() => setIsHistoryVisible(false)}
                onRestore={handleRestoreFromHistory}
                onClear={handleClearHistory}
            />
            
            <div className="p-4 md:p-6 flex flex-col flex-grow min-h-0">
                <Header />

                <main className="flex-grow container mx-auto max-w-7xl overflow-hidden flex flex-col">
                    {target ? (
                        <Workspace
                            target={target}
                            analysisPoints={analysisPoints}
                            isAnalyzing={isAnalyzing}
                            crossVectorAnalysis={crossVectorAnalysis}
                            isAgencyLoading={isAgencyLoading}
                            targetProfile={targetProfile}
                            isProfileLoading={isProfileLoading}
                            networkGraphData={networkGraphData}
                            predictiveAnalysis={predictiveAnalysis}
                            isPredictiveLoading={isPredictiveLoading}
                            onEngagePredictiveAnalysis={engagePredictiveAnalysis}
                            logAiInteraction={logAiInteraction}
                            aiLog={aiLog}
                            caseVersion={caseVersion}
                            onNewEvent={handleNewEvent}
                            evidence={evidence}
                            onNewEvidence={handleNewEvidence}
                            onRunBrowseAiTask={runBrowseAiTask}
                            onBrowseWithAi={browseWithAi}
                            selectedPipelines={selectedPipelines}
                            onPipelineToggle={handlePipelineToggle}
                        />
                    ) : (
                        <div className="flex-grow flex flex-col justify-center items-center">
                            <DossierDisplay analysisPoints={[]} target="" isStreaming={false} error={error} />
                            <div className="mt-4 text-center text-green-500">
                                <button onClick={() => setIsHistoryVisible(true)} className="text-sm underline hover:text-white">
                                    [ACCESS ARCHIVES]
                                </button>
                            </div>
                        </div>
                    )}
                </main>
                
                <div className="flex-shrink-0 mt-4">
                    <div className="container mx-auto max-w-4xl">
                        <SearchInput
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onSubmit={handleSearchSubmit}
                            disabled={isAnalyzing}
                        />
                    </div>
                </div>
            </div>
            
            <Footer />
        </div>
    );
};

export default App;