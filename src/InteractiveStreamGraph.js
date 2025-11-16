import React, { Component } from "react";
import * as d3 from "d3";

class InteractiveStreamGraph extends Component {
    componentDidUpdate(){
        const chartData = this.props.csvData;
        console.log("Rendering chart with data:", chartData);
        // Don't render if data is empty
        if (!chartData || chartData.length === 0) {
            return;
        }
        
        // Define the LLM model names to visualize
        const llmModels = ["GPT-4", "Gemini", "PaLM-2", "Claude", "LLaMA-3.1"];

        // Write the D3.js code to create the interactive streamgraph visualization here
        const colors = { "GPT-4": "#e41a1c", "Gemini": "#377eb8", "PaLM-2": "#4daf4a", "Claude": "#984ea3", "LLaMA-3.1": "#ff7f00" };
        const margin = { top: 20, bottom: 50, left: 50, right: 20};
        const width = 500 - margin.left - margin.right;
        const height = 500 - margin.top - margin.bottom;
        const maxSum = d3.sum(llmModels.map((name) => d3.max(chartData, d => d[name])));
        const xScale = d3.scaleTime().domain(d3.extent(chartData, d => d["Date"])).range([margin.left,width]);
        const yScale = d3.scaleLinear().domain([0, maxSum]).range([height, margin.top]);
        const colorScale = d3.scaleOrdinal().domain(llmModels).range(llmModels.map((name) => colors[name]));
        const stack = d3.stack().keys(llmModels).offset(d3.stackOffsetWiggle);
        const stackedSeries = stack(chartData);

        const areaGenerator = d3.area().x(d => xScale(d.data["Date"])).y0(d => yScale(d[0])).y1(d => yScale(d[1])).curve(d3.curveCardinal);
        const group = d3.select('.svg_parent').selectAll('g').data([null]).join('g').attr('class', 'data-group');
        const graph = group.selectAll('path').data(stackedSeries).join('path').style('fill', d => colorScale(d.key)).attr('d', d=>areaGenerator(d));
        group.selectAll(".x-axis").data([null]).join("g").attr("class", "x-axis").attr("transform", `translate(0, ${height+margin.bottom+margin.top})`).call(d3.axisBottom(xScale).ticks(d3.timeMonth.every(1)).tickFormat(d3.timeFormat("%b")));
        const legend = d3.select('.svg_parent').selectAll('.legend-item').data(llmModels.reverse()).join('g').attr('class', 'legend-item').attr('transform', `translate(${width + 50}, 250)`);
        legend.append('rect').attr('y', (d,i) => i * 30).attr('width', 25).attr('height', 25).attr('fill', d=>colors[d]);
        legend.append('text').attr('x', '30').attr('y', (d,i) => 17 + i * 30).text(d=>d);
        const tooltip = d3.select('body').selectAll('.tooltip').data([null]).join('div').attr('class', 'tooltip').style('position', 'absolute').style('display', 'none').style('padding', '18px').style('border-radius', '4px').style('background', 'lightgray');
        graph.on('mouseover mousemove', (event, data) => {
            tooltip.style('display', 'block').style('left', event.pageX-(width/2)+'px').style('top', event.pageY+10+'px');
            const svg = tooltip.selectAll('.tooltip-svg').data([null]).join('svg').attr('class', 'tooltip-svg');
            const maxItem = d3.max(chartData, d => d[data.key]);
            const innerXScale = d3.scaleBand().domain(chartData.map(d => d['Date'])).range([50, width]).padding(0.2);
            const innerYScale = d3.scaleLinear().domain([0,maxItem]).range([200, margin.top]);
            svg.attr('width', width).attr('height', 225);
            svg.selectAll('.inner-x-axis').data([null]).join('g').attr('class', 'inner-x-axis').attr('transform', 'translate(0, 200)').call(d3.axisBottom(innerXScale).tickFormat(d3.timeFormat('%b')));
            svg.selectAll('.inner-y-axis').data([null]).join('g').attr('class', 'inner-y-axis').attr('transform', 'translate(50, 0)').call(d3.axisLeft(innerYScale).ticks(5));
            svg.selectAll('.bar').data(chartData).join('rect').attr('class', 'bar').attr("x",d=>innerXScale(d['Date'])).attr('y', d=>innerYScale(d[data.key])).attr('width', innerXScale.bandwidth()).attr('height', d=>200 - innerYScale(d[data.key])).transition().duration(500).attr('fill', colors[data.key]);

        });
    }

    render() {
        return (
            <svg style={{ width: 600, height: 550 }} className="svg_parent">
            
            </svg>
        );
    }
}

export default InteractiveStreamGraph;
