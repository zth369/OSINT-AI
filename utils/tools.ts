


// FIX: Replaced placeholder content with a concrete implementation of tools.
export interface Tool {
    id: string;
    name: string;
    description: string;
    category: string;
}

export const availableTools: Tool[] = [
    // Open Source Intelligence (OSINT)
    { id: 'osint-1', name: 'Public Records Aggregator', description: 'Collates data from public government and legal databases.', category: 'OSINT' },
    { id: 'osint-2', name: 'Social Media Scraper', description: 'Extracts public information from various social media platforms.', category: 'OSINT' },
    { id: 'osint-3', name: 'Corporate Registry Search', description: 'Queries international business and corporate registration databases.', category: 'OSINT' },
    { id: 'osint-4', name: 'Domain & WHOIS History', description: 'Analyzes historical ownership and DNS records for web domains.', category: 'OSINT' },
    { id: 'osint-5', name: 'Code Repository Scanner', description: 'Scans public code repositories for commits, credentials, or mentions.', category: 'OSINT' },

    // Network Intelligence (NETINT)
    { id: 'netint-1', name: 'IP Geolocation & ASN Analysis', description: 'Identifies physical location and network provider of IP addresses.', category: 'NETINT' },
    { id: 'netint-2', name: 'Port Scan & Service Enumerator', description: 'Probes network endpoints for open ports and running services.', category: 'NETINT' },
    { id: 'netint-3', name: 'Passive DNS Replicator', description: 'Reconstructs DNS history to map domain-IP relationships over time.', category: 'NETINT' },
    { id: 'netint-4', name: 'SSL/TLS Certificate Analyzer', description: 'Scrutinizes SSL/TLS certificate transparency logs for related infrastructure.', category: 'NETINT' },
    { id: 'netint-5', name: 'Network Traffic Flow Correlator', description: 'Analyzes patterns in network traffic data to identify communication links.', category: 'NETINT' },
    { id: 'netint-6', name: 'FOFA Cyberspace Asset Search', description: 'Identify and catalog internet-facing assets based on specific signatures.', category: 'NETINT' },
    { id: 'netint-7', name: 'LeakIX Compromised System Scan', description: 'Query for exposed services and vulnerabilities indexed on public servers.', category: 'NETINT' },
    { id: 'threatint-1', name: 'Threat Intelligence Feed', description: 'Queries databases of known malicious indicators (IPs, domains, hashes).', category: 'NETINT' },

    // Financial Intelligence (FININT)
    { id: 'finint-1', name: 'Cryptocurrency Transaction Tracer', description: 'Follows cryptocurrency flows across public blockchains.', category: 'FININT' },
    { id: 'finint-2', name: 'SWIFT/BIC Code Analyzer', description: 'Validates and cross-references SWIFT/BIC codes to identify financial institutions.', category: 'FININT' },
    { id: 'finint-3', name: 'Offshore Leaks Database Search', description: 'Queries publicly available offshore financial leak databases.', category: 'FININT' },
    { id: 'finint-4', name: 'Public Procurement Data Miner', description: 'Scans government procurement databases for contract awards and company links.', category: 'FININT' },
    { id: 'finint-5', name: 'Financial Messaging Pattern Detector', description: 'Scans public data for patterns indicative of SWIFT messaging.', category: 'FININT' },

    // Geospatial Intelligence (GEOINT)
    { id: 'geoint-1', name: 'Satellite Imagery Analysis', description: 'Analyzes historical and recent satellite imagery for changes and objects of interest.', category: 'GEOINT' },
    { id: 'geoint-2', name: 'EXIF Data Extractor', description: 'Pulls geolocation and device data from image and video metadata.', category: 'GEOINT' },
    { id: 'geoint-3', name: 'Shipping & Flight Manifest Tracker', description: 'Monitors public AIS and ADS-B data for vessel and aircraft movements.', category: 'GEOINT' },
    { id: 'geoint-4', name: 'Wireless Signal Triangulator', description: 'Estimates device location based on public Wi-Fi and cell tower data.', category: 'GEOINT' },

    // Image & Video Intelligence (IMINT)
    { id: 'imint-1', name: 'Facial Recognition Cross-Matcher', description: 'Matches faces from source material against public image databases.', category: 'IMINT' },
    { id: 'imint-2', name: 'Object & Text Recognition (OCR)', description: 'Identifies objects, text, and logos within images and video frames.', category: 'IMINT' },
    { id: 'imint-3', name: 'Video Frame Breakdown & Analysis', description: 'Deconstructs video files into keyframes for detailed examination.', category: 'IMINT' },
    { id: 'imint-4', name: 'Image Authenticity Verifier', description: 'Detects signs of digital manipulation or alteration in images.', category: 'IMINT' },

    // Social Media Intelligence (SOCMINT)
    { id: 'socmint-1', name: 'Sentiment & Trend Analyzer', description: 'Gauges public opinion and identifies emerging narratives related to the target.', category: 'SOCMINT' },
    { id: 'socmint-2', name: 'Bot Network Identifier', description: 'Detects patterns of coordinated inauthentic behavior on social platforms.', category: 'SOCMINT' },
    { id: 'socmint-3', name: 'Influence & Network Mapper', description: 'Visualizes networks of followers, friends, and interactions to identify key influencers.', category: 'SOCMINT' },
    { id: 'socmint-4', name: 'Historical Post Archiver', description: 'Searches for and retrieves deleted or archived social media posts.', category: 'SOCMINT' },

    // Dark Web Intelligence (DARKINT)
    { id: 'darkint-1', name: 'Dark Web Mention Scraper', description: 'Scans known darknet forums and markets for target-related keywords.', category: 'DARKINT' },
    { id: 'darkint-2', name: 'Onion Service Enumerator', description: 'Discovers and catalogs hidden services on the Tor network.', category: 'DARKINT' },
    { id: 'darkint-3', name: 'Leaked Credential Database Search', description: 'Queries darknet data dumps for compromised accounts linked to the target.', category: 'DARKINT' },
    { id: 'darkint-4', name: 'Illicit Marketplace Monitor', description: 'Tracks listings and vendor activity on prominent darknet marketplaces.', category: 'DARKINT' },
    { id: 'darkint-5', name: 'IntelX Data Archive Search', description: 'Search across darknet, data leaks, and document archives.', category: 'DARKINT' },
    

    // Human Intelligence (HUMINT) - Simulated
    { id: 'humint-1', name: 'Public Speaking Pattern Analyzer', description: 'Analyzes linguistic patterns and sentiment from public speeches and interviews.', category: 'HUMINT' },
    { id: 'humint-2', name: 'Professional Circle Mapper', description: 'Reconstructs professional networks based on public conference attendance and publications.', category: 'HUMINT' },
    
    // Additional Modules...
    ...Array.from({ length: 80 }, (_, i) => ({
        id: `misc-${i + 1}`,
        name: `Specialized Module ${i + 1}`,
        description: 'Performs a niche, specialized analysis function.',
        category: 'SPECIALIZED'
    }))
];