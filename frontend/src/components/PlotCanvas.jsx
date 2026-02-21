import React, { useEffect, useRef } from 'react';
import { getGraphRange, parseCanvasNumber } from '../utils';

function drawGraph(canvas, selectedR, points) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        return;
    }

    const dpr = window.devicePixelRatio || 1;
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = cssWidth;
    const height = cssHeight;
    const padding = 20;
    const ox = width / 2;
    const oy = height / 2;
    const graphRange = getGraphRange(selectedR);
    const unit = (Math.min(width, height) - padding * 2) / (graphRange * 2);

    const toPx = (x, y) => [ox + x * unit, oy - y * unit];
    const rNumber = parseCanvasNumber(selectedR);

    ctx.clearRect(0, 0, width, height);

    if (rNumber !== null && rNumber !== 0) {
        const sign = rNumber < 0 ? -1 : 1;
        const absR = Math.abs(rNumber);
        const halfR = absR / 2;
        const applySign = (point) => [point[0] * sign, point[1] * sign];

        ctx.save();
        ctx.fillStyle = "rgba(52, 152, 219, 0.45)";
        ctx.strokeStyle = "rgba(52, 152, 219, 0.85)";
        ctx.lineWidth = 1.5;

        const rectangle = [[0, 0], [0, absR], [halfR, absR], [halfR, 0]].map(applySign);
        ctx.beginPath();
        rectangle.forEach((point, index) => {
            const [px, py] = toPx(point[0], point[1]);
            if (index === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const triangle = [[0, 0], [0, absR / 2], [-absR, 0]].map(applySign);
        ctx.beginPath();
        triangle.forEach((point, index) => {
            const [px, py] = toPx(point[0], point[1]);
            if (index === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        const [oxPx, oyPx] = toPx(0, 0);
        ctx.moveTo(oxPx, oyPx);
        const segments = 64;
        for (let i = 0; i <= segments; i += 1) {
            const angle = (Math.PI / 2) * (i / segments);
            const x = (halfR * Math.cos(angle)) * sign;
            const y = (-halfR * Math.sin(angle)) * sign;
            const [px, py] = toPx(x, y);
            ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#333";
    ctx.fillStyle = "#333";
    ctx.font = "12px system-ui";

    const left = padding;
    const right = width - padding;
    const top = padding;
    const bottom = height - padding;

    ctx.beginPath();
    ctx.moveTo(left, oy);
    ctx.lineTo(right, oy);
    ctx.moveTo(ox, top);
    ctx.lineTo(ox, bottom);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(right - 12, oy - 5);
    ctx.lineTo(right, oy);
    ctx.lineTo(right - 12, oy + 5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ox - 5, top + 12);
    ctx.lineTo(ox, top);
    ctx.lineTo(ox + 5, top + 12);
    ctx.stroke();

    const tickMarks = rNumber === null || rNumber === 0
        ? [
            { value: -5, label: "-5" },
            { value: -2.5, label: "-2.5" },
            { value: 2.5, label: "2.5" },
            { value: 5, label: "5" }
        ]
        : [
            { value: -Math.abs(rNumber), label: "-R" },
            { value: -Math.abs(rNumber) / 2, label: "-R/2" },
            { value: Math.abs(rNumber) / 2, label: "R/2" },
            { value: Math.abs(rNumber), label: "R" }
        ];
    tickMarks.forEach((tick) => {
        const [tx, ty] = toPx(tick.value, 0);
        ctx.beginPath();
        ctx.moveTo(tx, oy - 5);
        ctx.lineTo(tx, oy + 5);
        ctx.stroke();
        ctx.fillText(tick.label, tx - 13, oy + 16);

        const [vx, vy] = toPx(0, tick.value);
        ctx.beginPath();
        ctx.moveTo(ox - 5, vy);
        ctx.lineTo(ox + 5, vy);
        ctx.stroke();
        ctx.fillText(tick.label, ox + 8, vy + 4);
    });

    ctx.fillText("x", right - 16, oy - 8);
    ctx.fillText("y", ox + 8, top + 12);
    ctx.restore();

    points.forEach((point) => {
        const x = parseCanvasNumber(point.x);
        const y = parseCanvasNumber(point.y);
        const pointR = parseCanvasNumber(point.r);
        if (x === null || y === null) {
            return;
        }
        if (rNumber !== null && pointR !== null && Math.abs(rNumber - pointR) > 1e-9) {
            return;
        }
        const [px, py] = toPx(x, y);
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = point.hit ? "#2ecc71" : "#e74c3c";
        ctx.fill();
    });
}

export default function PlotCanvas({ rValue, points, onSelectPoint }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        const redraw = () => drawGraph(canvas, rValue, points);
        redraw();
        window.addEventListener("resize", redraw);
        return () => window.removeEventListener("resize", redraw);
    }, [rValue, points]);

    const handleClick = (event) => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        const rect = canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const padding = 20;
        const ox = width / 2;
        const oy = height / 2;
        const graphRange = getGraphRange(rValue);
        const unit = (Math.min(width, height) - padding * 2) / (graphRange * 2);
        const x = (clickX - ox) / unit;
        const y = (oy - clickY) / unit;
        onSelectPoint(x, y);
    };

    return (
        <div className="canvas-wrapper">
            <canvas id="plotCanvas" ref={canvasRef} onClick={handleClick}/>
        </div>
    );
}
