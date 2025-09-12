import React from 'react';
import { TargetProfileData, NetworkGraphData } from '../safety/services/geminiService';
import { NetworkGraph } from './NetworkGraph';

interface TargetProfileProps {
  profile: TargetProfileData | null;
  networkGraphData: NetworkGraphData | null;
  isLoading: boolean;
}

const ProfileSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-4">
        <h3 className="text-lg font-bold text-green-400 border-b border-green-500/30 pb-1 mb-2">
            // {title}
        </h3>
        <div className="pl-2">
            {children}
        </div>
    </div>
);

export const TargetProfile: React.FC<TargetProfileProps> = ({ profile, networkGraphData, isLoading }) => {
  if (isLoading) {
    return (
        <div className="mt-6 border-t-2 border-green-500/30 pt-4 animate-fade-in text-center">
            <h2 className="text-xl font-bold text-green-400 mb-2 animate-pulse">// FINALIZING INTEL //</h2>
            <p className="text-green-500">[GENERATING PROFILE & NETWORK TOPOLOGY... STANDBY]</p>
        </div>
    );
  }
  
  if (!profile) return null;

  return (
    <div className="mt-6 border-t-2 border-green-500/30 pt-4 animate-fade-in">
        <h2 className="text-xl font-bold text-center text-green-400 mb-4">// COMPREHENSIVE TARGET PROFILE //</h2>
        
        <div className="bg-black/40 p-4 border border-green-500/20 rounded-md">
            <ProfileSection title="PROFILE SUMMARY">
                <p className="text-green-300 whitespace-pre-wrap">{profile.summary || 'No summary available.'}</p>
            </ProfileSection>
            
            {profile.known_aliases && profile.known_aliases.length > 0 && (
                <ProfileSection title="KNOWN ALIASES">
                    <div className="flex flex-wrap gap-2">
                        {profile.known_aliases.map((alias, index) => (
                            <span key={index} className="bg-green-900/50 text-green-200 text-xs font-semibold px-2.5 py-1 rounded border border-green-700/50">
                                {alias}
                            </span>
                        ))}
                    </div>
                </ProfileSection>
            )}

            {networkGraphData && (networkGraphData.nodes.length > 1 || networkGraphData.links.length > 0) && (
                <ProfileSection title="NETWORK TOPOLOGY">
                    <NetworkGraph data={networkGraphData} />
                </ProfileSection>
            )}

            {profile.digital_footprint && profile.digital_footprint.length > 0 && (
                <ProfileSection title="DIGITAL FOOTPRINT">
                    <ul className="list-none space-y-1">
                        {profile.digital_footprint.map((item, index) => (
                           <li key={index} className="text-green-300">
                                <span className="font-bold text-green-400">{item.type}:</span> {item.identifier}
                           </li>
                        ))}
                    </ul>
                </ProfileSection>
            )}

            {profile.locations && profile.locations.length > 0 && (
                 <ProfileSection title="ASSOCIATED LOCATIONS">
                     <ul className="list-none space-y-2">
                         {profile.locations.map((item, index) => (
                            <li key={index} className="text-green-300">
                                <p className="font-bold text-green-400">{item.location}</p>
                                <p className="text-xs text-green-400/80 pl-2 border-l border-green-700/50 ml-1">Context: {item.context}</p>
                            </li>
                         ))}
                     </ul>
                 </ProfileSection>
            )}

            {profile.affiliations && profile.affiliations.length > 0 && (
                <ProfileSection title="AFFILIATIONS">
                    <ul className="list-none space-y-2">
                        {profile.affiliations.map((item, index) => (
                           <li key={index} className="text-green-300">
                               <p className="font-bold text-green-400">{item.organization}</p>
                               <p className="text-xs text-green-400/80 pl-2 border-l border-green-700/50 ml-1">Role: {item.role}</p>
                           </li>
                        ))}
                    </ul>
                </ProfileSection>
            )}
        </div>
    </div>
  );
};