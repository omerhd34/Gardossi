/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ProductImagePicture } from "@/components/ui/product-image-picture";
import { useLocale } from "@/contexts/locale-provider";
import { ChevronLeft, ChevronRight, FullscreenExitIcon, FullscreenIcon, Loader2Icon, X } from "@/lib/icons";
import {
 lightboxFlipEnterNextClass,
 lightboxFlipEnterPrevClass,
 lightboxFlipExitNextClass,
 lightboxFlipExitPrevClass,
 lightboxImageFrameClass,
 lightboxSlideLayerClass,
 lightboxSlideOpenClass,
 lightboxStageClass,
} from "@/lib/layout/shared-styles";
import {
 preventImageSaveInteraction,
 productProtectedImageClass,
} from "@/lib/layout/product-styles";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD = 48;
const SLIDE_DURATION_MS = 750;
const MAX_ZOOM = 4;
const MIN_PINCH_SCALE = 0.85;
const DOUBLE_TAP_ZOOM = 2.5;
const DOUBLE_TAP_DELAY_MS = 280;
const TAP_MOVE_TOLERANCE = 10;
const TOUCH_CLICK_GUARD_MS = 800;
const INITIAL_ZOOM = { scale: 1, x: 0, y: 0, animate: false };

function touchDistance(a, b) {
 return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}

function touchMidpoint(a, b) {
 return {
  x: (a.clientX + b.clientX) / 2,
  y: (a.clientY + b.clientY) / 2,
 };
}

function clampOffset(value, size, scale) {
 const max = Math.max(0, (size * scale - size) / 2);
 return Math.min(max, Math.max(-max, value));
}

function lightboxCursor(paths) {
 const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="rgba(0,0,0,0.78)" stroke="rgba(255,255,255,0.4)" stroke-width="1"/><g fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(8 8)">${paths}</g></svg>`;
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 20 20, pointer`;
}

const lightboxZoomCursor = lightboxCursor(
 '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>'
);
const lightboxZoomOutCursor = lightboxCursor(
 '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>'
);

function LightboxImage({
 image,
 alt,
 isFullscreen = false,
 onToggleFullscreen,
 toggleLabel,
}) {
 const saveGuardProps = {
  onClick: (event) => {
   event.stopPropagation();
   onToggleFullscreen?.();
  },
  onContextMenu: preventImageSaveInteraction,
  onDragStart: preventImageSaveInteraction,
 };

 const cursor = isFullscreen ? lightboxZoomOutCursor : lightboxZoomCursor;

 if (isFullscreen) {
  return (
   <button
    type="button"
    className="absolute inset-0 h-full w-full"
    style={{ cursor }}
    aria-label={toggleLabel}
    data-lightbox-image=""
    {...saveGuardProps}
   >
    <ProductImagePicture
     image={image}
     alt={alt}
     sizes="100vw"
     quality={92}
     draggable={false}
     className={cn(
      productProtectedImageClass,
      "rounded-none border-0 bg-transparent object-contain shadow-none"
     )}
     priority
    />
   </button>
  );
 }

 return (
  <button
   type="button"
   className="relative inline-flex max-h-full max-w-full items-center justify-center"
   style={{ cursor }}
   aria-label={toggleLabel}
   data-lightbox-image=""
   {...saveGuardProps}
  >
   <ProductImagePicture
    image={image}
    alt={alt}
    contained
    sizes="(max-width: 1024px) 100vw, 90vw"
    quality={92}
    draggable={false}
    className={cn(productProtectedImageClass, lightboxImageFrameClass)}
    priority
   />
  </button>
 );
}

function LightboxControlButton({
 className,
 variant = "glass",
 isInactive = false,
 children,
 onClick,
 ...props
}) {
 return (
  <button
   type="button"
   onClick={(event) => {
    if (isInactive) return;
    onClick?.(event);
   }}
   className={cn(
    "flex scale-100 items-center justify-center rounded-full backdrop-blur-md transition-[scale,background-color,border-color,opacity] duration-200 ease-out active:duration-75 focus-visible:outline-none focus-visible:ring-2 motion-reduce:duration-150",
    isInactive
     ? "cursor-default scale-95 opacity-80"
     : "cursor-pointer opacity-100 hover:scale-110 active:scale-105",
    variant === "glass" &&
    "border border-white/15 bg-white/10 text-white shadow-[0_8px_32px_rgb(0_0_0/24%)] hover:border-white/25 hover:bg-white/18 focus-visible:ring-white/40",
    variant === "dark" &&
    "border border-black/25 bg-black/72 text-white shadow-[0_8px_32px_rgb(0_0_0/45%)] hover:border-black/35 hover:bg-black/88 focus-visible:ring-white/40",
    className
   )}
   {...props}
  >
   {children}
  </button>
 );
}

function LightboxNavButton({
 direction,
 label,
 transitionDirection,
 onClick,
 className,
}) {
 const isTransitioning = transitionDirection != null;
 const isLoading = transitionDirection === (direction === "next" ? 1 : -1);

 return (
  <LightboxControlButton
   variant="dark"
   isInactive={isTransitioning}
   onClick={(event) => {
    event.stopPropagation();
    onClick();
   }}
   className={className}
   aria-label={label}
  >
   {isLoading ? (
    <Loader2Icon className="size-5 animate-spin" aria-hidden="true" />
   ) : direction === "prev" ? (
    <ChevronLeft className="size-6" aria-hidden="true" />
   ) : (
    <ChevronRight className="size-6" aria-hidden="true" />
   )}
  </LightboxControlButton>
 );
}

function getEnterClass(direction) {
 return direction === 1 ? lightboxFlipEnterNextClass : lightboxFlipEnterPrevClass;
}

function getExitClass(direction) {
 return direction === 1 ? lightboxFlipExitNextClass : lightboxFlipExitPrevClass;
}

export function ProductImageLightbox({
 images,
 index,
 onIndexChange,
 onClose,
}) {
 const { t } = useLocale();
 const open = index !== null && images.length > 0;
 const current = open ? images[index] : null;
 const hasPrev = open && index > 0;
 const hasNext = open && index < images.length - 1;
 const [visibleIndex, setVisibleIndex] = useState(index ?? 0);
 const [transition, setTransition] = useState(null);
 const [showOpenAnimation, setShowOpenAnimation] = useState(false);
 const [isFullscreen, setIsFullscreen] = useState(false);
 const [zoom, setZoom] = useState(INITIAL_ZOOM);
 const overlayRef = useRef(null);
 const imageBoxRef = useRef(null);
 const zoomLayerRef = useRef(null);
 const zoomRef = useRef(INITIAL_ZOOM);
 const gestureRef = useRef(null);
 const lastTapRef = useRef(null);
 const singleTapTimerRef = useRef(null);
 const lastTouchEndRef = useRef(0);
 const ignoreClickUntilRef = useRef(0);
 const isTransitioningRef = useRef(false);
 const skipTransitionRef = useRef(true);
 const transitionTimerRef = useRef(null);

 const clearTransitionTimer = useCallback(() => {
  if (transitionTimerRef.current !== null) {
   window.clearTimeout(transitionTimerRef.current);
   transitionTimerRef.current = null;
  }
 }, []);

 const finishTransition = useCallback(() => {
  clearTransitionTimer();
  isTransitioningRef.current = false;
  setTransition(null);
 }, [clearTransitionTimer]);

 useEffect(() => {
  if (!open) {
   setShowOpenAnimation(false);
   setIsFullscreen(false);
   return;
  }

  setShowOpenAnimation(true);
  const timer = window.setTimeout(() => setShowOpenAnimation(false), 420);
  return () => window.clearTimeout(timer);
 }, [open]);

 useEffect(() => {
  if (!open || index === null) {
   skipTransitionRef.current = true;
   finishTransition();
   setVisibleIndex(index ?? 0);
   return;
  }

  if (skipTransitionRef.current) {
   skipTransitionRef.current = false;
   setVisibleIndex(index);
   return;
  }

  if (index === visibleIndex) return;
  if (isTransitioningRef.current) return;

  const direction = index > visibleIndex ? 1 : -1;
  isTransitioningRef.current = true;
  const box = imageBoxRef.current?.getBoundingClientRect();
  setTransition({
   from: visibleIndex,
   direction,
   width: box?.width ?? 0,
   height: box?.height ?? 0,
  });
  setVisibleIndex(index);

  clearTransitionTimer();
  transitionTimerRef.current = window.setTimeout(
   finishTransition,
   SLIDE_DURATION_MS
  );
 }, [
  clearTransitionTimer,
  finishTransition,
  index,
  open,
  visibleIndex,
 ]);

 useEffect(() => () => clearTransitionTimer(), [clearTransitionTimer]);

 const startSlide = useCallback(
  (nextIndex) => {
   if (nextIndex < 0 || nextIndex >= images.length) return;
   if (nextIndex === index) return;
   if (isTransitioningRef.current) return;

   onIndexChange(nextIndex);
  },
  [images.length, index, onIndexChange]
 );

 const goPrev = useCallback(() => {
  if (hasPrev) startSlide(index - 1);
 }, [hasPrev, index, startSlide]);

 const goNext = useCallback(() => {
  if (hasNext) startSlide(index + 1);
 }, [hasNext, index, startSlide]);

 const toggleFullscreen = useCallback(async () => {
  if (isTransitioningRef.current) return;

  const overlay = overlayRef.current;

  try {
   if (document.fullscreenElement === overlay) {
    await document.exitFullscreen();
    return;
   }

   if (overlay?.requestFullscreen) {
    await overlay.requestFullscreen();
    return;
   }
  } catch {
  }

  setIsFullscreen((current) => !current);
 }, []);

 useEffect(() => {
  const onFullscreenChange = () => {
   setIsFullscreen(document.fullscreenElement === overlayRef.current);
  };

  document.addEventListener("fullscreenchange", onFullscreenChange);
  return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
 }, []);

 useEffect(() => {
  if (open) return;

  if (document.fullscreenElement === overlayRef.current) {
   document.exitFullscreen?.().catch(() => { });
  }
 }, [open]);

 const applyZoom = useCallback((next) => {
  zoomRef.current = next;
  setZoom(next);
 }, []);

 const resetZoom = useCallback(
  (animate = false) => applyZoom({ ...INITIAL_ZOOM, animate }),
  [applyZoom]
 );

 const cancelSingleTap = useCallback(() => {
  if (singleTapTimerRef.current !== null) {
   window.clearTimeout(singleTapTimerRef.current);
   singleTapTimerRef.current = null;
  }
 }, []);

 useEffect(() => {
  cancelSingleTap();
  gestureRef.current = null;
  lastTapRef.current = null;
  resetZoom();
 }, [visibleIndex, isFullscreen, open, cancelSingleTap, resetZoom]);

 useEffect(() => () => cancelSingleTap(), [cancelSingleTap]);

 useEffect(() => {
  if (!open) return undefined;

  const preventGesture = (event) => event.preventDefault();
  document.addEventListener("gesturestart", preventGesture);
  return () => document.removeEventListener("gesturestart", preventGesture);
 }, [open]);

 const getLayerMetrics = useCallback(() => {
  const layer = zoomLayerRef.current;
  if (!layer) return null;

  const target = layer.querySelector("img") ?? layer;
  const rect = target.getBoundingClientRect();
  const { scale, x, y } = zoomRef.current;

  return {
   cx: rect.left + rect.width / 2 - x,
   cy: rect.top + rect.height / 2 - y,
   width: rect.width / scale,
   height: rect.height / scale,
  };
 }, []);

 const zoomAt = useCallback(
  (pointX, pointY, scale) => {
   const metrics = getLayerMetrics();
   if (!metrics) return;

   const current = zoomRef.current;
   const localX = (pointX - metrics.cx - current.x) / current.scale;
   const localY = (pointY - metrics.cy - current.y) / current.scale;

   applyZoom({
    scale,
    x: clampOffset(pointX - metrics.cx - scale * localX, metrics.width, scale),
    y: clampOffset(pointY - metrics.cy - scale * localY, metrics.height, scale),
    animate: true,
   });
  },
  [applyZoom, getLayerMetrics]
 );

 const settleZoom = useCallback(() => {
  const current = zoomRef.current;
  if (current.scale < 1.05) {
   resetZoom(true);
   return;
  }

  const metrics = getLayerMetrics();
  if (!metrics) return;

  applyZoom({
   scale: current.scale,
   x: clampOffset(current.x, metrics.width, current.scale),
   y: clampOffset(current.y, metrics.height, current.scale),
   animate: true,
  });
 }, [applyZoom, getLayerMetrics, resetZoom]);

 const handleImageClick = useCallback(() => {
  if (Date.now() - lastTouchEndRef.current < TOUCH_CLICK_GUARD_MS) return;
  toggleFullscreen();
 }, [toggleFullscreen]);

 const handleBackdropClick = useCallback(async () => {
  if (zoomRef.current.scale > 1) return;
  if (Date.now() < ignoreClickUntilRef.current) return;

  if (document.fullscreenElement === overlayRef.current) {
   try {
    await document.exitFullscreen();
   } catch {
    setIsFullscreen(false);
   }
   return;
  }

  if (isFullscreen) {
   setIsFullscreen(false);
   return;
  }

  onClose();
 }, [isFullscreen, onClose]);

 useEffect(() => {
  if (!open) return undefined;

  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  const onKeyDown = (event) => {
   if (event.key === "Escape") {
    if (document.fullscreenElement === overlayRef.current) return;

    if (isFullscreen) {
     setIsFullscreen(false);
     return;
    }

    onClose();
   }
   if (event.key === "ArrowLeft") goPrev();
   if (event.key === "ArrowRight") goNext();
  };

  window.addEventListener("keydown", onKeyDown);

  return () => {
   document.body.style.overflow = previousOverflow;
   window.removeEventListener("keydown", onKeyDown);
  };
 }, [open, goPrev, goNext, onClose, isFullscreen]);

 const startPan = (touch, extra = {}) => {
  const current = zoomRef.current;
  gestureRef.current = {
   type: current.scale > 1 ? "pan" : "swipe",
   startX: touch.clientX,
   startY: touch.clientY,
   originX: current.x,
   originY: current.y,
   metrics: getLayerMetrics(),
   moved: false,
   multi: false,
   onImage: false,
   ...extra,
  };
 };

 const handleTap = (x, y, onImage) => {
  const now = Date.now();
  const last = lastTapRef.current;
  const isZoomed = zoomRef.current.scale > 1;

  if (
   last &&
   now - last.time < DOUBLE_TAP_DELAY_MS &&
   Math.hypot(x - last.x, y - last.y) < 40
  ) {
   lastTapRef.current = null;
   cancelSingleTap();
   if (isZoomed) resetZoom(true);
   else zoomAt(x, y, DOUBLE_TAP_ZOOM);
   return;
  }

  if (!onImage && !isZoomed) {
   lastTapRef.current = null;
   return;
  }

  lastTapRef.current = { time: now, x, y };
  if (!onImage || isZoomed) return;

  cancelSingleTap();
  singleTapTimerRef.current = window.setTimeout(() => {
   singleTapTimerRef.current = null;
   toggleFullscreen();
  }, DOUBLE_TAP_DELAY_MS);
 };

 const handleTouchStart = (event) => {
  const { touches } = event;

  if (touches.length >= 2) {
   cancelSingleTap();
   lastTapRef.current = null;

   const [a, b] = [touches[0], touches[1]];
   const center = touchMidpoint(a, b);
   const metrics = getLayerMetrics();
   const current = zoomRef.current;

   gestureRef.current = {
    type: "pinch",
    startDistance: touchDistance(a, b) || 1,
    startScale: current.scale,
    metrics,
    localX: metrics ? (center.x - metrics.cx - current.x) / current.scale : 0,
    localY: metrics ? (center.y - metrics.cy - current.y) / current.scale : 0,
   };
   return;
  }

  const touch = touches[0];
  if (!touch) return;

  startPan(touch, {
   onImage: Boolean(event.target.closest?.("[data-lightbox-image]")),
  });
 };

 const handleTouchMove = (event) => {
  const gesture = gestureRef.current;
  if (!gesture) return;

  if (gesture.type === "pinch") {
   if (event.touches.length < 2 || !gesture.metrics) return;

   const [a, b] = [event.touches[0], event.touches[1]];
   const center = touchMidpoint(a, b);
   const { metrics } = gesture;
   const scale = Math.min(
    MAX_ZOOM,
    Math.max(
     MIN_PINCH_SCALE,
     (gesture.startScale * touchDistance(a, b)) / gesture.startDistance
    )
   );
   const clampScale = Math.max(scale, 1);

   applyZoom({
    scale,
    x: clampOffset(center.x - metrics.cx - scale * gesture.localX, metrics.width, clampScale),
    y: clampOffset(center.y - metrics.cy - scale * gesture.localY, metrics.height, clampScale),
    animate: false,
   });
   return;
  }

  const touch = event.touches[0];
  if (!touch || event.touches.length !== 1) return;

  const dx = touch.clientX - gesture.startX;
  const dy = touch.clientY - gesture.startY;
  if (!gesture.moved && Math.hypot(dx, dy) > TAP_MOVE_TOLERANCE) {
   gesture.moved = true;
  }

  if (gesture.type === "pan" && gesture.metrics) {
   const { scale } = zoomRef.current;
   applyZoom({
    scale,
    x: clampOffset(gesture.originX + dx, gesture.metrics.width, scale),
    y: clampOffset(gesture.originY + dy, gesture.metrics.height, scale),
    animate: false,
   });
  }
 };

 const handleTouchEnd = (event) => {
  lastTouchEndRef.current = Date.now();

  const gesture = gestureRef.current;
  if (!gesture) return;

  if (gesture.type === "pinch") {
   ignoreClickUntilRef.current = Date.now() + TOUCH_CLICK_GUARD_MS;

   if (event.touches.length === 1) {
    startPan(event.touches[0], { type: "pan", moved: true, multi: true });
    return;
   }

   if (event.touches.length === 0) {
    gestureRef.current = null;
    settleZoom();
   }
   return;
  }

  if (event.touches.length > 0) return;
  gestureRef.current = null;

  const touch = event.changedTouches[0];
  if (!touch) return;

  if (gesture.multi) {
   settleZoom();
   return;
  }

  if (!gesture.moved) {
   handleTap(touch.clientX, touch.clientY, gesture.onImage);
   return;
  }

  ignoreClickUntilRef.current = Date.now() + TOUCH_CLICK_GUARD_MS;

  if (gesture.type !== "swipe") return;

  const dx = touch.clientX - gesture.startX;
  const dy = touch.clientY - gesture.startY;
  if (Math.abs(dx) < SWIPE_THRESHOLD) return;
  if (Math.abs(dx) < Math.abs(dy) * 1.2) return;

  if (dx > 0) goPrev();
  else goNext();
 };

 const handleTouchCancel = () => {
  gestureRef.current = null;
  settleZoom();
 };

 const isZoomed = zoom.scale > 1;

 const showPrev = hasPrev || transition?.direction === -1;
 const showNext = hasNext || transition?.direction === 1;
 const activeImage = images[visibleIndex] ?? current;
 const fullscreenToggleLabel = isFullscreen
  ? t("product.exitFullscreen")
  : t("product.enterFullscreen");

 if (!open || !current || !activeImage || typeof document === "undefined") {
  return null;
 }

 return createPortal(
  <div
   ref={overlayRef}
   className={cn(
    "fixed inset-0 z-100 h-dvh min-h-dvh w-full touch-none animate-in duration-300 fade-in-0",
    isFullscreen
     ? "bg-black"
     : "bg-black/78 supports-backdrop-filter:backdrop-blur-md"
   )}
   onClick={handleBackdropClick}
   role="dialog"
   aria-modal="true"
   aria-label={current.alt ?? t("product.productImage")}
  >
   <div
    className={cn(
     isFullscreen
      ? "absolute inset-0 z-10 h-full w-full"
      : "absolute inset-0 z-10 flex h-full w-full items-center justify-center px-3 pt-16 pb-6 sm:px-4 lg:pt-20"
    )}
   >
    <div
     className={cn(
      lightboxStageClass,
      "@container-size",
      isFullscreen ? "h-dvh w-full max-w-none" : "max-w-7xl"
     )}
     onTouchStart={handleTouchStart}
     onTouchMove={handleTouchMove}
     onTouchEnd={handleTouchEnd}
     onTouchCancel={handleTouchCancel}
    >
     <div className="flex h-full w-full items-center justify-center">
      <div
       className={cn(
        "flex max-h-full min-h-0 w-full items-center justify-center",
        isFullscreen && "h-full",
        images.length > 1 && "md:gap-3 min-[1100px]:gap-0"
       )}
      >
       {images.length > 1 ? (
        <div className="hidden w-11 shrink-0 justify-center md:flex min-[1100px]:hidden">
         {showPrev ? (
          <LightboxNavButton
           direction="prev"
           label={t("product.previousImage")}
           transitionDirection={transition?.direction}
           onClick={goPrev}
           className="size-11"
          />
         ) : null}
        </div>
       ) : null}

       <div
        className={cn(
         "relative min-w-0",
         isFullscreen && "h-full min-h-0 w-full"
        )}
        ref={imageBoxRef}
        style={
         transition && !isFullscreen
          ? { minWidth: transition.width, minHeight: transition.height }
          : undefined
        }
       >
        {transition && images[transition.from] ? (
         <div
          key={`exit-${transition.from}-${visibleIndex}`}
          className={cn(
           lightboxSlideLayerClass,
           "flex items-center justify-center pointer-events-none z-1",
           getExitClass(transition.direction)
          )}
         >
          <LightboxImage
           image={images[transition.from]}
           alt={
            images[transition.from].alt ?? t("product.productImage")
           }
           isFullscreen={isFullscreen}
           interactive={false}
          />
         </div>
        ) : null}

        <div
         key={`active-${visibleIndex}`}
         className={cn(
          isFullscreen ? "absolute inset-0 z-2" : "relative z-2",
          transition
           ? getEnterClass(transition.direction)
           : showOpenAnimation
            ? lightboxSlideOpenClass
            : null
         )}
        >
         <div
          ref={zoomLayerRef}
          className={cn(
           "origin-center",
           isFullscreen
            ? "absolute inset-0"
            : "flex items-center justify-center"
          )}
          style={{
           transform: `translate3d(${zoom.x}px, ${zoom.y}px, 0) scale(${zoom.scale})`,
           transition: zoom.animate
            ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "none",
           willChange: isZoomed ? "transform" : undefined,
          }}
         >
          <LightboxImage
           image={activeImage}
           alt={activeImage.alt ?? t("product.productImage")}
           isFullscreen={isFullscreen}
           onToggleFullscreen={handleImageClick}
           toggleLabel={fullscreenToggleLabel}
          />
         </div>
        </div>

        {showPrev && !isZoomed ? (
         <LightboxNavButton
          direction="prev"
          label={t("product.previousImage")}
          transitionDirection={transition?.direction}
          onClick={goPrev}
          className="absolute top-1/2 left-3 z-20 size-11 -translate-y-1/2 md:hidden"
         />
        ) : null}
        {showNext && !isZoomed ? (
         <LightboxNavButton
          direction="next"
          label={t("product.nextImage")}
          transitionDirection={transition?.direction}
          onClick={goNext}
          className="absolute top-1/2 right-3 z-20 size-11 -translate-y-1/2 md:hidden"
         />
        ) : null}
       </div>

       {images.length > 1 ? (
        <div className="hidden w-11 shrink-0 justify-center md:flex min-[1100px]:hidden">
         {showNext ? (
          <LightboxNavButton
           direction="next"
           label={t("product.nextImage")}
           transitionDirection={transition?.direction}
           onClick={goNext}
           className="size-11"
          />
         ) : null}
        </div>
       ) : null}
      </div>
     </div>
    </div>
   </div>

   <header
    className={cn(
     "absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 md:px-8 md:pt-6",
     isFullscreen && "pointer-events-none [&_button]:pointer-events-auto [&_p]:pointer-events-auto"
    )}
    onClick={(event) => event.stopPropagation()}
   >
    {images.length > 1 ? (
     <p className="rounded-full border border-black/25 bg-black/72 px-3.5 py-1.5 text-sm font-medium tracking-wide text-white shadow-[0_8px_32px_rgb(0_0_0/45%)] backdrop-blur-md tabular-nums">
      <span>{index + 1}</span>
      <span className="mx-1.5 text-white/50">/</span>
      <span className="text-white/80">{images.length}</span>
     </p>
    ) : (
     <span aria-hidden="true" />
    )}

    <div className="ml-auto flex items-center gap-2">
     <LightboxControlButton
      variant="dark"
      onClick={toggleFullscreen}
      className="size-11"
      aria-label={fullscreenToggleLabel}
     >
      {isFullscreen ? (
       <FullscreenExitIcon className="size-5" />
      ) : (
       <FullscreenIcon className="size-5" />
      )}
     </LightboxControlButton>

     <LightboxControlButton
      variant="dark"
      onClick={onClose}
      className="size-11"
      aria-label={t("common.close")}
     >
      <X className="size-5" />
     </LightboxControlButton>
    </div>
   </header>

   {showPrev ? (
    <LightboxNavButton
     direction="prev"
     label={t("product.previousImage")}
     transitionDirection={transition?.direction}
     onClick={goPrev}
     className="absolute top-1/2 left-6 z-20 hidden size-12 -translate-y-1/2 min-[1100px]:flex"
    />
   ) : null}
   {showNext ? (
    <LightboxNavButton
     direction="next"
     label={t("product.nextImage")}
     transitionDirection={transition?.direction}
     onClick={goNext}
     className="absolute top-1/2 right-6 z-20 hidden size-12 -translate-y-1/2 min-[1100px]:flex"
    />
   ) : null}
  </div>,
  document.body
 );
}
