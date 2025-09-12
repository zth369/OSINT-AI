import React, { useEffect, useRef } from 'react';
// FIX: Use modular d3 imports to solve type resolution issues.
import { drag, type D3DragEvent } from 'd3-drag';
import {
    forceCenter,
    forceCollide,
    forceLink,
    forceManyBody,
    forceSimulation,
    type Simulation,
    type SimulationNodeDatum
} from 'd3-force';
import { scaleOrdinal } from 'd3-scale';
import { schemeCategory10 } from 'd3-scale-chromatic';
import { select } from 'd3-selection';
import { zoom } from 'd3-zoom';
import { NetworkGraphData, GraphNode, GraphLink } from '../safety/services/geminiService';

interface NetworkGraphProps {
  data: NetworkGraphData;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const { nodes, links } = data;
    if (nodes.length === 0) return;

    const svg = select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous graph

    const width = svg.node()?.getBoundingClientRect().width || 600;
    const height = 400;

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    
    // Main container for all zoomable/pannable elements
    const container = svg.append("g");

    const simulation = forceSimulation(nodes as SimulationNodeDatum[])
      .force("link", forceLink(links).id((d: any) => d.id).distance(120))
      .force("charge", forceManyBody().strength(-200))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide().radius(25));

    // Define color scale
    // FIX: Explicitly cast node group to string to satisfy scaleOrdinal domain.
    const uniqueGroups = Array.from(new Set(nodes.map(n => String(n.group))));
    const color = scaleOrdinal(schemeCategory10).domain(uniqueGroups);

    const link = container.append("g")
      .attr("stroke", "#4ade80") // green-400
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 1.5);

    const linkLabels = container.append("g")
      .selectAll("text")
      .data(links)
      .join("text")
      .text((d: GraphLink) => d.label)
      .attr("fill", "#8f8f8f") // neutral-500
      .style("font-size", "8px")
      .style("text-anchor", "middle")
      .style("pointer-events", "none");

    const node = container.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      // FIX: Use the renamed dragHandler function to avoid a name collision with the d3-drag import.
      .call(dragHandler(simulation) as any);

    node.append("circle")
      .attr("r", 8)
      .attr("fill", (d: GraphNode) => color(d.group))
      .attr("stroke", "#000")
      .attr("stroke-width", 1.5);
    
    // Add tooltips
    node.append("title")
      .text((d: GraphNode) => `${d.id}\nGroup: ${d.group}`);

    node.append("text")
      .text((d: GraphNode) => d.id)
      .attr("x", 12)
      .attr("y", 4)
      .attr("fill", "#a3a3a3") // neutral-400
      .style("font-size", "10px")
      .style("pointer-events", "none");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabels
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });
    
    // Zoom and Pan functionality
    const zoomHandler = zoom()
      .scaleExtent([0.2, 5])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
      });
    
    svg.call(zoomHandler as any);


    // Legend
    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", "translate(10, 10)");

    uniqueGroups.forEach((group: string, i) => {
        const legendRow = legend.append("g")
            .attr("transform", `translate(0, ${i * 15})`);
        
        legendRow.append("rect")
            .attr("width", 10)
            .attr("height", 10)
            .attr("fill", color(group));
        
        legendRow.append("text")
            .attr("x", 15)
            .attr("y", 10)
            .attr("text-anchor", "start")
            .style("text-transform", "capitalize")
            .style("font-size", "10px")
            .attr("fill", "#a3a3a3")
            .text(group);
    });

    // Drag functions
    // FIX: Renamed this function to dragHandler to avoid conflict with the imported 'drag' from d3-drag.
    function dragHandler(simulation: Simulation<SimulationNodeDatum, undefined>) {
        function dragstarted(event: D3DragEvent<Element, any, any>, d: any) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }
        function dragged(event: D3DragEvent<Element, any, any>, d: any) {
            d.fx = event.x;
            d.fy = event.y;
        }
        function dragended(event: D3DragEvent<Element, any, any>, d: any) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }
        return drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }
    
    return () => {
        simulation.stop();
    };

  }, [data]);

  return (
    <div className="w-full h-[400px] bg-black/30 rounded-md border border-green-500/10 cursor-grab">
        <svg ref={svgRef}></svg>
    </div>
    );
};