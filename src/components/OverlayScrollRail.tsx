import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

const MIN_THUMB_PX = 32;
const RAIL_HIDE_MS = 900;

type RailMetrics = {
  length: number;
  offset: number;
  range: number;
  movable: number;
};

function measureRail(content: number, viewport: number, scroll: number, track: number): RailMetrics | null {
  const range = Math.max(0, content - viewport);
  if (range <= 1 || track <= 0) return null;
  const length = Math.min(track, Math.max(MIN_THUMB_PX, (track * viewport) / content));
  const movable = Math.max(0, track - length);
  const offset = movable * Math.min(1, Math.max(0, scroll / range));
  return { length, offset, range, movable };
}

function wheelPixels(delta: number, mode: number, page: number): number {
  if (mode === 1) return delta * 16;
  if (mode === 2) return delta * page;
  return delta;
}

interface OverlayScrollRailProps {
  viewportRef: React.RefObject<HTMLDivElement>;
}

const OverlayScrollRail: React.FC<OverlayScrollRailProps> = ({ viewportRef }) => {
  const theme = useTheme();
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [visible, setVisible] = useState(false);
  const [railHovered, setRailHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!viewport || !rail || !thumb) return;

    let currentMetrics: RailMetrics | null = null;
    let frame = 0;
    let hideTimer = 0;
    let isHovered = rail.matches(':hover');
    let isDragging = false;
    let scrollHold = false;
    let drag: {
      pointerId: number;
      startPointer: number;
      startScroll: number;
      range: number;
      movable: number;
    } | null = null;

    const syncVisibility = () => {
      const overflow = Boolean(currentMetrics);
      setHasOverflow(overflow);
      setVisible((isDragging || isHovered || scrollHold) && overflow);
    };

    const apply = () => {
      const overflow = viewport.scrollHeight - viewport.clientHeight > 1;
      currentMetrics = overflow
        ? measureRail(viewport.scrollHeight, viewport.clientHeight, viewport.scrollTop, rail.clientHeight)
        : null;
      if (currentMetrics) {
        thumb.style.height = `${currentMetrics.length}px`;
        thumb.style.transform = `translate3d(0, ${currentMetrics.offset}px, 0)`;
        thumb.style.opacity = '1';
      } else {
        thumb.style.opacity = '0';
      }
      syncVisibility();
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        apply();
      });
    };

    const revealFromScroll = () => {
      scrollHold = true;
      window.clearTimeout(hideTimer);
      syncVisibility();
      hideTimer = window.setTimeout(() => {
        scrollHold = false;
        syncVisibility();
      }, RAIL_HIDE_MS);
    };

    const onScroll = () => {
      revealFromScroll();
      schedule();
    };

    const endDrag = () => {
      drag = null;
      isDragging = false;
      setDragging(false);
      syncVisibility();
    };

    const onThumbDown = (event: PointerEvent) => {
      if (event.button !== 0 || !currentMetrics || currentMetrics.range <= 0 || currentMetrics.movable <= 0) return;
      event.preventDefault();
      event.stopPropagation();
      drag = {
        pointerId: event.pointerId,
        startPointer: event.clientY,
        startScroll: viewport.scrollTop,
        range: currentMetrics.range,
        movable: currentMetrics.movable,
      };
      isDragging = true;
      setDragging(true);
      thumb.setPointerCapture(event.pointerId);
      syncVisibility();
    };

    const onThumbMove = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const delta = event.clientY - drag.startPointer;
      viewport.scrollTop = Math.min(drag.range, Math.max(0, drag.startScroll + (delta * drag.range) / drag.movable));
    };

    const onThumbUp = (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      endDrag();
    };

    const onRailDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.target !== event.currentTarget || !currentMetrics) return;
      event.preventDefault();
      const rect = rail.getBoundingClientRect();
      const local = event.clientY - rect.top;
      const thumbStart = Math.min(currentMetrics.movable, Math.max(0, local - currentMetrics.length / 2));
      viewport.scrollTop =
        currentMetrics.movable === 0 ? 0 : (thumbStart / currentMetrics.movable) * currentMetrics.range;
    };

    const onRailWheel = (event: WheelEvent) => {
      const raw = event.deltaY || event.deltaX;
      if (!raw) return;
      const delta = wheelPixels(raw, event.deltaMode, viewport.clientHeight);
      viewport.scrollTop += delta;
      event.preventDefault();
    };

    const onRailEnter = () => {
      isHovered = true;
      setRailHovered(true);
      syncVisibility();
    };

    const onRailLeave = () => {
      isHovered = false;
      setRailHovered(false);
      syncVisibility();
    };

    const observedChildren = new Set<Element>();
    const resizeObserver = new ResizeObserver(() => schedule());
    resizeObserver.observe(viewport);
    resizeObserver.observe(rail);

    const syncObservedChildren = () => {
      const current = new Set(Array.from(viewport.children));
      for (const el of observedChildren) {
        if (!current.has(el)) {
          resizeObserver.unobserve(el);
          observedChildren.delete(el);
        }
      }
      for (const el of current) {
        if (!observedChildren.has(el)) {
          resizeObserver.observe(el);
          observedChildren.add(el);
        }
      }
    };

    syncObservedChildren();

    const mutationObserver = new MutationObserver((records) => {
      if (records.some((r) => r.target === viewport && r.type === 'childList')) {
        syncObservedChildren();
      }
      schedule();
    });
    mutationObserver.observe(viewport, { childList: true, subtree: true });

    viewport.addEventListener('scroll', onScroll, { passive: true });
    rail.addEventListener('pointerenter', onRailEnter);
    rail.addEventListener('pointerleave', onRailLeave);
    rail.addEventListener('pointerdown', onRailDown);
    rail.addEventListener('wheel', onRailWheel, { passive: false });
    thumb.addEventListener('pointerdown', onThumbDown);
    thumb.addEventListener('pointermove', onThumbMove);
    thumb.addEventListener('pointerup', onThumbUp);
    thumb.addEventListener('pointercancel', onThumbUp);
    thumb.addEventListener('lostpointercapture', onThumbUp);
    window.addEventListener('resize', schedule, { passive: true });

    schedule();

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(hideTimer);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      endDrag();
      viewport.removeEventListener('scroll', onScroll);
      rail.removeEventListener('pointerenter', onRailEnter);
      rail.removeEventListener('pointerleave', onRailLeave);
      rail.removeEventListener('pointerdown', onRailDown);
      rail.removeEventListener('wheel', onRailWheel);
      thumb.removeEventListener('pointerdown', onThumbDown);
      thumb.removeEventListener('pointermove', onThumbMove);
      thumb.removeEventListener('pointerup', onThumbUp);
      thumb.removeEventListener('pointercancel', onThumbUp);
      thumb.removeEventListener('lostpointercapture', onThumbUp);
      window.removeEventListener('resize', schedule);
    };
  }, [viewportRef]);

  const isDark = theme.palette.mode === 'dark';
  const expanded = railHovered || dragging;
  const thumbColor = dragging
    ? alpha(theme.palette.text.primary, isDark ? 0.56 : 0.46)
    : railHovered
      ? alpha(theme.palette.text.primary, isDark ? 0.44 : 0.34)
      : alpha(theme.palette.text.primary, isDark ? 0.28 : 0.22);

  return (
    <Box
      ref={railRef}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 6,
        right: 2,
        bottom: 6,
        width: 14,
        zIndex: 30,
        opacity: visible ? 1 : 0,
        pointerEvents: hasOverflow ? 'auto' : 'none',
        touchAction: 'none',
        transition: 'opacity 200ms ease',
      }}
    >
      <Box
        ref={thumbRef}
        sx={{
          position: 'absolute',
          right: '2px',
          width: expanded ? '8px' : '6px',
          borderRadius: 999,
          backgroundColor: thumbColor,
          touchAction: 'none',
          userSelect: 'none',
          transition: 'width 140ms ease, background-color 140ms ease',
        }}
      />
    </Box>
  );
};

export default OverlayScrollRail;
