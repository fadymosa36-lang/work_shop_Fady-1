import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

/* ═══════════════════════════════════════ */
/*  Animated Area Chart (Booking Trends)   */
/* ═══════════════════════════════════════ */
export function BookingTrendChart({ data, width = 500, height = 200, color = '#5c7cfa' }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    if (!svgRef.current || !data?.length) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = containerRef.current;
    const w = container?.clientWidth || width;
    const h = height;
    const margin = { top: 10, right: 10, bottom: 30, left: 40 };
    const innerW = w - margin.left - margin.right;
    const innerH = h - margin.top - margin.bottom;

    svg.attr('width', w).attr('height', h);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scalePoint().domain(data.map(d => d.label)).range([0, innerW]).padding(0.5);
    const y = d3.scaleLinear().domain([0, d3.max(data, d => d.value) * 1.1]).range([innerH, 0]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data(y.ticks(4))
      .join('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', d => y(d)).attr('y2', d => y(d))
      .attr('stroke', 'currentColor').attr('stroke-opacity', 0.06);

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0))
      .selectAll('text')
      .attr('fill', 'currentColor').attr('opacity', 0.4).attr('font-size', '10px');
    g.selectAll('.domain').remove();

    // Y axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(4).tickSize(0).tickFormat(d => d))
      .selectAll('text')
      .attr('fill', 'currentColor').attr('opacity', 0.4).attr('font-size', '10px');
    g.selectAll('.domain').remove();

    // Gradient fill
    const gradientId = `area-gradient-${Math.random().toString(36).slice(2)}`;
    svg.append('defs').append('linearGradient')
      .attr('id', gradientId).attr('x1', '0').attr('y1', '0').attr('x2', '0').attr('y2', '1')
      .selectAll('stop')
      .data([{ offset: '0%', color: color, opacity: 0.3 }, { offset: '100%', color: color, opacity: 0 }])
      .join('stop')
      .attr('offset', d => d.offset)
      .attr('stop-color', d => d.color)
      .attr('stop-opacity', d => d.opacity);

    // Area
    const area = d3.area()
      .x(d => x(d.label))
      .y0(innerH)
      .y1(d => y(d.value))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const areaPath = g.append('path')
      .datum(data)
      .attr('fill', `url(#${gradientId})`)
      .attr('d', area);

    // Line
    const line = d3.line()
      .x(d => x(d.label))
      .y(d => y(d.value))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const linePath = g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Animate line
    const totalLength = linePath.node().getTotalLength();
    linePath
      .attr('stroke-dasharray', totalLength)
      .attr('stroke-dashoffset', totalLength)
      .transition().duration(1500).ease(d3.easeCubicInOut)
      .attr('stroke-dashoffset', 0);

    // Dots
    g.selectAll('.dot')
      .data(data)
      .join('circle')
      .attr('class', 'dot')
      .attr('cx', d => x(d.label))
      .attr('cy', d => y(d.value))
      .attr('r', 0)
      .attr('fill', color)
      .attr('stroke', '#0a0e1a')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .on('mouseenter', (event, d) => {
        d3.select(event.target).transition().duration(200).attr('r', 7);
        const rect = container.getBoundingClientRect();
        setTooltip({ x: event.clientX - rect.left, y: event.clientY - rect.top - 40, value: d.value, label: d.label });
      })
      .on('mouseleave', (event) => {
        d3.select(event.target).transition().duration(200).attr('r', 4);
        setTooltip(null);
      })
      .transition().delay((_, i) => 1500 + i * 80).duration(300)
      .attr('r', 4);

  }, [data, width, height, color]);

  return (
    <div ref={containerRef} className="relative w-full text-surface-500 dark:text-surface-400">
      <svg ref={svgRef} className="w-full" />
      {tooltip && (
        <div
          className="absolute z-20 px-3 py-1.5 rounded-lg bg-surface-800 text-white text-xs font-semibold shadow-xl pointer-events-none border border-white/10"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translateX(-50%)' }}
        >
          {tooltip.value} bookings
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-surface-800 rotate-45 border-b border-r border-white/10" />
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════ */
/*  Animated Donut Chart (Status Split)    */
/* ═══════════════════════════════════════ */
export function StatusDonutChart({ data, size = 180 }) {
  const svgRef = useRef(null);
  const [activeSlice, setActiveSlice] = useState(null);

  useEffect(() => {
    if (!svgRef.current || !data?.length) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const radius = size / 2;
    const innerRadius = radius * 0.62;
    const g = svg.append('g').attr('transform', `translate(${radius},${radius})`);

    const pie = d3.pie().value(d => d.value).sort(null).padAngle(0.03);
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(radius - 4);
    const arcHover = d3.arc().innerRadius(innerRadius).outerRadius(radius);

    const arcs = g.selectAll('path')
      .data(pie(data))
      .join('path')
      .attr('fill', d => d.data.color)
      .attr('stroke', '#0a0e1a')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this).transition().duration(200).attr('d', arcHover);
        setActiveSlice(d.data);
      })
      .on('mouseleave', function() {
        d3.select(this).transition().duration(200).attr('d', arc);
        setActiveSlice(null);
      });

    // Animate in
    arcs.transition()
      .duration(800)
      .attrTween('d', function(d) {
        const interpolate = d3.interpolate({ startAngle: d.startAngle, endAngle: d.startAngle }, d);
        return (t) => arc(interpolate(t));
      });

  }, [data, size]);

  const total = data?.reduce((s, d) => s + d.value, 0) || 0;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg ref={svgRef} width={size} height={size} />
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {activeSlice ? (
          <>
            <span className="text-2xl font-bold text-white">{activeSlice.value}</span>
            <span className="text-[10px] text-surface-400">{activeSlice.label}</span>
          </>
        ) : (
          <>
            <span className="text-2xl font-bold text-white">{total}</span>
            <span className="text-[10px] text-surface-400">Total</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════ */
/*  Animated Bar Chart (Worker Perf.)      */
/* ═══════════════════════════════════════ */
export function PerformanceBarChart({ data, height = 200, color = '#5c7cfa' }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    if (!svgRef.current || !data?.length) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = containerRef.current;
    const w = container?.clientWidth || 400;
    const margin = { top: 10, right: 10, bottom: 30, left: 40 };
    const innerW = w - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.attr('width', w).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().domain(data.map(d => d.label)).range([0, innerW]).padding(0.35);
    const y = d3.scaleLinear().domain([0, d3.max(data, d => d.value) * 1.15]).range([innerH, 0]);

    // Grid
    g.selectAll('.grid-line')
      .data(y.ticks(4))
      .join('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', d => y(d)).attr('y2', d => y(d))
      .attr('stroke', 'currentColor').attr('stroke-opacity', 0.06);

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0))
      .selectAll('text')
      .attr('fill', 'currentColor').attr('opacity', 0.4).attr('font-size', '10px');
    g.selectAll('.domain').remove();

    // Gradient for bars
    const gradId = `bar-grad-${Math.random().toString(36).slice(2)}`;
    svg.append('defs').append('linearGradient')
      .attr('id', gradId).attr('x1', '0').attr('y1', '0').attr('x2', '0').attr('y2', '1')
      .selectAll('stop')
      .data([{ offset: '0%', color: color }, { offset: '100%', color: d3.color(color).darker(0.5).toString() }])
      .join('stop')
      .attr('offset', d => d.offset)
      .attr('stop-color', d => d.color);

    // Bars
    g.selectAll('.bar')
      .data(data)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.label))
      .attr('width', x.bandwidth())
      .attr('rx', 6)
      .attr('y', innerH)
      .attr('height', 0)
      .attr('fill', `url(#${gradId})`)
      .style('cursor', 'pointer')
      .on('mouseenter', function(event, d) {
        d3.select(this).transition().duration(150).attr('opacity', 0.8);
        const rect = container.getBoundingClientRect();
        setTooltip({ x: event.clientX - rect.left, y: event.clientY - rect.top - 40, value: d.value, label: d.label });
      })
      .on('mouseleave', function() {
        d3.select(this).transition().duration(150).attr('opacity', 1);
        setTooltip(null);
      })
      .transition()
      .delay((_, i) => i * 100)
      .duration(600)
      .ease(d3.easeCubicOut)
      .attr('y', d => y(d.value))
      .attr('height', d => innerH - y(d.value));

  }, [data, height, color]);

  return (
    <div ref={containerRef} className="relative w-full text-surface-500 dark:text-surface-400">
      <svg ref={svgRef} className="w-full" />
      {tooltip && (
        <div
          className="absolute z-20 px-3 py-1.5 rounded-lg bg-surface-800 text-white text-xs font-semibold shadow-xl pointer-events-none border border-white/10"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translateX(-50%)' }}
        >
          {tooltip.label}: {tooltip.value}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-surface-800 rotate-45 border-b border-r border-white/10" />
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════ */
/*  Animated mini-sparkline                */
/* ═══════════════════════════════════════ */
export function Sparkline({ data, width = 80, height = 28, color = '#22c55e' }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || !data?.length) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const x = d3.scaleLinear().domain([0, data.length - 1]).range([2, width - 2]);
    const y = d3.scaleLinear().domain([d3.min(data) * 0.9, d3.max(data) * 1.1]).range([height - 2, 2]);

    const line = d3.line().x((_, i) => x(i)).y(d => y(d)).curve(d3.curveCatmullRom.alpha(0.5));

    const path = svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 1.5)
      .attr('d', line);

    const totalLength = path.node().getTotalLength();
    path.attr('stroke-dasharray', totalLength)
      .attr('stroke-dashoffset', totalLength)
      .transition().duration(1000).ease(d3.easeCubicInOut)
      .attr('stroke-dashoffset', 0);

  }, [data, width, height, color]);

  return <svg ref={svgRef} width={width} height={height} />;
}

/* ═══════════════════════════════════════ */
/* Activity Heat Map                       */
/* ═══════════════════════════════════════ */
export function ActivityHeatmap({ data, width = 500 }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || !data?.length) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = containerRef.current;
    const w = container?.clientWidth || width;
    const cellSize = 14;
    const gap = 3;
    const cols = Math.floor(w / (cellSize + gap));
    const rows = Math.ceil(data.length / cols);
    const h = rows * (cellSize + gap) + 20;

    svg.attr('width', w).attr('height', h);
    const max = d3.max(data, d => d.value);
    const colorScale = d3.scaleSequential(d3.interpolateBlues).domain([0, max]);

    svg.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', (_, i) => (i % cols) * (cellSize + gap))
      .attr('y', (_, i) => Math.floor(i / cols) * (cellSize + gap))
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('rx', 3)
      .attr('fill', 'rgba(255,255,255,0.03)')
      .style('cursor', 'pointer')
      .transition()
      .delay((_, i) => i * 8)
      .duration(400)
      .attr('fill', d => d.value === 0 ? 'rgba(255,255,255,0.03)' : colorScale(d.value));

  }, [data, width]);

  return (
    <div ref={containerRef} className="w-full">
      <svg ref={svgRef} className="w-full" />
    </div>
  );
}
