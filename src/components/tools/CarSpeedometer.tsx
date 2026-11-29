import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Gauge,
    Play,
    Pause,
    Square,
    RotateCcw,
    Maximize,
    Minimize,
    Volume2,
    VolumeX,
    Compass,
    Navigation as NavIcon,
    AlertTriangle,
    ShieldAlert,
    CheckCircle2,
    Eye,
    TrendingUp,
    Clock,
    MapPin,
    Radio
} from "lucide-react";

export type SpeedUnit = "kmh" | "mph" | "ms";

interface GeoPoint {
    lat: number;
    lon: number;
    time: number;
}

export default function CarSpeedometer() {
    const [isTracking, setIsTracking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [unit, setUnit] = useState<SpeedUnit>("kmh");
    const [speedMs, setSpeedMs] = useState<number>(0);
    const [maxSpeedMs, setMaxSpeedMs] = useState<number>(0);
    const [totalDistanceMeters, setTotalDistanceMeters] = useState<number>(0);
    const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
    const [accuracy, setAccuracy] = useState<number | null>(null);
    const [altitude, setAltitude] = useState<number | null>(null);
    const [heading, setHeading] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isHudMode, setIsHudMode] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [speedLimit, setSpeedLimit] = useState<number>(0); // 0 = disabled
    const [soundAlert, setSoundAlert] = useState<boolean>(true);
    const [isOverLimit, setIsOverLimit] = useState<boolean>(false);

    const watchIdRef = useRef<number | null>(null);
    const lastPointRef = useRef<GeoPoint | null>(null);
    const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const wakeLockRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const lastAlertTimeRef = useRef<number>(0);
    const containerRef = useRef<HTMLDivElement>(null);

    // Conversions
    const convertSpeed = useCallback((ms: number, targetUnit: SpeedUnit): number => {
        if (ms <= 0) return 0;
        switch (targetUnit) {
            case "kmh": return ms * 3.6;
            case "mph": return ms * 2.23694;
            case "ms": return ms;
        }
    }, []);

    const convertDistance = useCallback((meters: number, targetUnit: SpeedUnit): { value: string; unitLabel: string } => {
        if (targetUnit === "kmh") {
            return { value: (meters / 1000).toFixed(2), unitLabel: "km" };
        } else if (targetUnit === "mph") {
            return { value: (meters * 0.000621371).toFixed(2), unitLabel: "mi" };
        } else {
            return { value: Math.round(meters).toString(), unitLabel: "m" };
        }
    }, []);

    const unitLabels: Record<SpeedUnit, string> = {
        kmh: "km/h",
        mph: "mph",
        ms: "m/s"
    };

    const maxGaugeSpeed = unit === "kmh" ? 220 : unit === "mph" ? 140 : 60;
    const currentDisplaySpeed = convertSpeed(speedMs, unit);
    const maxDisplaySpeed = convertSpeed(maxSpeedMs, unit);
    const avgSpeedMs = elapsedSeconds > 0 && totalDistanceMeters > 0 ? (totalDistanceMeters / elapsedSeconds) : 0;
    const avgDisplaySpeed = convertSpeed(avgSpeedMs, unit);

    // Beep warning sound using Web Audio API
    const playOverspeedWarning = useCallback(() => {
        if (!soundAlert) return;
        const now = Date.now();
        if (now - lastAlertTimeRef.current < 4000) return; // limit beep frequency to every 4s
        lastAlertTimeRef.current = now;

        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioCtx) return;
            if (!audioContextRef.current) {
                audioContextRef.current = new AudioCtx();
            }
            const ctx = audioContextRef.current;
            if (ctx.state === "suspended") {
                ctx.resume();
            }

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);

            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        } catch {
            // Audio ignore
        }
    }, [soundAlert]);

    // Check speed limit warning
    useEffect(() => {
        if (speedLimit > 0 && currentDisplaySpeed > speedLimit) {
            setIsOverLimit(true);
            playOverspeedWarning();
        } else {
            setIsOverLimit(false);
        }
    }, [currentDisplaySpeed, speedLimit, playOverspeedWarning]);

    // Haversine formula for distance between 2 coordinates in meters
    const calculateHaversine = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371e3; // Earth radius in meters
        const rad = Math.PI / 180;
        const dLat = (lat2 - lat1) * rad;
        const dLon = (lon2 - lon1) * rad;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Screen Wake Lock API to prevent phone screen from locking during drive
    const requestWakeLock = async () => {
        try {
            if ("wakeLock" in navigator && !wakeLockRef.current) {
                wakeLockRef.current = await (navigator as any).wakeLock.request("screen");
            }
        } catch {
            // Wake lock not supported or denied
        }
    };

    const releaseWakeLock = () => {
        try {
            if (wakeLockRef.current) {
                wakeLockRef.current.release();
                wakeLockRef.current = null;
            }
        } catch {
            // ignore
        }
    };

    // Geolocation handler
    const handlePositionUpdate = useCallback((position: GeolocationPosition) => {
        setErrorMessage(null);
        const coords = position.coords;
        const now = position.timestamp || Date.now();

        setAccuracy(coords.accuracy ? Math.round(coords.accuracy) : null);
        if (coords.altitude !== null && coords.altitude !== undefined) {
            setAltitude(Math.round(coords.altitude));
        }
        if (coords.heading !== null && coords.heading !== undefined && !isNaN(coords.heading)) {
            setHeading(Math.round(coords.heading));
        }

        let calculatedMs = 0;

        // 1. Direct hardware speed if reported by GPS
        if (coords.speed !== null && coords.speed !== undefined && !isNaN(coords.speed) && coords.speed >= 0) {
            calculatedMs = coords.speed;
        } else if (lastPointRef.current) {
            // 2. Fallback to Haversine distance over delta time
            const dist = calculateHaversine(
                lastPointRef.current.lat,
                lastPointRef.current.lon,
                coords.latitude,
                coords.longitude
            );
            const dt = (now - lastPointRef.current.time) / 1000;
            if (dt > 0.5 && dt < 10) {
                const computed = dist / dt;
                // Discard GPS jitter below 0.3 m/s (~1 km/h) or unrealistic jumps
                calculatedMs = computed > 0.3 && computed < 120 ? computed : 0;
            }
        }

        // Apply slight noise filter
        if (calculatedMs < 0.3) {
            calculatedMs = 0;
        }

        // Distance accumulation (only when accuracy is decent and moving)
        if (lastPointRef.current && calculatedMs > 0.4) {
            const deltaMeters = calculateHaversine(
                lastPointRef.current.lat,
                lastPointRef.current.lon,
                coords.latitude,
                coords.longitude
            );
            if (deltaMeters < 500) { // filter out GPS teleport jumps
                setTotalDistanceMeters(prev => prev + deltaMeters);
            }
        }

        lastPointRef.current = {
            lat: coords.latitude,
            lon: coords.longitude,
            time: now
        };

        setSpeedMs(calculatedMs);
        setMaxSpeedMs(prev => Math.max(prev, calculatedMs));
    }, []);

    const handleGeoError = useCallback((error: GeolocationPositionError) => {
        let message = "Unable to retrieve GPS signal.";
        switch (error.code) {
            case error.PERMISSION_DENIED:
                message = "Location permission was denied. Please allow location access in your browser settings to use the speedometer.";
                break;
            case error.POSITION_UNAVAILABLE:
                message = "GPS location information is currently unavailable. Please ensure GPS is enabled and step outdoors with a clear view of the sky.";
                break;
            case error.TIMEOUT:
                message = "GPS request timed out. Retrying satellite connection...";
                break;
        }
        setErrorMessage(message);
    }, []);

    // Start tracking
    const startTracking = () => {
        if (!navigator.geolocation) {
            setErrorMessage("Geolocation is not supported by your browser.");
            toast.error("Geolocation not supported.");
            return;
        }

        setErrorMessage(null);
        setIsTracking(true);
        setIsPaused(false);
        requestWakeLock();

        // Start timer interval
        if (!timerIntervalRef.current) {
            timerIntervalRef.current = setInterval(() => {
                setElapsedSeconds(prev => prev + 1);
            }, 1000);
        }

        const options: PositionOptions = {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 12000
        };

        watchIdRef.current = navigator.geolocation.watchPosition(
            handlePositionUpdate,
            handleGeoError,
            options
        );

        toast.success("GPS Speedometer active. Tracking started!");
    };

    // Pause tracking
    const pauseTracking = () => {
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        setIsPaused(true);
        setSpeedMs(0);
        releaseWakeLock();
        toast.info("Tracking paused.");
    };

    // Resume tracking
    const resumeTracking = () => {
        startTracking();
    };

    // Reset trip
    const resetTrip = () => {
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        releaseWakeLock();
        setIsTracking(false);
        setIsPaused(false);
        setSpeedMs(0);
        setMaxSpeedMs(0);
        setTotalDistanceMeters(0);
        setElapsedSeconds(0);
        setAccuracy(null);
        setAltitude(null);
        setHeading(null);
        lastPointRef.current = null;
        setErrorMessage(null);
        toast.success("Speedometer & trip stats reset.");
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
            }
            releaseWakeLock();
        };
    }, []);

    // Fullscreen toggle
    const toggleFullscreen = () => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
        } else {
            document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
        }
    };

    // Format elapsed seconds to hh:mm:ss
    const formatDuration = (totalSecs: number): string => {
        const hrs = Math.floor(totalSecs / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = totalSecs % 60;
        if (hrs > 0) {
            return `${hrs}h ${mins.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
        }
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    // Compass cardinal heading
    const getHeadingDirection = (deg: number | null): string => {
        if (deg === null) return "--";
        const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
        const index = Math.round((deg % 360) / 22.5) % 16;
        return `${directions[index]} (${deg}°)`;
    };

    // SVG Gauge calculation
    // We draw an arc from -135 deg to +135 deg (270 deg total)
    const gaugeAngle = Math.min(270, Math.max(0, (currentDisplaySpeed / maxGaugeSpeed) * 270));
    const needleRotation = -135 + gaugeAngle;

    return (
        <div
            ref={containerRef}
            className={`w-full rounded-2xl transition-all duration-300 ${
                isHudMode
                    ? "bg-black text-cyan-400 p-4 md:p-8 transform -scale-x-100 select-none"
                    : "bg-card border border-border text-card-foreground p-4 md:p-8 shadow-sm"
            } ${isFullscreen ? "fixed inset-0 z-50 rounded-none overflow-y-auto flex flex-col justify-center" : ""}`}
        >
            {/* Top Bar / Controls */}
            <div className={`flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b ${isHudMode ? "border-cyan-900/40" : "border-border"}`}>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isTracking && !isPaused ? "bg-emerald-400" : "bg-muted-foreground"}`}></span>
                        <span className={`relative inline-flex rounded-full h-3 w-3 ${isTracking && !isPaused ? "bg-emerald-500" : "bg-muted-foreground"}`}></span>
                    </span>
                    <span className="text-sm font-semibold tracking-wide">
                        {isTracking ? (isPaused ? "PAUSED" : "LIVE GPS TRACKING") : "READY TO TRACK"}
                    </span>
                    {accuracy !== null && (
                        <Badge variant="outline" className={`text-xs ml-2 ${accuracy <= 5 ? "border-emerald-500 text-emerald-500" : accuracy <= 15 ? "border-amber-500 text-amber-500" : "border-rose-500 text-rose-500"}`}>
                            ±{accuracy}m GPS Lock
                        </Badge>
                    )}
                </div>

                {/* Unit Switcher & Mode Toggles */}
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-border p-0.5 bg-muted/40">
                        {(["kmh", "mph", "ms"] as SpeedUnit[]).map((u) => (
                            <button
                                key={u}
                                onClick={() => setUnit(u)}
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                                    unit === u
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {unitLabels[u]}
                            </button>
                        ))}
                    </div>

                    {/* HUD Mode Toggle */}
                    <Button
                        variant={isHudMode ? "default" : "outline"}
                        size="sm"
                        onClick={() => setIsHudMode(!isHudMode)}
                        className={`text-xs gap-1.5 ${isHudMode ? "bg-cyan-600 hover:bg-cyan-500 text-white" : ""}`}
                        title="HUD Mirror Mode for Car Windshield Projection"
                    >
                        <Eye className="w-3.5 h-3.5" />
                        <span>HUD Mode</span>
                    </Button>

                    {/* Sound Warning Toggle */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSoundAlert(!soundAlert)}
                        className="text-xs p-2"
                        title={soundAlert ? "Overspeed Sound Warning Active" : "Overspeed Sound Warning Muted"}
                    >
                        {soundAlert ? <Volume2 className="w-3.5 h-3.5 text-primary" /> : <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />}
                    </Button>

                    {/* Fullscreen Toggle */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={toggleFullscreen}
                        className="text-xs p-2"
                        title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
                    >
                        {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
                    </Button>
                </div>
            </div>

            {/* Error / Permission Alert */}
            {errorMessage && (
                <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold">GPS Access Notice</p>
                        <p className="text-xs mt-0.5 text-destructive/90">{errorMessage}</p>
                    </div>
                </div>
            )}

            {/* Overspeed Warning Banner */}
            {isOverLimit && (
                <div className="mb-6 p-3 rounded-xl bg-rose-500/15 border border-rose-500 text-rose-500 text-sm font-semibold flex items-center justify-center gap-2 animate-pulse">
                    <ShieldAlert className="w-5 h-5" />
                    <span>OVERSPEED WARNING: Exceeded {speedLimit} {unitLabels[unit]} Speed Limit!</span>
                </div>
            )}

            {/* Central Speedometer Display */}
            <div className="flex flex-col items-center justify-center py-4 my-2">
                <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
                    {/* SVG Gauge Dial */}
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                        {/* Background Track Circle */}
                        <circle
                            cx="100"
                            cy="100"
                            r="82"
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="10"
                            className={isHudMode ? "text-cyan-950/60" : "text-muted/30"}
                            strokeDasharray="386"
                            strokeDashoffset="96"
                            strokeLinecap="round"
                        />
                        {/* Dynamic Active Speed Arc */}
                        <circle
                            cx="100"
                            cy="100"
                            r="82"
                            fill="transparent"
                            stroke={isOverLimit ? "#ef4444" : isHudMode ? "#22d3ee" : "currentColor"}
                            strokeWidth="11"
                            className={isHudMode ? "" : isOverLimit ? "" : "text-primary transition-all duration-300 ease-out"}
                            strokeDasharray="386"
                            strokeDashoffset={386 - (gaugeAngle / 270) * 290}
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Analog Needle Indicator */}
                    <div
                        className="absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-300 ease-out"
                        style={{ transform: `rotate(${needleRotation}deg)` }}
                    >
                        <div className={`w-1 h-28 md:h-36 origin-bottom transform -translate-y-1/2 rounded-full ${isOverLimit ? "bg-rose-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]" : isHudMode ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]" : "bg-primary"}`} />
                        <div className={`w-4 h-4 rounded-full border-2 border-background ${isOverLimit ? "bg-rose-500" : isHudMode ? "bg-cyan-400" : "bg-primary"}`} />
                    </div>

                    {/* Central Digital Readout */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none mt-4">
                        <div className={`text-6xl md:text-8xl font-black tracking-tight font-mono leading-none ${isOverLimit ? "text-rose-500 animate-pulse" : isHudMode ? "text-cyan-400" : "text-foreground"}`}>
                            {Math.round(currentDisplaySpeed)}
                        </div>
                        <div className={`text-sm md:text-base font-bold tracking-widest mt-1 uppercase ${isHudMode ? "text-cyan-300" : "text-muted-foreground"}`}>
                            {unitLabels[unit]}
                        </div>
                        {speedLimit > 0 && (
                            <span className="text-[11px] font-medium text-muted-foreground mt-0.5">
                                Limit: {speedLimit} {unitLabels[unit]}
                            </span>
                        )}
                    </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                    {!isTracking ? (
                        <Button
                            onClick={startTracking}
                            size="lg"
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 shadow-md gap-2"
                        >
                            <Play className="w-5 h-5 fill-current" />
                            Start Tracking
                        </Button>
                    ) : isPaused ? (
                        <Button
                            onClick={resumeTracking}
                            size="lg"
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 gap-2"
                        >
                            <Play className="w-5 h-5 fill-current" />
                            Resume
                        </Button>
                    ) : (
                        <Button
                            onClick={pauseTracking}
                            variant="secondary"
                            size="lg"
                            className="font-semibold px-6 gap-2"
                        >
                            <Pause className="w-5 h-5 fill-current" />
                            Pause
                        </Button>
                    )}

                    {(isTracking || totalDistanceMeters > 0) && (
                        <Button
                            onClick={resetTrip}
                            variant="outline"
                            size="lg"
                            className="text-xs font-semibold px-4 gap-1.5"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Reset Trip
                        </Button>
                    )}
                </div>
            </div>

            {/* Trip Stats & Telemetry Grid */}
            <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t ${isHudMode ? "border-cyan-900/40" : "border-border"}`}>
                {/* Max Speed */}
                <div className={`p-3.5 rounded-xl border ${isHudMode ? "bg-cyan-950/20 border-cyan-800/40" : "bg-muted/30 border-border"} text-center`}>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-primary" />
                        <span>Max Speed</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold font-mono">
                        {Math.round(maxDisplaySpeed)} <span className="text-xs font-normal text-muted-foreground">{unitLabels[unit]}</span>
                    </div>
                </div>

                {/* Average Speed */}
                <div className={`p-3.5 rounded-xl border ${isHudMode ? "bg-cyan-950/20 border-cyan-800/40" : "bg-muted/30 border-border"} text-center`}>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <Gauge className="w-3.5 h-3.5 text-primary" />
                        <span>Avg Speed</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold font-mono">
                        {Math.round(avgDisplaySpeed)} <span className="text-xs font-normal text-muted-foreground">{unitLabels[unit]}</span>
                    </div>
                </div>

                {/* Total Distance */}
                <div className={`p-3.5 rounded-xl border ${isHudMode ? "bg-cyan-950/20 border-cyan-800/40" : "bg-muted/30 border-border"} text-center`}>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        <span>Distance</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold font-mono">
                        {convertDistance(totalDistanceMeters, unit).value} <span className="text-xs font-normal text-muted-foreground">{convertDistance(totalDistanceMeters, unit).unitLabel}</span>
                    </div>
                </div>

                {/* Elapsed Time */}
                <div className={`p-3.5 rounded-xl border ${isHudMode ? "bg-cyan-950/20 border-cyan-800/40" : "bg-muted/30 border-border"} text-center`}>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        <span>Trip Time</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold font-mono">
                        {formatDuration(elapsedSeconds)}
                    </div>
                </div>
            </div>

            {/* Additional Telemetry: Heading, Altitude & Speed Limit Quick Selector */}
            <div className={`mt-4 pt-4 border-t ${isHudMode ? "border-cyan-900/40" : "border-border"} flex flex-wrap items-center justify-between gap-3 text-xs`}>
                <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5" />
                        <span>Heading: <strong className="text-foreground">{getHeadingDirection(heading)}</strong></span>
                    </div>
                    {altitude !== null && (
                        <div className="flex items-center gap-1">
                            <Radio className="w-3.5 h-3.5" />
                            <span>Altitude: <strong className="text-foreground">{altitude} m</strong></span>
                        </div>
                    )}
                </div>

                {/* Speed Limit Setting */}
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Speed Alert Limit:</span>
                    <select
                        value={speedLimit}
                        onChange={(e) => setSpeedLimit(Number(e.target.value))}
                        className="bg-background border border-border text-foreground rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                        <option value={0}>Off</option>
                        <option value={40}>40 {unitLabels[unit]}</option>
                        <option value={50}>50 {unitLabels[unit]}</option>
                        <option value={60}>60 {unitLabels[unit]}</option>
                        <option value={80}>80 {unitLabels[unit]}</option>
                        <option value={100}>100 {unitLabels[unit]}</option>
                        <option value={120}>120 {unitLabels[unit]}</option>
                        <option value={140}>140 {unitLabels[unit]}</option>
                    </select>
                </div>
            </div>

            {/* Safety Reminder Banner */}
            <div className={`mt-4 p-3 rounded-lg ${isHudMode ? "bg-cyan-950/40 text-cyan-300" : "bg-muted/40 text-muted-foreground"} text-[11px] flex items-center gap-2`}>
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                    <strong>Safety Reminder:</strong> Do not operate your phone while driving. Set up the tool before starting your journey or ask a passenger to monitor it.
                </span>
            </div>
        </div>
    );
}